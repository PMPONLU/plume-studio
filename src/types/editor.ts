export const DEFAULT_ARTBOARD_WIDTH = 1080
export const DEFAULT_ARTBOARD_HEIGHT = 1080

export type AppViewMode = 'home' | 'editor' | 'present'

export type ElementType =
  | 'text'
  | 'rect'
  | 'circle'
  | 'image'
  | 'path'
  | 'polygon'
  | 'line'

export type SidebarTab =
  | 'templates'
  | 'styles'
  | 'text'
  | 'shapes'
  | 'backgrounds'
  | 'uploads'

export type TemplateCategory =
  | 'all'
  | 'presentation'
  | 'cv-document'
  | 'social-square'
  | 'story-vertical'
  | 'logo'
  | 'poster'
  | 'video-cover'

export type TextAlign = 'left' | 'center' | 'right'
export type FontWeight = 'normal' | 'bold'
export type FontStyle = 'normal' | 'italic'

export type PolygonKind =
  | 'triangle'
  | 'right-triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star-5'
  | 'star-4'
  | 'star-8'
  | 'parallelogram'
  | 'trapezoid'
  | 'chevron'
  | 'block-arrow'
  | 'cross'

export type LineDashStyle = 'solid' | 'dashed' | 'dotted'

export type AlignTarget =
  | 'left'
  | 'center-h'
  | 'right'
  | 'top'
  | 'center-v'
  | 'bottom'

export type ExportFormat = 'png' | 'png-transparent' | 'jpg'

export interface ExportOptions {
  format: ExportFormat
  pixelRatio?: number
}

export interface CanvasGradient {
  enabled: boolean
  from: string
  to: string
  angle: number
}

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
  locked?: boolean
  stroke?: string
  strokeWidth?: number
  shadowEnabled?: boolean
  shadowColor?: string
  shadowBlur?: number
  shadowOffsetY?: number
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
}

export interface CircleElement extends BaseElement {
  type: 'circle'
  radius: number
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
  cornerRadius?: number
}

export interface PathElement extends BaseElement {
  type: 'path'
  data: string
  viewBoxSize: number
}

export interface PolygonElement extends BaseElement {
  type: 'polygon'
  polygonKind: PolygonKind
  cornerRadius: number
}

export interface LineElement extends BaseElement {
  type: 'line'
  lineThickness: number
  curve: number
  arrowStart: boolean
  arrowEnd: boolean
  arrowSize: number
  dashStyle: LineDashStyle
}

export type CanvasElement =
  | TextElement
  | RectElement
  | CircleElement
  | ImageElement
  | PathElement
  | PolygonElement
  | LineElement

export type ElementUpdates = Partial<
  Omit<TextElement, 'id' | 'type'> &
    Omit<RectElement, 'id' | 'type'> &
    Omit<CircleElement, 'id' | 'type'> &
    Omit<ImageElement, 'id' | 'type'> &
    Omit<PathElement, 'id' | 'type'> &
    Omit<PolygonElement, 'id' | 'type'> &
    Omit<LineElement, 'id' | 'type'>
>

export interface CanvasPage {
  id: string
  title: string
  canvasBackground: string
  canvasGradient?: CanvasGradient
  elements: CanvasElement[]
}

export interface HistorySnapshot {
  pages: CanvasPage[]
  activePageId: string
  canvasWidth: number
  canvasHeight: number
}

export interface UploadedAsset {
  id: string
  name: string
  src: string
  naturalWidth: number
  naturalHeight: number
}

export interface FormatPreset {
  id: string
  label: string
  shortLabel: string
  category: Exclude<TemplateCategory, 'all'>
  width: number
  height: number
  accent: string
}

export interface DesignTheme {
  id: string
  name: string
  background: string
  surface: string
  primary: string
  secondary: string
  textDark: string
  headingFont: string
  bodyFont: string
}

export interface VectorSticker {
  id: string
  name: string
  data: string
  viewBoxSize: number
  defaultFill: string
}

export interface GradientPreset {
  id: string
  name: string
  from: string
  to: string
  angle: number
}

export interface DesignTemplate {
  id: string
  name: string
  subtitle: string
  category: Exclude<TemplateCategory, 'all'>
  categoryLabel: string
  width: number
  height: number
  canvasBackground: string
  canvasGradient?: CanvasGradient
  accentColor: string
  secondaryColor?: string
  previewHeadline: string
  elements: CanvasElement[]
  additionalPages?: Omit<CanvasPage, 'id'>[]
}

export interface SavedProject {
  id: string
  title: string
  updatedAt: number
  canvasWidth: number
  canvasHeight: number
  pages: CanvasPage[]
  previewBackground: string
  previewAccent: string
}

export type TextPresetKind = 'heading' | 'subheading' | 'body'
export type TextPairingKind = 'editorial' | 'modern' | 'minimal'
export type ShapePresetKind =
  | 'rect'
  | 'rounded-rect'
  | 'circle'
  | 'pill'
  | 'frame'
  | 'arch'
  | 'line'
  | 'curved-line'
  | 'dashed-line'
  | 'arrow-right'
  | 'curved-arrow'
  | 'double-arrow'
  | PolygonKind

export interface EditorStoreState {
  appView: AppViewMode
  currentProjectId: string
  projectTitle: string
  savedProjects: SavedProject[]
  lastSavedAt: number | null

  canvasWidth: number
  canvasHeight: number
  pages: CanvasPage[]
  activePageId: string

  // Sélecteurs de commodité synchronisés avec la page active
  canvasBackground: string
  canvasGradient: CanvasGradient | undefined
  elements: CanvasElement[]

  selectedId: string | null
  editingTextId: string | null
  clipboard: CanvasElement | null

  activeTab: SidebarTab
  selectedCategory: TemplateCategory
  zoom: number
  fitTrigger: number
  uploadedAssets: UploadedAsset[]

  past: HistorySnapshot[]
  future: HistorySnapshot[]
  lastCoalesceKey: string | null
  lastCoalesceTime: number

  exportHandler: ((options: ExportOptions) => void) | null

  // Navigation & Projets
  setAppView: (view: AppViewMode) => void
  createBlankProject: (width: number, height: number, title?: string) => void
  startProjectFromTemplate: (template: DesignTemplate) => void
  openSavedProject: (projectId: string) => void
  deleteSavedProject: (projectId: string) => void
  duplicateSavedProject: (projectId: string) => void
  exportProjectJson: () => void
  importProjectJson: (jsonText: string) => boolean

  // Document & Pages
  setProjectTitle: (title: string) => void
  setCanvasBackground: (color: string, coalesceKey?: string) => void
  setCanvasGradient: (gradient: CanvasGradient | undefined) => void
  setCanvasSize: (width: number, height: number, adaptContent?: boolean) => void
  applyTheme: (theme: DesignTheme) => void

  addPage: () => void
  duplicatePage: (pageId: string) => void
  deletePage: (pageId: string) => void
  selectPage: (pageId: string) => void
  movePage: (pageId: string, direction: 'left' | 'right') => void

  // Barre latérale & Zoom
  setActiveTab: (tab: SidebarTab) => void
  setSelectedCategory: (category: TemplateCategory) => void
  setZoom: (zoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetZoom: (fitZoom?: number) => void
  requestFitZoom: () => void

  // Sélection & Presse-papiers
  selectElement: (id: string | null) => void
  setEditingTextId: (id: string | null) => void
  copySelected: () => void
  pasteClipboard: () => void

  // Ajout d'éléments
  addText: (preset: TextPresetKind, customFont?: string) => string
  addTextPairing: (pairing: TextPairingKind) => void
  addShape: (preset: ShapePresetKind) => string
  addSticker: (sticker: VectorSticker) => string
  addImageFromDataUrl: (
    src: string,
    name: string,
    naturalWidth: number,
    naturalHeight: number,
  ) => string
  insertUploadedAsset: (asset: UploadedAsset) => string

  // Modification & Alignement
  updateElement: (
    id: string,
    updates: ElementUpdates,
    options?: { recordHistory?: boolean; coalesceKey?: string },
  ) => void
  toggleLockElement: (id: string) => void
  alignElement: (id: string, target: AlignTarget) => void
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

  registerExportHandler: (handler: ((options: ExportOptions) => void) | null) => void
  triggerExport: (options?: ExportOptions) => void
}
