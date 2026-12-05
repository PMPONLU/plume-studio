import { create } from 'zustand'
import {
  DEFAULT_ARTBOARD_HEIGHT,
  DEFAULT_ARTBOARD_WIDTH,
  type CanvasElement,
  type DesignTemplate,
  type EditorStoreState,
  type HistorySnapshot,
  type ShapePresetKind,
  type TextPairingKind,
  type TextPresetKind,
  type UploadedAsset,
} from '../types/editor'

const MAX_HISTORY = 50
const COALESCE_WINDOW_MS = 650

const createId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const cloneElements = (elements: CanvasElement[]): CanvasElement[] =>
  elements.map((el) => ({ ...el }))

const pushSnapshot = (
  past: HistorySnapshot[],
  elements: CanvasElement[],
  canvasBackground: string,
  canvasWidth: number,
  canvasHeight: number,
): HistorySnapshot[] => {
  const next = [
    ...past,
    {
      elements: cloneElements(elements),
      canvasBackground,
      canvasWidth,
      canvasHeight,
    },
  ]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

const clampZoom = (z: number): number =>
  Math.min(2.5, Math.max(0.15, Math.round(z * 100) / 100))

export const useEditorStore = create<EditorStoreState>((set, get) => ({
  projectTitle: 'Publication Sans Titre',
  canvasWidth: DEFAULT_ARTBOARD_WIDTH,
  canvasHeight: DEFAULT_ARTBOARD_HEIGHT,
  canvasBackground: '#FFFFFF',
  elements: [],
  selectedId: null,
  editingTextId: null,
  activeTab: 'templates',
  selectedCategory: 'all',
  zoom: 0.55,
  fitTrigger: 1,
  uploadedAssets: [],

  past: [],
  future: [],
  lastCoalesceKey: null,
  lastCoalesceTime: 0,

  exportHandler: null,

  setProjectTitle: (projectTitle) => set({ projectTitle }),

  setCanvasBackground: (color, coalesceKey) =>
    set((state) => {
      if (state.canvasBackground === color) return state
      const now = Date.now()
      const shouldCoalesce =
        Boolean(coalesceKey) &&
        state.lastCoalesceKey === coalesceKey &&
        now - state.lastCoalesceTime < COALESCE_WINDOW_MS

      return {
        canvasBackground: color,
        past: shouldCoalesce
          ? state.past
          : pushSnapshot(
              state.past,
              state.elements,
              state.canvasBackground,
              state.canvasWidth,
              state.canvasHeight,
            ),
        future: [],
        lastCoalesceKey: coalesceKey ?? null,
        lastCoalesceTime: now,
      }
    }),

  setCanvasSize: (width, height) =>
    set((state) => {
      const safeW = Math.min(4000, Math.max(200, Math.round(width)))
      const safeH = Math.min(4000, Math.max(200, Math.round(height)))
      if (safeW === state.canvasWidth && safeH === state.canvasHeight) {
        return state
      }
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        canvasWidth: safeW,
        canvasHeight: safeH,
        fitTrigger: state.fitTrigger + 1,
        lastCoalesceKey: null,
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

  addText: (preset: TextPresetKind) => {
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
        fontFamily: 'Plus Jakarta Sans',
        width: Math.round(Math.min(canvasWidth * 0.78, 860)),
        height: Math.round(100 * baseScale),
      },
      subheading: {
        name: 'Sous-titre',
        text: 'Un sous-titre clair et percutant',
        fontSize: Math.max(24, Math.round(44 * baseScale)),
        fontWeight: 'bold',
        fontFamily: 'Plus Jakarta Sans',
        width: Math.round(Math.min(canvasWidth * 0.74, 780)),
        height: Math.round(64 * baseScale),
      },
      body: {
        name: 'Paragraphe',
        text: 'Double-cliquez sur ce bloc ou utilisez le panneau de droite pour personnaliser votre texte.',
        fontSize: Math.max(18, Math.round(28 * baseScale)),
        fontWeight: 'normal',
        fontFamily: 'Inter',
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
      fill: '#0F172A',
      text: cfg.text,
      fontSize: cfg.fontSize,
      fontFamily: cfg.fontFamily,
      fontWeight: cfg.fontWeight,
      fontStyle: 'normal',
      align: 'center',
      lineHeight: 1.25,
    }

    set({
      past: pushSnapshot(
        state.past,
        state.elements,
        state.canvasBackground,
        state.canvasWidth,
        state.canvasHeight,
      ),
      future: [],
      elements: [...state.elements, newElement],
      selectedId: id,
      editingTextId: null,
      lastCoalesceKey: null,
    })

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
    } else if (pairing === 'keynote') {
      items = [
        {
          id: mainId,
          type: 'text',
          name: 'Titre Keynote',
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
          name: 'Sous-titre Keynote',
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

    set({
      past: pushSnapshot(
        state.past,
        state.elements,
        state.canvasBackground,
        state.canvasWidth,
        state.canvasHeight,
      ),
      future: [],
      elements: [...state.elements, ...items],
      selectedId: mainId,
      editingTextId: null,
      lastCoalesceKey: null,
    })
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
    } else if (preset === 'line') {
      const width = Math.max(200, Math.round(520 * baseScale))
      const height = Math.max(4, Math.round(6 * baseScale))
      newElement = {
        id,
        type: 'rect',
        name: 'Ligne séparatrice',
        x: Math.round((canvasWidth - width) / 2 + offset),
        y: Math.round((canvasHeight - height) / 2 + offset),
        width,
        height,
        cornerRadius: Math.round(height / 2),
        rotation: 0,
        opacity: 1,
        fill: '#1D1D1F',
      }
    } else if (preset === 'frame') {
      const width = Math.max(180, Math.round(440 * baseScale))
      const height = Math.max(180, Math.round(440 * baseScale))
      newElement = {
        id,
        type: 'rect',
        name: 'Carte claire',
        x: Math.round((canvasWidth - width) / 2 + offset),
        y: Math.round((canvasHeight - height) / 2 + offset),
        width,
        height,
        cornerRadius: Math.round(36 * baseScale),
        rotation: 0,
        opacity: 1,
        fill: '#F5F5F7',
        stroke: '#D2D2D7',
        strokeWidth: 2,
      }
    } else {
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
    }

    set({
      past: pushSnapshot(
        state.past,
        state.elements,
        state.canvasBackground,
        state.canvasWidth,
        state.canvasHeight,
      ),
      future: [],
      elements: [...state.elements, newElement],
      selectedId: id,
      editingTextId: null,
      lastCoalesceKey: null,
    })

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
      rotation: 0,
      opacity: 1,
      fill: '#FFFFFF',
      src: asset.src,
    }

    set({
      past: pushSnapshot(
        state.past,
        state.elements,
        state.canvasBackground,
        state.canvasWidth,
        state.canvasHeight,
      ),
      future: [],
      elements: [...state.elements, newElement],
      selectedId: id,
      editingTextId: null,
      lastCoalesceKey: null,
    })

    return id
  },

  updateElement: (id, updates, options) =>
    set((state) => {
      const targetIndex = state.elements.findIndex((el) => el.id === id)
      if (targetIndex === -1) return state

      const recordHistory = options?.recordHistory ?? true
      const coalesceKey = options?.coalesceKey
      const now = Date.now()
      const shouldCoalesce =
        Boolean(coalesceKey) &&
        state.lastCoalesceKey === coalesceKey &&
        now - state.lastCoalesceTime < COALESCE_WINDOW_MS

      const nextElements = state.elements.map((el) =>
        el.id === id ? ({ ...el, ...updates } as CanvasElement) : el,
      )

      return {
        elements: nextElements,
        past:
          !recordHistory || shouldCoalesce
            ? state.past
            : pushSnapshot(
                state.past,
                state.elements,
                state.canvasBackground,
                state.canvasWidth,
                state.canvasHeight,
              ),
        future: recordHistory ? [] : state.future,
        lastCoalesceKey: coalesceKey ?? null,
        lastCoalesceTime: now,
      }
    }),

  deleteElement: (id) =>
    set((state) => {
      if (!state.elements.some((el) => el.id === id)) return state
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: state.elements.filter((el) => el.id !== id),
        selectedId: state.selectedId === id ? null : state.selectedId,
        editingTextId: state.editingTextId === id ? null : state.editingTextId,
        lastCoalesceKey: null,
      }
    }),

  deleteSelected: () => {
    const { selectedId, deleteElement } = get()
    if (selectedId) {
      deleteElement(selectedId)
    }
  },

  duplicateElement: (id) =>
    set((state) => {
      const source = state.elements.find((el) => el.id === id)
      if (!source) return state
      const copyId = createId(source.type)
      const duplicated: CanvasElement = {
        ...source,
        id: copyId,
        name: `${source.name} (copie)`,
        x: source.x + 28,
        y: source.y + 28,
      }
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: [...state.elements, duplicated],
        selectedId: copyId,
        editingTextId: null,
        lastCoalesceKey: null,
      }
    }),

  centerElement: (id) =>
    set((state) => {
      const source = state.elements.find((el) => el.id === id)
      if (!source) return state
      const centeredX =
        source.type === 'circle'
          ? Math.round(state.canvasWidth / 2)
          : Math.round((state.canvasWidth - source.width) / 2)
      const centeredY =
        source.type === 'circle'
          ? Math.round(state.canvasHeight / 2)
          : Math.round((state.canvasHeight - source.height) / 2)

      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: state.elements.map((el) =>
          el.id === id ? { ...el, x: centeredX, y: centeredY } : el,
        ),
        lastCoalesceKey: null,
      }
    }),

  moveLayerUp: (id) =>
    set((state) => {
      const idx = state.elements.findIndex((el) => el.id === id)
      if (idx === -1 || idx >= state.elements.length - 1) return state
      const next = [...state.elements]
      const [item] = next.splice(idx, 1)
      next.splice(idx + 1, 0, item)
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: next,
        lastCoalesceKey: null,
      }
    }),

  moveLayerDown: (id) =>
    set((state) => {
      const idx = state.elements.findIndex((el) => el.id === id)
      if (idx <= 0) return state
      const next = [...state.elements]
      const [item] = next.splice(idx, 1)
      next.splice(idx - 1, 0, item)
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: next,
        lastCoalesceKey: null,
      }
    }),

  applyTemplate: (template: DesignTemplate) =>
    set((state) => {
      const cloned: CanvasElement[] = template.elements.map((el) => ({
        ...el,
        id: createId(el.type),
      }))
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        canvasWidth: template.width,
        canvasHeight: template.height,
        canvasBackground: template.canvasBackground,
        elements: cloned,
        selectedId: null,
        editingTextId: null,
        projectTitle: template.name,
        fitTrigger: state.fitTrigger + 1,
        lastCoalesceKey: null,
      }
    }),

  clearCanvas: () =>
    set((state) => {
      if (state.elements.length === 0 && state.canvasBackground === '#FFFFFF') {
        return state
      }
      return {
        past: pushSnapshot(
          state.past,
          state.elements,
          state.canvasBackground,
          state.canvasWidth,
          state.canvasHeight,
        ),
        future: [],
        elements: [],
        canvasBackground: '#FFFFFF',
        selectedId: null,
        editingTextId: null,
        lastCoalesceKey: null,
      }
    }),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      const nextPast = state.past.slice(0, -1)
      const currentSnapshot: HistorySnapshot = {
        elements: cloneElements(state.elements),
        canvasBackground: state.canvasBackground,
        canvasWidth: state.canvasWidth,
        canvasHeight: state.canvasHeight,
      }
      const stillExists = previous.elements.some(
        (el) => el.id === state.selectedId,
      )
      const sizeChanged =
        previous.canvasWidth !== state.canvasWidth ||
        previous.canvasHeight !== state.canvasHeight

      return {
        past: nextPast,
        future: [currentSnapshot, ...state.future].slice(0, MAX_HISTORY),
        elements: cloneElements(previous.elements),
        canvasBackground: previous.canvasBackground,
        canvasWidth: previous.canvasWidth,
        canvasHeight: previous.canvasHeight,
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
        elements: cloneElements(state.elements),
        canvasBackground: state.canvasBackground,
        canvasWidth: state.canvasWidth,
        canvasHeight: state.canvasHeight,
      }
      const stillExists = nextState.elements.some(
        (el) => el.id === state.selectedId,
      )
      const restoredId =
        !stillExists && nextState.elements.length > state.elements.length
          ? nextState.elements[nextState.elements.length - 1]?.id ?? null
          : null
      const sizeChanged =
        nextState.canvasWidth !== state.canvasWidth ||
        nextState.canvasHeight !== state.canvasHeight

      return {
        past: [...state.past, currentSnapshot].slice(-MAX_HISTORY),
        future: remainingFuture,
        elements: cloneElements(nextState.elements),
        canvasBackground: nextState.canvasBackground,
        canvasWidth: nextState.canvasWidth,
        canvasHeight: nextState.canvasHeight,
        selectedId: stillExists ? state.selectedId : restoredId,
        editingTextId: null,
        fitTrigger: sizeChanged ? state.fitTrigger + 1 : state.fitTrigger,
        lastCoalesceKey: null,
      }
    }),

  registerExportHandler: (exportHandler) => set({ exportHandler }),

  triggerExportPng: () => {
    const handler = get().exportHandler
    if (handler) {
      handler()
    }
  },
}))
