export const ARTBOARD_WIDTH = 1080
export const ARTBOARD_HEIGHT = 1080

export type ElementType = 'text' | 'rect' | 'circle' | 'image'

export type SidebarTab = 'text' | 'shapes' | 'uploads' | 'templates'

export type TextAlign = 'left' | 'center' | 'right'
export type FontWeight = 'normal' | 'bold'
export type FontStyle = 'normal' | 'italic'

export interface BaseElement {
  id: string
  type: ElementType
  name: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  fill: string
}

export interface TextElement extends BaseElement {
  type: 'text'
  text: string
  fontSize: number
  fontFamily: string
  fontWeight: FontWeight
  fontStyle: FontStyle
  align: TextAlign
  lineHeight: number
}

export interface RectElement extends BaseElement {
  type: 'rect'
  cornerRadius: number
  stroke?: string
  strokeWidth?: number
}

export interface CircleElement extends BaseElement {
  type: 'circle'
  radius: number
  stroke?: string
  strokeWidth?: number
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
}

export type CanvasElement =
  | TextElement
  | RectElement
  | CircleElement
  | ImageElement

export type ElementUpdates = Partial<
  Omit<TextElement, 'id' | 'type'> &
    Omit<RectElement, 'id' | 'type'> &
    Omit<CircleElement, 'id' | 'type'> &
    Omit<ImageElement, 'id' | 'type'>
>

export interface HistorySnapshot {
  elements: CanvasElement[]
  canvasBackground: string
}

export interface UploadedAsset {
  id: string
  name: string
  src: string
  naturalWidth: number
  naturalHeight: number
}

export interface DesignTemplate {
  id: string
  name: string
  subtitle: string
  canvasBackground: string
  accentColor: string
  elements: CanvasElement[]
}

export type TextPresetKind = 'heading' | 'subheading' | 'body'
export type ShapePresetKind = 'rect' | 'rounded-rect' | 'circle' | 'pill'

export interface EditorStoreState {
  projectTitle: string
  canvasBackground: string
  elements: CanvasElement[]
  selectedId: string | null
  editingTextId: string | null
  activeTab: SidebarTab
  zoom: number
  uploadedAssets: UploadedAsset[]

  past: HistorySnapshot[]
  future: HistorySnapshot[]
  lastCoalesceKey: string | null
  lastCoalesceTime: number

  exportHandler: (() => void) | null

  setProjectTitle: (title: string) => void
  setCanvasBackground: (color: string, coalesceKey?: string) => void
  setActiveTab: (tab: SidebarTab) => void
  setZoom: (zoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: (fitZoom?: number) => void

  selectElement: (id: string | null) => void
  setEditingTextId: (id: string | null) => void

  addText: (preset: TextPresetKind) => string
  addShape: (preset: ShapePresetKind) => string
  addImageFromDataUrl: (
    src: string,
    name: string,
    naturalWidth: number,
    naturalHeight: number,
  ) => string
  insertUploadedAsset: (asset: UploadedAsset) => string

  updateElement: (
    id: string,
    updates: ElementUpdates,
    options?: { recordHistory?: boolean; coalesceKey?: string },
  ) => void
  deleteElement: (id: string) => void
  deleteSelected: () => void
  duplicateElement: (id: string) => void
  centerElement: (id: string) => void

  moveLayerUp: (id: string) => void
  moveLayerDown: (id: string) => void

  applyTemplate: (template: DesignTemplate) => void
  clearCanvas: () => void

  undo: () => void
  redo: () => void

  registerExportHandler: (handler: (() => void) | null) => void
  triggerExportPng: () => void
}
