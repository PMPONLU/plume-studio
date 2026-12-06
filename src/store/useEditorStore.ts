import { create } from 'zustand'
import {
  DEFAULT_ARTBOARD_HEIGHT,
  DEFAULT_ARTBOARD_WIDTH,
  type AlignTarget,
  type CanvasElement,
  type CanvasGradient,
  type CanvasPage,
  type DesignTemplate,
  type DesignTheme,
  type EditorStoreState,
  type HistorySnapshot,
  type PolygonKind,
  type SavedProject,
  type ShapePresetKind,
  type TextPairingKind,
  type TextPresetKind,
  type UploadedAsset,
  type VectorSticker,
} from '../types/editor'
import { POLYGON_CATALOG } from '../utils/shapeGeometry'

const MAX_HISTORY = 45
const COALESCE_WINDOW_MS = 650
const STORAGE_KEY = 'plume_studio_projects_v2'

const createId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const cloneElements = (elements: CanvasElement[]): CanvasElement[] =>
  elements.map((el) => ({ ...el }))

const clonePages = (pages: CanvasPage[]): CanvasPage[] =>
  pages.map((p) => ({
    ...p,
    canvasGradient: p.canvasGradient ? { ...p.canvasGradient } : undefined,
    elements: cloneElements(p.elements),
  }))

const createEmptyPage = (index: number, bg = '#FFFFFF'): CanvasPage => ({
  id: createId('page'),
  title: `Page ${index}`,
  canvasBackground: bg,
  elements: [],
})

const loadSavedProjects = (): SavedProject[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as SavedProject[]) : []
  } catch {
    return []
  }
}

const persistProjectsToStorage = (projects: SavedProject[]): void => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(projects.slice(0, 24)),
    )
  } catch {
    // Ignorer en cas de dépassement du quota localStorage (grosses images)
  }
}

const computePreviewAccent = (pages: CanvasPage[]): string => {
  const firstPage = pages[0]
  if (!firstPage) return '#0071E3'
  const coloredShape = firstPage.elements.find(
    (el) =>
      el.type !== 'image' &&
      el.fill.toUpperCase() !== '#FFFFFF' &&
      el.fill.toUpperCase() !== firstPage.canvasBackground.toUpperCase(),
  )
  return coloredShape ? coloredShape.fill : '#0071E3'
}

const upsertSavedProject = (
  existing: SavedProject[],
  project: {
    id: string
    title: string
    canvasWidth: number
    canvasHeight: number
    pages: CanvasPage[]
  },
): SavedProject[] => {
  const entry: SavedProject = {
    id: project.id,
    title: project.title || 'Sans titre',
    updatedAt: Date.now(),
    canvasWidth: project.canvasWidth,
    canvasHeight: project.canvasHeight,
    pages: clonePages(project.pages),
    previewBackground: project.pages[0]?.canvasBackground ?? '#FFFFFF',
    previewAccent: computePreviewAccent(project.pages),
  }
  const filtered = existing.filter((p) => p.id !== project.id)
  const next = [entry, ...filtered].slice(0, 24)
  persistProjectsToStorage(next)
  return next
}

const pushSnapshot = (
  past: HistorySnapshot[],
  pages: CanvasPage[],
  activePageId: string,
  canvasWidth: number,
  canvasHeight: number,
): HistorySnapshot[] => {
  const next = [
    ...past,
    {
      pages: clonePages(pages),
      activePageId,
      canvasWidth,
      canvasHeight,
    },
  ]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

const clampZoom = (z: number): number =>
  Math.min(2.5, Math.max(0.14, Math.round(z * 100) / 100))

const syncDerivedFromPages = (pages: CanvasPage[], activePageId: string) => {
  const active = pages.find((p) => p.id === activePageId) ?? pages[0]
  return {
    pages,
    activePageId: active.id,
    canvasBackground: active.canvasBackground,
    canvasGradient: active.canvasGradient,
    elements: active.elements,
  }
}

const initialPage = createEmptyPage(1)
const initialProjectId = createId('proj')

export const useEditorStore = create<EditorStoreState>((set, get) => {
  // Helper interne pour modifier la page active + auto-save
  const mutateActivePage = (
    updater: (page: CanvasPage) => CanvasPage,
    options?: { recordHistory?: boolean; coalesceKey?: string },
  ) => {
    set((state) => {
      const activeIdx = state.pages.findIndex(
        (p) => p.id === state.activePageId,
      )
      if (activeIdx === -1) return state

      const recordHistory = options?.recordHistory ?? true
      const coalesceKey = options?.coalesceKey
      const now = Date.now()
      const shouldCoalesce =
        Boolean(coalesceKey) &&
        state.lastCoalesceKey === coalesceKey &&
        now - state.lastCoalesceTime < COALESCE_WINDOW_MS

      const updatedPage = updater(state.pages[activeIdx])
      const nextPages = state.pages.map((p, i) =>
        i === activeIdx ? updatedPage : p,
      )

      const nextSaved = upsertSavedProject(state.savedProjects, {
        id: state.currentProjectId,
        title: state.projectTitle,
        canvasWidth: state.canvasWidth,
        canvasHeight: state.canvasHeight,
        pages: nextPages,
      })

      return {
        ...syncDerivedFromPages(nextPages, state.activePageId),
        savedProjects: nextSaved,
        lastSavedAt: now,
        past:
          !recordHistory || shouldCoalesce
            ? state.past
            : pushSnapshot(
                state.past,
                state.pages,
                state.activePageId,
                state.canvasWidth,
                state.canvasHeight,
              ),
        future: recordHistory ? [] : state.future,
        lastCoalesceKey: coalesceKey ?? null,
        lastCoalesceTime: now,
      }
    })
  }

  return {
    appView: 'home',
    currentProjectId: initialProjectId,
    projectTitle: 'Publication Sans Titre',
    savedProjects: loadSavedProjects(),
    lastSavedAt: null,

    canvasWidth: DEFAULT_ARTBOARD_WIDTH,
    canvasHeight: DEFAULT_ARTBOARD_HEIGHT,
    pages: [initialPage],
    activePageId: initialPage.id,

    canvasBackground: initialPage.canvasBackground,
    canvasGradient: undefined,
    elements: initialPage.elements,

    selectedId: null,
    editingTextId: null,
    clipboard: null,

    activeTab: 'templates',
    selectedCategory: 'all',
    zoom: 0.52,
    fitTrigger: 1,
    uploadedAssets: [],

    past: [],
    future: [],
    lastCoalesceKey: null,
    lastCoalesceTime: 0,

    exportHandler: null,

    setAppView: (appView) =>
      set((state) => ({
        appView,
        selectedId: appView === 'editor' ? state.selectedId : null,
        editingTextId: null,
        fitTrigger: appView === 'editor' ? state.fitTrigger + 1 : state.fitTrigger,
      })),

    createBlankProject: (width, height, title = 'Design Sans Titre') =>
      set((state) => {
        const page = createEmptyPage(1, '#FFFFFF')
        const projId = createId('proj')
        const safeW = Math.min(4000, Math.max(200, Math.round(width)))
        const safeH = Math.min(4000, Math.max(200, Math.round(height)))
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: projId,
          title,
          canvasWidth: safeW,
          canvasHeight: safeH,
          pages: [page],
        })
        return {
          appView: 'editor',
          currentProjectId: projId,
          projectTitle: title,
          canvasWidth: safeW,
          canvasHeight: safeH,
          ...syncDerivedFromPages([page], page.id),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
          past: [],
          future: [],
          fitTrigger: state.fitTrigger + 1,
        }
      }),

    startProjectFromTemplate: (template: DesignTemplate) =>
      set((state) => {
        const projId = createId('proj')
        const firstPage: CanvasPage = {
          id: createId('page'),
          title: 'Page 1',
          canvasBackground: template.canvasBackground,
          canvasGradient: template.canvasGradient
            ? { ...template.canvasGradient }
            : undefined,
          elements: template.elements.map((el) => ({
            ...el,
            id: createId(el.type),
          })),
        }
        const extraPages: CanvasPage[] = (template.additionalPages ?? []).map(
          (extra, idx) => ({
            id: createId('page'),
            title: extra.title || `Page ${idx + 2}`,
            canvasBackground: extra.canvasBackground,
            canvasGradient: extra.canvasGradient
              ? { ...extra.canvasGradient }
              : undefined,
            elements: extra.elements.map((el) => ({
              ...el,
              id: createId(el.type),
            })),
          }),
        )
        const allPages = [firstPage, ...extraPages]
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: projId,
          title: template.name,
          canvasWidth: template.width,
          canvasHeight: template.height,
          pages: allPages,
        })
        return {
          appView: 'editor',
          currentProjectId: projId,
          projectTitle: template.name,
          canvasWidth: template.width,
          canvasHeight: template.height,
          ...syncDerivedFromPages(allPages, firstPage.id),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
          past: [],
          future: [],
          fitTrigger: state.fitTrigger + 1,
        }
      }),

    openSavedProject: (projectId) =>
      set((state) => {
        const found = state.savedProjects.find((p) => p.id === projectId)
        if (!found || found.pages.length === 0) return state
        const pages = clonePages(found.pages)
        return {
          appView: 'editor',
          currentProjectId: found.id,
          projectTitle: found.title,
          canvasWidth: found.canvasWidth,
          canvasHeight: found.canvasHeight,
          ...syncDerivedFromPages(pages, pages[0].id),
          selectedId: null,
          editingTextId: null,
          past: [],
          future: [],
          fitTrigger: state.fitTrigger + 1,
        }
      }),

    deleteSavedProject: (projectId) =>
      set((state) => {
        const next = state.savedProjects.filter((p) => p.id !== projectId)
        persistProjectsToStorage(next)
        return { savedProjects: next }
      }),

    duplicateSavedProject: (projectId) =>
      set((state) => {
        const found = state.savedProjects.find((p) => p.id === projectId)
        if (!found) return state
        const copyId = createId('proj')
        const copiedPages = found.pages.map((p) => ({
          ...p,
          id: createId('page'),
          elements: p.elements.map((el) => ({ ...el, id: createId(el.type) })),
        }))
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: copyId,
          title: `${found.title} (copie)`,
          canvasWidth: found.canvasWidth,
          canvasHeight: found.canvasHeight,
          pages: copiedPages,
        })
        return { savedProjects: nextSaved }
      }),

    exportProjectJson: () => {
      const state = get()
      const payload = {
        version: 2,
        title: state.projectTitle,
        canvasWidth: state.canvasWidth,
        canvasHeight: state.canvasHeight,
        pages: state.pages,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const safeName =
        (state.projectTitle || 'projet-plume')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/gi, '-') || 'projet-plume'
      const link = document.createElement('a')
      link.download = `${safeName}.plume.json`
      link.href = url
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    },

    importProjectJson: (jsonText) => {
      try {
        const data = JSON.parse(jsonText) as {
          title?: string
          canvasWidth?: number
          canvasHeight?: number
          pages?: CanvasPage[]
        }
        if (!Array.isArray(data.pages) || data.pages.length === 0) return false
        const projId = createId('proj')
        const w = Math.min(4000, Math.max(200, Number(data.canvasWidth) || 1080))
        const h = Math.min(4000, Math.max(200, Number(data.canvasHeight) || 1080))
        const title = data.title || 'Projet importé'
        const pages = clonePages(data.pages)
        set((state) => {
          const nextSaved = upsertSavedProject(state.savedProjects, {
            id: projId,
            title,
            canvasWidth: w,
            canvasHeight: h,
            pages,
          })
          return {
            appView: 'editor',
            currentProjectId: projId,
            projectTitle: title,
            canvasWidth: w,
            canvasHeight: h,
            ...syncDerivedFromPages(pages, pages[0].id),
            savedProjects: nextSaved,
            lastSavedAt: Date.now(),
            selectedId: null,
            editingTextId: null,
            past: [],
            future: [],
            fitTrigger: state.fitTrigger + 1,
          }
        })
        return true
      } catch {
        return false
      }
    },

    setProjectTitle: (projectTitle) =>
      set((state) => {
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: projectTitle,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
          pages: state.pages,
        })
        return {
          projectTitle,
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
        }
      }),

    setCanvasBackground: (color, coalesceKey) => {
      mutateActivePage(
        (page) => ({
          ...page,
          canvasBackground: color,
          canvasGradient: undefined,
        }),
        { coalesceKey },
      )
    },

    setCanvasGradient: (gradient: CanvasGradient | undefined) => {
      mutateActivePage((page) => ({
        ...page,
        canvasGradient: gradient,
      }))
    },

    setCanvasSize: (width, height, adaptContent = true) =>
      set((state) => {
        const safeW = Math.min(4000, Math.max(200, Math.round(width)))
        const safeH = Math.min(4000, Math.max(200, Math.round(height)))
        if (safeW === state.canvasWidth && safeH === state.canvasHeight) {
          return state
        }

        const scaleX = safeW / state.canvasWidth
        const scaleY = safeH / state.canvasHeight
        const uniform = Math.min(scaleX, scaleY)

        const nextPages = adaptContent
          ? state.pages.map((page) => ({
              ...page,
              elements: page.elements.map((el) => {
                if (el.type === 'circle') {
                  const nextR = Math.max(12, Math.round(el.radius * uniform))
                  return {
                    ...el,
                    x: Math.round(el.x * scaleX),
                    y: Math.round(el.y * scaleY),
                    radius: nextR,
                    width: nextR * 2,
                    height: nextR * 2,
                  }
                }
                if (el.type === 'text') {
                  const nextW = Math.max(60, Math.round(el.width * uniform))
                  const centerRatioX = (el.x + el.width / 2) / state.canvasWidth
                  return {
                    ...el,
                    x: Math.round(centerRatioX * safeW - nextW / 2),
                    y: Math.round(el.y * scaleY),
                    width: nextW,
                    height: Math.max(24, Math.round(el.height * uniform)),
                    fontSize: Math.max(12, Math.round(el.fontSize * uniform)),
                  }
                }
                if (el.type === 'rect' || el.type === 'polygon') {
                  return {
                    ...el,
                    x: Math.round(el.x * scaleX),
                    y: Math.round(el.y * scaleY),
                    width: Math.max(16, Math.round(el.width * scaleX)),
                    height: Math.max(16, Math.round(el.height * scaleY)),
                    cornerRadius: Math.round(el.cornerRadius * uniform),
                  }
                }
                if (el.type === 'line') {
                  return {
                    ...el,
                    x: Math.round(el.x * scaleX),
                    y: Math.round(el.y * scaleY),
                    width: Math.max(24, Math.round(el.width * scaleX)),
                    height: Math.max(24, Math.round(el.height * scaleY)),
                    curve: Math.round(el.curve * scaleY),
                    lineThickness: Math.max(
                      2,
                      Math.round(el.lineThickness * uniform),
                    ),
                    arrowSize: Math.max(10, Math.round(el.arrowSize * uniform)),
                  }
                }
                return {
                  ...el,
                  x: Math.round(el.x * scaleX),
                  y: Math.round(el.y * scaleY),
                  width: Math.max(16, Math.round(el.width * uniform)),
                  height: Math.max(16, Math.round(el.height * uniform)),
                }
              }),
            }))
          : clonePages(state.pages)

        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: safeW,
          canvasHeight: safeH,
          pages: nextPages,
        })

        return {
          past: pushSnapshot(
            state.past,
            state.pages,
            state.activePageId,
            state.canvasWidth,
            state.canvasHeight,
          ),
          future: [],
          canvasWidth: safeW,
          canvasHeight: safeH,
          ...syncDerivedFromPages(nextPages, state.activePageId),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          fitTrigger: state.fitTrigger + 1,
          lastCoalesceKey: null,
        }
      }),

    applyTheme: (theme: DesignTheme) => {
      const { canvasWidth } = get()
      mutateActivePage((page) => {
        let accentIdx = 0
        const nextElements = page.elements.map((el) => {
          if (el.type === 'image') return el
          if (el.type === 'text') {
            const isLargeHeading = el.fontSize >= 46 || el.fontWeight === 'bold'
            return {
              ...el,
              fill: theme.textDark,
              fontFamily: isLargeHeading ? theme.headingFont : theme.bodyFont,
            }
          }
          // Forme de fond / grande carte vs forme d'accent
          const isSurfaceCard = el.width >= canvasWidth * 0.55
          if (isSurfaceCard) {
            return { ...el, fill: theme.surface }
          }
          const chosen = accentIdx % 2 === 0 ? theme.primary : theme.secondary
          accentIdx += 1
          return { ...el, fill: chosen }
        })

        return {
          ...page,
          canvasBackground: theme.background,
          canvasGradient: undefined,
          elements: nextElements,
        }
      })
    },

    addPage: () =>
      set((state) => {
        const newPage = createEmptyPage(
          state.pages.length + 1,
          state.canvasBackground,
        )
        const nextPages = [...state.pages, newPage]
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
          pages: nextPages,
        })
        return {
          past: pushSnapshot(
            state.past,
            state.pages,
            state.activePageId,
            state.canvasWidth,
            state.canvasHeight,
          ),
          future: [],
          ...syncDerivedFromPages(nextPages, newPage.id),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
        }
      }),

    duplicatePage: (pageId) =>
      set((state) => {
        const idx = state.pages.findIndex((p) => p.id === pageId)
        if (idx === -1) return state
        const src = state.pages[idx]
        const copy: CanvasPage = {
          id: createId('page'),
          title: `${src.title} (copie)`,
          canvasBackground: src.canvasBackground,
          canvasGradient: src.canvasGradient
            ? { ...src.canvasGradient }
            : undefined,
          elements: src.elements.map((el) => ({
            ...el,
            id: createId(el.type),
          })),
        }
        const nextPages = [...state.pages]
        nextPages.splice(idx + 1, 0, copy)
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
          pages: nextPages,
        })
        return {
          past: pushSnapshot(
            state.past,
            state.pages,
            state.activePageId,
            state.canvasWidth,
            state.canvasHeight,
          ),
          future: [],
          ...syncDerivedFromPages(nextPages, copy.id),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
        }
      }),

    deletePage: (pageId) =>
      set((state) => {
        if (state.pages.length <= 1) {
          // S'il ne reste qu'une seule page, on la vide proprement
          const cleared: CanvasPage = {
            ...state.pages[0],
            canvasBackground: '#FFFFFF',
            canvasGradient: undefined,
            elements: [],
          }
          return {
            past: pushSnapshot(
              state.past,
              state.pages,
              state.activePageId,
              state.canvasWidth,
              state.canvasHeight,
            ),
            future: [],
            ...syncDerivedFromPages([cleared], cleared.id),
            selectedId: null,
            editingTextId: null,
          }
        }
        const idx = state.pages.findIndex((p) => p.id === pageId)
        if (idx === -1) return state
        const nextPages = state.pages.filter((p) => p.id !== pageId)
        const fallbackActive =
          state.activePageId === pageId
            ? (nextPages[Math.max(0, idx - 1)]?.id ?? nextPages[0].id)
            : state.activePageId
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
          pages: nextPages,
        })
        return {
          past: pushSnapshot(
            state.past,
            state.pages,
            state.activePageId,
            state.canvasWidth,
            state.canvasHeight,
          ),
          future: [],
          ...syncDerivedFromPages(nextPages, fallbackActive),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
        }
      }),

    selectPage: (pageId) =>
      set((state) => {
        if (!state.pages.some((p) => p.id === pageId)) return state
        return {
          ...syncDerivedFromPages(state.pages, pageId),
          selectedId: null,
          editingTextId: null,
        }
      }),

    movePage: (pageId, direction) =>
      set((state) => {
        const idx = state.pages.findIndex((p) => p.id === pageId)
        const target = direction === 'left' ? idx - 1 : idx + 1
        if (idx === -1 || target < 0 || target >= state.pages.length) {
          return state
        }
        const nextPages = [...state.pages]
        const [moved] = nextPages.splice(idx, 1)
        nextPages.splice(target, 0, moved)
        return {
          ...syncDerivedFromPages(nextPages, state.activePageId),
        }
      }),

    setActiveTab: (activeTab) => set({ activeTab }),
    setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
    setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),
    zoomIn: () => set((state) => ({ zoom: clampZoom(state.zoom + 0.08) })),
    zoomOut: () => set((state) => ({ zoom: clampZoom(state.zoom - 0.08) })),
    resetZoom: (fitZoom) =>
      set((state) =>
        fitZoom !== undefined
          ? { zoom: clampZoom(fitZoom) }
          : { fitTrigger: state.fitTrigger + 1 },
      ),
    requestFitZoom: () =>
      set((state) => ({ fitTrigger: state.fitTrigger + 1 })),

    selectElement: (selectedId) =>
      set((state) => ({
        selectedId,
        editingTextId:
          selectedId !== state.editingTextId ? null : state.editingTextId,
      })),

    setEditingTextId: (editingTextId) => set({ editingTextId }),

    copySelected: () => {
      const state = get()
      const found = state.elements.find((el) => el.id === state.selectedId)
      if (found) {
        set({ clipboard: { ...found } })
      }
    },

    pasteClipboard: () => {
      const { clipboard } = get()
      if (!clipboard) return
      const copyId = createId(clipboard.type)
      const pasted: CanvasElement = {
        ...clipboard,
        id: copyId,
        name: `${clipboard.name} (copie)`,
        x: clipboard.x + 28,
        y: clipboard.y + 28,
        locked: false,
      }
      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, pasted],
      }))
      set({ selectedId: copyId, editingTextId: null })
    },

    addText: (preset: TextPresetKind, customFont?: string) => {
      const id = createId('txt')
      const state = get()
      const { canvasWidth, canvasHeight } = state
      const baseScale = Math.min(canvasWidth, canvasHeight) / 1080
      const offset = (state.elements.length % 6) * 20

      const presets: Record<
        TextPresetKind,
        {
          name: string
          text: string
          fontSize: number
          fontWeight: 'normal' | 'bold'
          fontFamily: string
          width: number
          height: number
        }
      > = {
        heading: {
          name: 'Titre',
          text: 'Votre titre principal',
          fontSize: Math.max(36, Math.round(76 * baseScale)),
          fontWeight: 'bold',
          fontFamily: customFont ?? 'Plus Jakarta Sans',
          width: Math.round(Math.min(canvasWidth * 0.78, 860)),
          height: Math.round(100 * baseScale),
        },
        subheading: {
          name: 'Sous-titre',
          text: 'Un sous-titre clair et percutant',
          fontSize: Math.max(24, Math.round(44 * baseScale)),
          fontWeight: 'bold',
          fontFamily: customFont ?? 'Plus Jakarta Sans',
          width: Math.round(Math.min(canvasWidth * 0.74, 780)),
          height: Math.round(64 * baseScale),
        },
        body: {
          name: 'Paragraphe',
          text: 'Double-cliquez sur ce bloc ou utilisez l’inspecteur pour personnaliser votre texte.',
          fontSize: Math.max(18, Math.round(28 * baseScale)),
          fontWeight: 'normal',
          fontFamily: customFont ?? 'Inter',
          width: Math.round(Math.min(canvasWidth * 0.7, 720)),
          height: Math.round(96 * baseScale),
        },
      }

      const cfg = presets[preset]
      const newElement: CanvasElement = {
        id,
        type: 'text',
        name: cfg.name,
        x: Math.round((canvasWidth - cfg.width) / 2 + offset),
        y: Math.round((canvasHeight - cfg.height) / 2 - 30 + offset),
        width: cfg.width,
        height: cfg.height,
        rotation: 0,
        opacity: 1,
        fill: '#1D1D1F',
        text: cfg.text,
        fontSize: cfg.fontSize,
        fontFamily: cfg.fontFamily,
        fontWeight: cfg.fontWeight,
        fontStyle: 'normal',
        align: 'center',
        lineHeight: 1.25,
      }

      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, newElement],
      }))
      set({ selectedId: id, editingTextId: null })
      return id
    },

    addTextPairing: (pairing: TextPairingKind) => {
      const state = get()
      const { canvasWidth, canvasHeight } = state
      const baseScale = Math.min(canvasWidth, canvasHeight) / 1080
      const boxW = Math.round(Math.min(canvasWidth * 0.76, 820))
      const x = Math.round((canvasWidth - boxW) / 2)
      const centerY = Math.round(canvasHeight / 2)

      const kickerId = createId('txt')
      const mainId = createId('txt')
      let items: CanvasElement[]

      if (pairing === 'editorial') {
        items = [
          {
            id: kickerId,
            type: 'text',
            name: 'Sur-titre éditorial',
            x,
            y: centerY - Math.round(92 * baseScale),
            width: boxW,
            height: Math.round(36 * baseScale),
            rotation: 0,
            opacity: 0.65,
            fill: '#1D1D1F',
            text: 'ÉDITION LIMITÉE • COLLECTION 2027',
            fontSize: Math.max(16, Math.round(22 * baseScale)),
            fontFamily: 'Space Grotesk',
            fontWeight: 'bold',
            fontStyle: 'normal',
            align: 'center',
            lineHeight: 1.2,
          },
          {
            id: mainId,
            type: 'text',
            name: 'Titre éditorial',
            x,
            y: centerY - Math.round(44 * baseScale),
            width: boxW,
            height: Math.round(110 * baseScale),
            rotation: 0,
            opacity: 1,
            fill: '#1D1D1F',
            text: 'L’art de la simplicité.',
            fontSize: Math.max(38, Math.round(78 * baseScale)),
            fontFamily: 'Playfair Display',
            fontWeight: 'bold',
            fontStyle: 'italic',
            align: 'center',
            lineHeight: 1.12,
          },
        ]
      } else if (pairing === 'modern') {
        items = [
          {
            id: mainId,
            type: 'text',
            name: 'Titre Moderne',
            x,
            y: centerY - Math.round(76 * baseScale),
            width: boxW,
            height: Math.round(96 * baseScale),
            rotation: 0,
            opacity: 1,
            fill: '#1D1D1F',
            text: 'Pensé dans les moindres détails.',
            fontSize: Math.max(36, Math.round(72 * baseScale)),
            fontFamily: 'Plus Jakarta Sans',
            fontWeight: 'bold',
            fontStyle: 'normal',
            align: 'center',
            lineHeight: 1.1,
          },
          {
            id: kickerId,
            type: 'text',
            name: 'Sous-titre Moderne',
            x,
            y: centerY + Math.round(38 * baseScale),
            width: boxW,
            height: Math.round(54 * baseScale),
            rotation: 0,
            opacity: 0.65,
            fill: '#1D1D1F',
            text: 'Une approche épurée, directe et résolument contemporaine.',
            fontSize: Math.max(18, Math.round(30 * baseScale)),
            fontFamily: 'Inter',
            fontWeight: 'normal',
            fontStyle: 'normal',
            align: 'center',
            lineHeight: 1.35,
          },
        ]
      } else {
        items = [
          {
            id: mainId,
            type: 'text',
            name: 'Titre minimaliste',
            x,
            y: centerY - Math.round(64 * baseScale),
            width: boxW,
            height: Math.round(96 * baseScale),
            rotation: 0,
            opacity: 1,
            fill: '#0071E3',
            text: 'NOUVELLE PERSPECTIVE',
            fontSize: Math.max(38, Math.round(74 * baseScale)),
            fontFamily: 'Space Grotesk',
            fontWeight: 'bold',
            fontStyle: 'normal',
            align: 'center',
            lineHeight: 1.08,
          },
          {
            id: kickerId,
            type: 'text',
            name: 'Légende minimaliste',
            x,
            y: centerY + Math.round(36 * baseScale),
            width: boxW,
            height: Math.round(44 * baseScale),
            rotation: 0,
            opacity: 0.75,
            fill: '#1D1D1F',
            text: 'Design • Identité • Direction créative',
            fontSize: Math.max(16, Math.round(26 * baseScale)),
            fontFamily: 'Inter',
            fontWeight: 'normal',
            fontStyle: 'normal',
            align: 'center',
            lineHeight: 1.3,
          },
        ]
      }

      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, ...items],
      }))
      set({ selectedId: mainId, editingTextId: null })
    },

    addShape: (preset: ShapePresetKind) => {
      const id = createId('shp')
      const state = get()
      const { canvasWidth, canvasHeight } = state
      const baseScale = Math.min(canvasWidth, canvasHeight) / 1080
      const offset = (state.elements.length % 6) * 24

      let newElement: CanvasElement

      if (preset === 'circle') {
        const radius = Math.max(60, Math.round(150 * baseScale))
        newElement = {
          id,
          type: 'circle',
          name: 'Cercle',
          x: Math.round(canvasWidth / 2 + offset),
          y: Math.round(canvasHeight / 2 + offset),
          width: radius * 2,
          height: radius * 2,
          radius,
          rotation: 0,
          opacity: 1,
          fill: '#0D9488',
        }
      } else if (preset === 'rounded-rect') {
        const width = Math.max(140, Math.round(380 * baseScale))
        const height = Math.max(100, Math.round(260 * baseScale))
        newElement = {
          id,
          type: 'rect',
          name: 'Rectangle arrondi',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: Math.round(44 * baseScale),
          rotation: 0,
          opacity: 1,
          fill: '#0071E3',
        }
      } else if (preset === 'pill') {
        const width = Math.max(160, Math.round(420 * baseScale))
        const height = Math.max(54, Math.round(108 * baseScale))
        newElement = {
          id,
          type: 'rect',
          name: 'Capsule',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: Math.round(height / 2),
          rotation: 0,
          opacity: 1,
          fill: '#1D1D1F',
        }
      } else if (
        preset === 'line' ||
        preset === 'curved-line' ||
        preset === 'dashed-line' ||
        preset === 'arrow-right' ||
        preset === 'curved-arrow' ||
        preset === 'double-arrow'
      ) {
        const width = Math.max(220, Math.round(480 * baseScale))
        const isCurved = preset === 'curved-line' || preset === 'curved-arrow'
        const curveAmount = isCurved ? Math.round(115 * baseScale) : 0
        const height = Math.max(
          90,
          Math.round((isCurved ? 220 : 120) * baseScale),
        )
        const labelMap: Record<string, string> = {
          line: 'Ligne modulable',
          'curved-line': 'Ligne courbe',
          'dashed-line': 'Ligne pointillée',
          'arrow-right': 'Flèche directionnelle',
          'curved-arrow': 'Flèche courbe',
          'double-arrow': 'Double flèche',
        }
        newElement = {
          id,
          type: 'line',
          name: labelMap[preset] ?? 'Ligne',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          rotation: 0,
          opacity: 1,
          fill:
            preset === 'arrow-right' || preset === 'curved-arrow'
              ? '#0071E3'
              : preset === 'double-arrow'
                ? '#4F46E5'
                : '#1D1D1F',
          lineThickness: Math.max(4, Math.round(6 * baseScale)),
          curve: curveAmount,
          arrowStart: preset === 'double-arrow',
          arrowEnd:
            preset === 'arrow-right' ||
            preset === 'curved-arrow' ||
            preset === 'double-arrow',
          arrowSize: Math.max(18, Math.round(28 * baseScale)),
          dashStyle: preset === 'dashed-line' ? 'dashed' : 'solid',
        }
      } else if (preset === 'arch') {
        const width = Math.max(150, Math.round(320 * baseScale))
        const height = Math.max(200, Math.round(420 * baseScale))
        newElement = {
          id,
          type: 'rect',
          name: 'Arche douce',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: Math.round(width / 2),
          rotation: 0,
          opacity: 1,
          fill: '#EA580C',
        }
      } else if (preset === 'frame') {
        const width = Math.max(180, Math.round(440 * baseScale))
        const height = Math.max(180, Math.round(440 * baseScale))
        newElement = {
          id,
          type: 'rect',
          name: 'Carte surface',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: Math.round(36 * baseScale),
          rotation: 0,
          opacity: 1,
          fill: '#FFFFFF',
          stroke: '#E5E5EA',
          strokeWidth: 2,
          shadowEnabled: true,
          shadowBlur: 24,
          shadowOffsetY: 8,
          shadowColor: 'rgba(0,0,0,0.08)',
        }
      } else if (preset === 'rect') {
        const width = Math.max(140, Math.round(340 * baseScale))
        const height = Math.max(140, Math.round(340 * baseScale))
        newElement = {
          id,
          type: 'rect',
          name: 'Carré',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: 0,
          rotation: 0,
          opacity: 1,
          fill: '#1D1D1F',
        }
      } else {
        const polyMeta = POLYGON_CATALOG.find((p) => p.kind === preset)
        const isWide =
          preset === 'block-arrow' ||
          preset === 'chevron' ||
          preset === 'parallelogram' ||
          preset === 'trapezoid'
        const width = Math.max(140, Math.round((isWide ? 380 : 300) * baseScale))
        const height = Math.max(110, Math.round((isWide ? 220 : 300) * baseScale))
        newElement = {
          id,
          type: 'polygon',
          polygonKind: preset as PolygonKind,
          name: polyMeta?.label ?? 'Forme',
          x: Math.round((canvasWidth - width) / 2 + offset),
          y: Math.round((canvasHeight - height) / 2 + offset),
          width,
          height,
          cornerRadius: 0,
          rotation: 0,
          opacity: 1,
          fill: polyMeta?.defaultFill ?? '#0071E3',
        }
      }

      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, newElement],
      }))
      set({ selectedId: id, editingTextId: null })
      return id
    },

    addSticker: (sticker: VectorSticker) => {
      const id = createId('stk')
      const state = get()
      const { canvasWidth, canvasHeight } = state
      const baseScale = Math.min(canvasWidth, canvasHeight) / 1080
      const size = Math.max(80, Math.round(180 * baseScale))
      const offset = (state.elements.length % 6) * 22

      const newElement: CanvasElement = {
        id,
        type: 'path',
        name: sticker.name,
        x: Math.round((canvasWidth - size) / 2 + offset),
        y: Math.round((canvasHeight - size) / 2 + offset),
        width: size,
        height: size,
        viewBoxSize: sticker.viewBoxSize,
        data: sticker.data,
        rotation: 0,
        opacity: 1,
        fill: sticker.defaultFill,
      }

      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, newElement],
      }))
      set({ selectedId: id, editingTextId: null })
      return id
    },

    addImageFromDataUrl: (src, name, naturalWidth, naturalHeight) => {
      const asset: UploadedAsset = {
        id: createId('asset'),
        name,
        src,
        naturalWidth,
        naturalHeight,
      }
      set((state) => ({
        uploadedAssets: [asset, ...state.uploadedAssets],
      }))
      return get().insertUploadedAsset(asset)
    },

    insertUploadedAsset: (asset) => {
      const id = createId('img')
      const state = get()
      const { canvasWidth, canvasHeight } = state
      const maxDim = Math.round(Math.min(canvasWidth, canvasHeight) * 0.64)
      const safeW = Math.max(1, asset.naturalWidth)
      const safeH = Math.max(1, asset.naturalHeight)
      const scale = Math.min(1, maxDim / Math.max(safeW, safeH))
      const width = Math.round(safeW * scale)
      const height = Math.round(safeH * scale)
      const offset = (state.elements.length % 5) * 20

      const newElement: CanvasElement = {
        id,
        type: 'image',
        name: asset.name || 'Image importée',
        x: Math.round((canvasWidth - width) / 2 + offset),
        y: Math.round((canvasHeight - height) / 2 + offset),
        width,
        height,
        cornerRadius: 0,
        rotation: 0,
        opacity: 1,
        fill: '#FFFFFF',
        src: asset.src,
      }

      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, newElement],
      }))
      set({ selectedId: id, editingTextId: null })
      return id
    },

    updateElement: (id, updates, options) => {
      mutateActivePage(
        (page) => ({
          ...page,
          elements: page.elements.map((el) =>
            el.id === id ? ({ ...el, ...updates } as CanvasElement) : el,
          ),
        }),
        options,
      )
    },

    toggleLockElement: (id) => {
      mutateActivePage((page) => ({
        ...page,
        elements: page.elements.map((el) =>
          el.id === id ? { ...el, locked: !el.locked } : el,
        ),
      }))
    },

    alignElement: (id, target: AlignTarget) => {
      const { canvasWidth, canvasHeight } = get()
      const margin = 48
      mutateActivePage((page) => ({
        ...page,
        elements: page.elements.map((el) => {
          if (el.id !== id) return el
          if (el.type === 'circle') {
            if (target === 'left') return { ...el, x: margin + el.radius }
            if (target === 'center-h')
              return { ...el, x: Math.round(canvasWidth / 2) }
            if (target === 'right')
              return { ...el, x: canvasWidth - margin - el.radius }
            if (target === 'top') return { ...el, y: margin + el.radius }
            if (target === 'center-v')
              return { ...el, y: Math.round(canvasHeight / 2) }
            return { ...el, y: canvasHeight - margin - el.radius }
          }
          if (target === 'left') return { ...el, x: margin }
          if (target === 'center-h')
            return { ...el, x: Math.round((canvasWidth - el.width) / 2) }
          if (target === 'right')
            return { ...el, x: canvasWidth - margin - el.width }
          if (target === 'top') return { ...el, y: margin }
          if (target === 'center-v')
            return { ...el, y: Math.round((canvasHeight - el.height) / 2) }
          return { ...el, y: canvasHeight - margin - el.height }
        }),
      }))
    },

    deleteElement: (id) => {
      mutateActivePage((page) => ({
        ...page,
        elements: page.elements.filter((el) => el.id !== id),
      }))
      set((state) => ({
        selectedId: state.selectedId === id ? null : state.selectedId,
        editingTextId: state.editingTextId === id ? null : state.editingTextId,
      }))
    },

    deleteSelected: () => {
      const { selectedId, elements, deleteElement } = get()
      if (!selectedId) return
      const target = elements.find((el) => el.id === selectedId)
      if (target?.locked) return
      deleteElement(selectedId)
    },

    duplicateElement: (id) => {
      const state = get()
      const source = state.elements.find((el) => el.id === id)
      if (!source) return
      const copyId = createId(source.type)
      const duplicated: CanvasElement = {
        ...source,
        id: copyId,
        name: `${source.name} (copie)`,
        x: source.x + 28,
        y: source.y + 28,
        locked: false,
      }
      mutateActivePage((page) => ({
        ...page,
        elements: [...page.elements, duplicated],
      }))
      set({ selectedId: copyId, editingTextId: null })
    },

    centerElement: (id) => {
      const { canvasWidth, canvasHeight } = get()
      mutateActivePage((page) => ({
        ...page,
        elements: page.elements.map((el) => {
          if (el.id !== id) return el
          return el.type === 'circle'
            ? {
                ...el,
                x: Math.round(canvasWidth / 2),
                y: Math.round(canvasHeight / 2),
              }
            : {
                ...el,
                x: Math.round((canvasWidth - el.width) / 2),
                y: Math.round((canvasHeight - el.height) / 2),
              }
        }),
      }))
    },

    moveLayerUp: (id) => {
      mutateActivePage((page) => {
        const idx = page.elements.findIndex((el) => el.id === id)
        if (idx === -1 || idx >= page.elements.length - 1) return page
        const next = [...page.elements]
        const [item] = next.splice(idx, 1)
        next.splice(idx + 1, 0, item)
        return { ...page, elements: next }
      })
    },

    moveLayerDown: (id) => {
      mutateActivePage((page) => {
        const idx = page.elements.findIndex((el) => el.id === id)
        if (idx <= 0) return page
        const next = [...page.elements]
        const [item] = next.splice(idx, 1)
        next.splice(idx - 1, 0, item)
        return { ...page, elements: next }
      })
    },

    applyTemplate: (template: DesignTemplate) =>
      set((state) => {
        const cloned: CanvasElement[] = template.elements.map((el) => ({
          ...el,
          id: createId(el.type),
        }))
        const basePages = state.pages.map((p) =>
          p.id === state.activePageId
            ? {
                ...p,
                canvasBackground: template.canvasBackground,
                canvasGradient: template.canvasGradient
                  ? { ...template.canvasGradient }
                  : undefined,
                elements: cloned,
              }
            : p,
        )
        const extraPages: CanvasPage[] =
          state.pages.length === 1 && template.additionalPages?.length
            ? template.additionalPages.map((extra, idx) => ({
                id: createId('page'),
                title: extra.title || `Page ${idx + 2}`,
                canvasBackground: extra.canvasBackground,
                canvasGradient: extra.canvasGradient
                  ? { ...extra.canvasGradient }
                  : undefined,
                elements: extra.elements.map((el) => ({
                  ...el,
                  id: createId(el.type),
                })),
              }))
            : []
        const nextPages = [...basePages, ...extraPages]
        const nextTitle =
          state.pages.length === 1 ? template.name : state.projectTitle
        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: nextTitle,
          canvasWidth: template.width,
          canvasHeight: template.height,
          pages: nextPages,
        })
        return {
          past: pushSnapshot(
            state.past,
            state.pages,
            state.activePageId,
            state.canvasWidth,
            state.canvasHeight,
          ),
          future: [],
          canvasWidth: template.width,
          canvasHeight: template.height,
          projectTitle: nextTitle,
          ...syncDerivedFromPages(nextPages, state.activePageId),
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: null,
          editingTextId: null,
          fitTrigger: state.fitTrigger + 1,
          lastCoalesceKey: null,
        }
      }),

    clearCanvas: () => {
      mutateActivePage((page) => ({
        ...page,
        canvasBackground: '#FFFFFF',
        canvasGradient: undefined,
        elements: [],
      }))
      set({ selectedId: null, editingTextId: null })
    },

    undo: () =>
      set((state) => {
        if (state.past.length === 0) return state
        const previous = state.past[state.past.length - 1]
        const nextPast = state.past.slice(0, -1)
        const currentSnapshot: HistorySnapshot = {
          pages: clonePages(state.pages),
          activePageId: state.activePageId,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
        }
        const restoredPages = clonePages(previous.pages)
        const derived = syncDerivedFromPages(
          restoredPages,
          previous.activePageId,
        )
        const stillExists = derived.elements.some(
          (el) => el.id === state.selectedId,
        )
        const sizeChanged =
          previous.canvasWidth !== state.canvasWidth ||
          previous.canvasHeight !== state.canvasHeight

        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: previous.canvasWidth,
          canvasHeight: previous.canvasHeight,
          pages: restoredPages,
        })

        return {
          past: nextPast,
          future: [currentSnapshot, ...state.future].slice(0, MAX_HISTORY),
          ...derived,
          canvasWidth: previous.canvasWidth,
          canvasHeight: previous.canvasHeight,
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: stillExists ? state.selectedId : null,
          editingTextId: null,
          fitTrigger: sizeChanged ? state.fitTrigger + 1 : state.fitTrigger,
          lastCoalesceKey: null,
        }
      }),

    redo: () =>
      set((state) => {
        if (state.future.length === 0) return state
        const [nextState, ...remainingFuture] = state.future
        const currentSnapshot: HistorySnapshot = {
          pages: clonePages(state.pages),
          activePageId: state.activePageId,
          canvasWidth: state.canvasWidth,
          canvasHeight: state.canvasHeight,
        }
        const restoredPages = clonePages(nextState.pages)
        const derived = syncDerivedFromPages(
          restoredPages,
          nextState.activePageId,
        )
        const stillExists = derived.elements.some(
          (el) => el.id === state.selectedId,
        )
        const sizeChanged =
          nextState.canvasWidth !== state.canvasWidth ||
          nextState.canvasHeight !== state.canvasHeight

        const nextSaved = upsertSavedProject(state.savedProjects, {
          id: state.currentProjectId,
          title: state.projectTitle,
          canvasWidth: nextState.canvasWidth,
          canvasHeight: nextState.canvasHeight,
          pages: restoredPages,
        })

        return {
          past: [...state.past, currentSnapshot].slice(-MAX_HISTORY),
          future: remainingFuture,
          ...derived,
          canvasWidth: nextState.canvasWidth,
          canvasHeight: nextState.canvasHeight,
          savedProjects: nextSaved,
          lastSavedAt: Date.now(),
          selectedId: stillExists ? state.selectedId : null,
          editingTextId: null,
          fitTrigger: sizeChanged ? state.fitTrigger + 1 : state.fitTrigger,
          lastCoalesceKey: null,
        }
      }),

    registerExportHandler: (exportHandler) => set({ exportHandler }),

    triggerExport: (options = { format: 'png', pixelRatio: 2 }) => {
      const handler = get().exportHandler
      if (handler) {
        handler(options)
      }
    },
  }
})
