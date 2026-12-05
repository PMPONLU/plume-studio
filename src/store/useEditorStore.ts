import { create } from 'zustand'
import {
  ARTBOARD_HEIGHT,
  ARTBOARD_WIDTH,
  type CanvasElement,
  type DesignTemplate,
  type EditorStoreState,
  type HistorySnapshot,
  type ShapePresetKind,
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
): HistorySnapshot[] => {
  const next = [
    ...past,
    {
      elements: cloneElements(elements),
      canvasBackground,
    },
  ]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

const clampZoom = (z: number): number =>
  Math.min(2.5, Math.max(0.2, Math.round(z * 100) / 100))

export const useEditorStore = create<EditorStoreState>((set, get) => ({
  projectTitle: 'Publication Sans Titre',
  canvasBackground: '#FFFFFF',
  elements: [],
  selectedId: null,
  editingTextId: null,
  activeTab: 'shapes',
  zoom: 0.58,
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
          : pushSnapshot(state.past, state.elements, state.canvasBackground),
        future: [],
        lastCoalesceKey: coalesceKey ?? null,
        lastCoalesceTime: now,
      }
    }),

  setActiveTab: (activeTab) => set({ activeTab }),

  setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),

  zoomIn: () => set((state) => ({ zoom: clampZoom(state.zoom + 0.1) })),

  zoomOut: () => set((state) => ({ zoom: clampZoom(state.zoom - 0.1) })),

  resetZoom: (fitZoom) => set({ zoom: clampZoom(fitZoom ?? 0.58) }),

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
    const offset = (state.elements.length % 6) * 22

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
        fontSize: 76,
        fontWeight: 'bold',
        fontFamily: 'Plus Jakarta Sans',
        width: 760,
        height: 100,
      },
      subheading: {
        name: 'Sous-titre',
        text: 'Un sous-titre clair et percutant',
        fontSize: 44,
        fontWeight: 'bold',
        fontFamily: 'Plus Jakarta Sans',
        width: 720,
        height: 64,
      },
      body: {
        name: 'Paragraphe',
        text: 'Double-cliquez sur ce bloc ou utilisez le panneau de droite pour personnaliser votre texte.',
        fontSize: 28,
        fontWeight: 'normal',
        fontFamily: 'Inter',
        width: 680,
        height: 96,
      },
    }

    const cfg = presets[preset]
    const newElement: CanvasElement = {
      id,
      type: 'text',
      name: cfg.name,
      x: Math.round((ARTBOARD_WIDTH - cfg.width) / 2 + offset),
      y: Math.round((ARTBOARD_HEIGHT - cfg.height) / 2 - 40 + offset),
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
      past: pushSnapshot(state.past, state.elements, state.canvasBackground),
      future: [],
      elements: [...state.elements, newElement],
      selectedId: id,
      editingTextId: null,
      lastCoalesceKey: null,
    })

    return id
  },

  addShape: (preset: ShapePresetKind) => {
    const id = createId('shp')
    const state = get()
    const offset = (state.elements.length % 6) * 26

    let newElement: CanvasElement

    if (preset === 'circle') {
      const radius = 150
      newElement = {
        id,
        type: 'circle',
        name: 'Cercle',
        x: Math.round(ARTBOARD_WIDTH / 2 + offset),
        y: Math.round(ARTBOARD_HEIGHT / 2 + offset),
        width: radius * 2,
        height: radius * 2,
        radius,
        rotation: 0,
        opacity: 1,
        fill: '#0D9488',
      }
    } else if (preset === 'rounded-rect') {
      const width = 380
      const height = 260
      newElement = {
        id,
        type: 'rect',
        name: 'Rectangle arrondi',
        x: Math.round((ARTBOARD_WIDTH - width) / 2 + offset),
        y: Math.round((ARTBOARD_HEIGHT - height) / 2 + offset),
        width,
        height,
        cornerRadius: 40,
        rotation: 0,
        opacity: 1,
        fill: '#2563EB',
      }
    } else if (preset === 'pill') {
      const width = 420
      const height = 110
      newElement = {
        id,
        type: 'rect',
        name: 'Badge pastille',
        x: Math.round((ARTBOARD_WIDTH - width) / 2 + offset),
        y: Math.round((ARTBOARD_HEIGHT - height) / 2 + offset),
        width,
        height,
        cornerRadius: 55,
        rotation: 0,
        opacity: 1,
        fill: '#EA580C',
      }
    } else {
      const width = 360
      const height = 360
      newElement = {
        id,
        type: 'rect',
        name: 'Rectangle',
        x: Math.round((ARTBOARD_WIDTH - width) / 2 + offset),
        y: Math.round((ARTBOARD_HEIGHT - height) / 2 + offset),
        width,
        height,
        cornerRadius: 0,
        rotation: 0,
        opacity: 1,
        fill: '#2563EB',
      }
    }

    set({
      past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
    const maxDim = 680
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
      x: Math.round((ARTBOARD_WIDTH - width) / 2 + offset),
      y: Math.round((ARTBOARD_HEIGHT - height) / 2 + offset),
      width,
      height,
      rotation: 0,
      opacity: 1,
      fill: '#FFFFFF',
      src: asset.src,
    }

    set({
      past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
            : pushSnapshot(state.past, state.elements, state.canvasBackground),
        future: recordHistory ? [] : state.future,
        lastCoalesceKey: coalesceKey ?? null,
        lastCoalesceTime: now,
      }
    }),

  deleteElement: (id) =>
    set((state) => {
      if (!state.elements.some((el) => el.id === id)) return state
      return {
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
          ? Math.round(ARTBOARD_WIDTH / 2)
          : Math.round((ARTBOARD_WIDTH - source.width) / 2)
      const centeredY =
        source.type === 'circle'
          ? Math.round(ARTBOARD_HEIGHT / 2)
          : Math.round((ARTBOARD_HEIGHT - source.height) / 2)

      return {
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
        future: [],
        canvasBackground: template.canvasBackground,
        elements: cloned,
        selectedId: null,
        editingTextId: null,
        projectTitle: template.name,
        lastCoalesceKey: null,
      }
    }),

  clearCanvas: () =>
    set((state) => {
      if (state.elements.length === 0 && state.canvasBackground === '#FFFFFF') {
        return state
      }
      return {
        past: pushSnapshot(state.past, state.elements, state.canvasBackground),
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
      }
      const stillExists = previous.elements.some(
        (el) => el.id === state.selectedId,
      )
      return {
        past: nextPast,
        future: [currentSnapshot, ...state.future].slice(0, MAX_HISTORY),
        elements: cloneElements(previous.elements),
        canvasBackground: previous.canvasBackground,
        selectedId: stillExists ? state.selectedId : null,
        editingTextId: null,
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
      }
      const stillExists = nextState.elements.some(
        (el) => el.id === state.selectedId,
      )
      const restoredId =
        !stillExists && nextState.elements.length > state.elements.length
          ? nextState.elements[nextState.elements.length - 1]?.id ?? null
          : null
      return {
        past: [...state.past, currentSnapshot].slice(-MAX_HISTORY),
        future: remainingFuture,
        elements: cloneElements(nextState.elements),
        canvasBackground: nextState.canvasBackground,
        selectedId: stillExists ? state.selectedId : restoredId,
        editingTextId: null,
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
