import type Konva from 'konva'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  Italic,
  Lock,
  Maximize2,
  Minus,
  Palette,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Circle as KonvaCircle,
  Group,
  Layer,
  Line as KonvaLine,
  Path as KonvaPath,
  Rect as KonvaRect,
  Stage,
  Text as KonvaText,
  Transformer,
} from 'react-konva'
import { FONT_OPTIONS, FORMAT_PRESETS } from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type {
  CanvasElement,
  ExportOptions,
  TextAlign,
  TextElement,
} from '../../types/editor'
import {
  buildRoundedPolygonPath,
  computeLineGeometry,
  getMaxPolygonCornerRadius,
} from '../../utils/shapeGeometry'
import { ArtboardPreview } from '../common/ArtboardPreview'
import { CanvasImageNode } from './CanvasImageNode'

export function EditorCanvas() {
  const pages = useEditorStore((s) => s.pages)
  const activePageId = useEditorStore((s) => s.activePageId)
  const elements = useEditorStore((s) => s.elements)
  const selectedId = useEditorStore((s) => s.selectedId)
  const editingTextId = useEditorStore((s) => s.editingTextId)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const canvasBackground = useEditorStore((s) => s.canvasBackground)
  const canvasGradient = useEditorStore((s) => s.canvasGradient)
  const projectTitle = useEditorStore((s) => s.projectTitle)
  const zoom = useEditorStore((s) => s.zoom)
  const fitTrigger = useEditorStore((s) => s.fitTrigger)

  const selectElement = useEditorStore((s) => s.selectElement)
  const setEditingTextId = useEditorStore((s) => s.setEditingTextId)
  const updateElement = useEditorStore((s) => s.updateElement)
  const toggleLockElement = useEditorStore((s) => s.toggleLockElement)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const centerElement = useEditorStore((s) => s.centerElement)
  const deleteElement = useEditorStore((s) => s.deleteElement)
  const moveLayerUp = useEditorStore((s) => s.moveLayerUp)
  const moveLayerDown = useEditorStore((s) => s.moveLayerDown)
  const setCanvasBackground = useEditorStore((s) => s.setCanvasBackground)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)

  const addPage = useEditorStore((s) => s.addPage)
  const duplicatePage = useEditorStore((s) => s.duplicatePage)
  const deletePage = useEditorStore((s) => s.deletePage)
  const selectPage = useEditorStore((s) => s.selectPage)
  const movePage = useEditorStore((s) => s.movePage)

  const setZoom = useEditorStore((s) => s.setZoom)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const requestFitZoom = useEditorStore((s) => s.requestFitZoom)
  const registerExportHandler = useEditorStore((s) => s.registerExportHandler)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const artboardExportGroupRef = useRef<Konva.Group | null>(null)
  const artboardBgRectRef = useRef<Konva.Rect | null>(null)
  const transformerRef = useRef<Konva.Transformer | null>(null)
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({})
  const lastAppliedFitRef = useRef<number>(0)

  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [inlineTextDraft, setInlineTextDraft] = useState('')
  const [snapGuides, setSnapGuides] = useState<{
    vertical: boolean
    horizontal: boolean
  }>({
    vertical: false,
    horizontal: false,
  })

  // Observer la taille réelle de l'espace central
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      setViewport({
        width: Math.floor(rect.width),
        height: Math.floor(rect.height),
      })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Ajuster automatiquement le zoom en respectant l'échelle visuelle de chaque format
  useEffect(() => {
    if (viewport.width <= 0 || viewport.height <= 0) return
    if (lastAppliedFitRef.current === fitTrigger) return

    lastAppliedFitRef.current = fitTrigger
    const isCompactLogo = canvasWidth <= 850 && canvasHeight <= 850
    const isSquareSocial =
      !isCompactLogo && Math.abs(canvasWidth - canvasHeight) <= 40

    const scaleAllowance = isCompactLogo
      ? 0.68
      : isSquareSocial
        ? 0.86
        : 0.94

    const fit = Math.min(
      ((viewport.width - 104) * scaleAllowance) / canvasWidth,
      ((viewport.height - 124) * scaleAllowance) / canvasHeight,
    )
    const clampedFit = Math.min(
      0.92,
      Math.max(0.16, Math.floor(fit * 100) / 100),
    )
    setZoom(clampedFit)
  }, [
    viewport.width,
    viewport.height,
    canvasWidth,
    canvasHeight,
    fitTrigger,
    setZoom,
  ])

  const padding = 52
  const effectiveVpW = viewport.width || 900
  const effectiveVpH = viewport.height || 640
  const stageWidth = Math.max(
    effectiveVpW,
    Math.round(canvasWidth * zoom + padding * 2),
  )
  const stageHeight = Math.max(
    effectiveVpH,
    Math.round(canvasHeight * zoom + padding * 2),
  )
  const offsetX = Math.round((stageWidth - canvasWidth * zoom) / 2)
  const offsetY = Math.round((stageHeight - canvasHeight * zoom) / 2)

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) ?? null,
    [elements, selectedId],
  )

  const editingTextElement = useMemo(
    () =>
      elements.find(
        (el): el is TextElement =>
          el.id === editingTextId && el.type === 'text',
      ) ?? null,
    [elements, editingTextId],
  )

  // Synchroniser Konva.Transformer avec l'élément sélectionné (désactivé si verrouillé)
  useEffect(() => {
    const tr = transformerRef.current
    if (!tr) return

    if (
      selectedId &&
      selectedId !== editingTextId &&
      selectedElement &&
      !selectedElement.locked
    ) {
      const targetNode = nodeRefs.current[selectedId]
      if (targetNode) {
        tr.nodes([targetNode])
        tr.getLayer()?.batchDraw()
        return
      }
    }
    tr.nodes([])
    tr.getLayer()?.batchDraw()
  }, [
    selectedId,
    selectedElement,
    editingTextId,
    elements,
    zoom,
    canvasWidth,
    canvasHeight,
  ])

  // Export multi-format haute définition (PNG 2x, PNG Transparent, JPG)
  const exportArtboard = useCallback(
    (options: ExportOptions) => {
      const group = artboardExportGroupRef.current
      const bgNode = artboardBgRectRef.current
      if (!group) return

      const prevX = group.x()
      const prevY = group.y()
      const prevScaleX = group.scaleX()
      const prevScaleY = group.scaleY()
      const isTransparent = options.format === 'png-transparent'
      const isJpg = options.format === 'jpg'

      if (isTransparent && bgNode) {
        bgNode.visible(false)
      }

      group.position({ x: 0, y: 0 })
      group.scale({ x: 1, y: 1 })

      const dataUrl = group.toDataURL({
        x: 0,
        y: 0,
        width: canvasWidth,
        height: canvasHeight,
        pixelRatio: options.pixelRatio ?? 2,
        mimeType: isJpg ? 'image/jpeg' : 'image/png',
        quality: isJpg ? 0.94 : 1,
      })

      group.position({ x: prevX, y: prevY })
      group.scale({ x: prevScaleX, y: prevScaleY })
      if (isTransparent && bgNode) {
        bgNode.visible(true)
      }
      group.getLayer()?.batchDraw()

      const safeFileName =
        (projectTitle || 'design-plume')
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/gi, '-')
          .replace(/^-+|-+$/g, '') || 'design-plume'

      const pageIdx =
        pages.findIndex((p) => p.id === activePageId) + 1
      const pageSuffix = pages.length > 1 ? `-p${pageIdx}` : ''
      const ext = isJpg ? 'jpg' : 'png'

      const link = document.createElement('a')
      link.download = `${safeFileName}${pageSuffix}-${canvasWidth}x${canvasHeight}.${ext}`
      link.href = dataUrl
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    [projectTitle, canvasWidth, canvasHeight, pages, activePageId],
  )

  useEffect(() => {
    registerExportHandler(exportArtboard)
    return () => registerExportHandler(null)
  }, [exportArtboard, registerExportHandler])

  const handleStageMouseDown = (
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    const clickedOnStage = e.target === e.target.getStage()
    const clickedOnArtboardBg = e.target.name() === 'artboard-background'
    if (clickedOnStage || clickedOnArtboardBg) {
      selectElement(null)
    }
  }

  // Guides magnétiques intelligents (centre de page + alignement entre éléments)
  const handleDragMove = (
    el: CanvasElement,
    e: Konva.KonvaEventObject<DragEvent>,
  ) => {
    if (el.rotation !== 0) {
      if (snapGuides.vertical || snapGuides.horizontal) {
        setSnapGuides({ vertical: false, horizontal: false })
      }
      return
    }

    const node = e.target
    const snapThreshold = 8 / zoom
    const midX = canvasWidth / 2
    const midY = canvasHeight / 2

    const elCenterX = el.type === 'circle' ? node.x() : node.x() + el.width / 2
    const elCenterY = el.type === 'circle' ? node.y() : node.y() + el.height / 2

    let vertical = false
    let horizontal = false

    if (Math.abs(elCenterX - midX) <= snapThreshold) {
      vertical = true
      node.x(el.type === 'circle' ? midX : Math.round(midX - el.width / 2))
    }

    if (Math.abs(elCenterY - midY) <= snapThreshold) {
      horizontal = true
      node.y(el.type === 'circle' ? midY : Math.round(midY - el.height / 2))
    }

    if (vertical !== snapGuides.vertical || horizontal !== snapGuides.horizontal) {
      setSnapGuides({ vertical, horizontal })
    }
  }

  const handleDragEnd = (
    el: CanvasElement,
    e: Konva.KonvaEventObject<DragEvent>,
  ) => {
    setSnapGuides({ vertical: false, horizontal: false })
    const node = e.target
    updateElement(el.id, {
      x: Math.round(node.x()),
      y: Math.round(node.y()),
    })
  }

  const handleTransformEnd = (
    el: CanvasElement,
    e: Konva.KonvaEventObject<Event>,
  ) => {
    const node = e.target
    const scaleX = node.scaleX()
    const scaleY = node.scaleY()
    const rotation = Math.round(node.rotation())

    if (el.type === 'circle') {
      const nextRadius = Math.max(
        12,
        Math.round(el.radius * Math.max(Math.abs(scaleX), Math.abs(scaleY))),
      )
      ;(node as Konva.Circle).radius(nextRadius)
      node.scaleX(1)
      node.scaleY(1)
      updateElement(el.id, {
        x: Math.round(node.x()),
        y: Math.round(node.y()),
        radius: nextRadius,
        width: nextRadius * 2,
        height: nextRadius * 2,
        rotation,
      })
      return
    }

    if (el.type === 'path') {
      const baseScaleX = el.width / el.viewBoxSize
      const baseScaleY = el.height / el.viewBoxSize
      const ratioX = Math.abs(scaleX) / Math.max(0.001, baseScaleX)
      const ratioY = Math.abs(scaleY) / Math.max(0.001, baseScaleY)
      const nextWidth = Math.max(20, Math.round(el.width * ratioX))
      const nextHeight = Math.max(20, Math.round(el.height * ratioY))
      node.scaleX(nextWidth / el.viewBoxSize)
      node.scaleY(nextHeight / el.viewBoxSize)
      updateElement(el.id, {
        x: Math.round(node.x()),
        y: Math.round(node.y()),
        width: nextWidth,
        height: nextHeight,
        rotation,
      })
      return
    }

    if (el.type === 'text') {
      const activeAnchor = transformerRef.current?.getActiveAnchor() ?? ''
      const isHorizontalOnly =
        activeAnchor === 'middle-left' || activeAnchor === 'middle-right'
      const nextWidth = Math.max(40, Math.round(node.width() * Math.abs(scaleX)))
      const nextFontSize = isHorizontalOnly
        ? el.fontSize
        : Math.max(10, Math.round(el.fontSize * Math.abs(scaleY)))

      const textNode = node as Konva.Text
      textNode.width(nextWidth)
      textNode.fontSize(nextFontSize)
      node.scaleX(1)
      node.scaleY(1)

      updateElement(el.id, {
        x: Math.round(node.x()),
        y: Math.round(node.y()),
        width: nextWidth,
        height: Math.max(24, Math.round(textNode.height())),
        fontSize: nextFontSize,
        rotation,
      })
      return
    }

    const nextWidth = Math.max(16, Math.round(node.width() * Math.abs(scaleX)))
    const nextHeight = Math.max(16, Math.round(node.height() * Math.abs(scaleY)))
    node.width(nextWidth)
    node.height(nextHeight)
    node.scaleX(1)
    node.scaleY(1)

    updateElement(el.id, {
      x: Math.round(node.x()),
      y: Math.round(node.y()),
      width: nextWidth,
      height: nextHeight,
      rotation,
    })
  }

  const startInlineTextEdit = (el: TextElement) => {
    if (el.locked) return
    selectElement(el.id)
    setInlineTextDraft(el.text)
    setEditingTextId(el.id)
  }

  const commitInlineTextEdit = () => {
    if (editingTextElement) {
      const trimmed = inlineTextDraft.trim()
      updateElement(editingTextElement.id, {
        text: trimmed.length > 0 ? inlineTextDraft : editingTextElement.text,
      })
    }
    setEditingTextId(null)
  }

  const cycleTextAlign = (current: TextAlign): TextAlign => {
    if (current === 'left') return 'center'
    if (current === 'center') return 'right'
    return 'left'
  }

  const enabledAnchors = useMemo(() => {
    if (!selectedElement || selectedElement.locked) return []
    if (selectedElement.type === 'circle') {
      return ['top-left', 'top-right', 'bottom-left', 'bottom-right']
    }
    if (selectedElement.type === 'text') {
      return [
        'top-left',
        'top-right',
        'bottom-left',
        'bottom-right',
        'middle-left',
        'middle-right',
      ]
    }
    return [
      'top-left',
      'top-center',
      'top-right',
      'middle-right',
      'bottom-right',
      'bottom-center',
      'bottom-left',
      'middle-left',
    ]
  }, [selectedElement])

  const gradAngleRad = ((canvasGradient?.angle ?? 135) * Math.PI) / 180
  const activePageIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === activePageId),
  )

  return (
    <main
      id="editor-canvas-viewport"
      className="flex-1 h-full flex flex-col relative overflow-hidden bg-[#EFF0F4]"
    >
      {/* ZONE DE SCÈNE CENTRALE */}
      <div className="flex-1 min-h-0 relative overflow-hidden">
        {/* PILULE FLOTTANTE SUPÉRIEURE : Contextuelle */}
        {!editingTextElement && (
          <div
            id="floating-quick-bar"
            className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-white/92 backdrop-blur-xl border border-black/[0.07] shadow-[0_8px_28px_rgba(0,0,0,0.08)] rounded-full px-2.5 py-1.5 select-none max-w-[95%]"
          >
            {!selectedElement ? (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('styles')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Palette className="w-3.5 h-3.5 text-[#0071E3]" />
                  <span>Thèmes</span>
                </button>

                <span className="w-px h-4 bg-black/[0.08] mx-0.5" />

                <label
                  title="Couleur de fond"
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[12px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span
                    className="w-4 h-4 rounded-full ring-1 ring-black/15 shrink-0"
                    style={{
                      background: canvasGradient?.enabled
                        ? `linear-gradient(${canvasGradient.angle}deg, ${canvasGradient.from}, ${canvasGradient.to})`
                        : canvasBackground,
                    }}
                  />
                  <span>Arrière-plan</span>
                  <input
                    type="color"
                    value={canvasBackground}
                    onChange={(e) =>
                      setCanvasBackground(e.target.value, 'canvas-bg-quick')
                    }
                    className="sr-only"
                  />
                </label>

                <span className="w-px h-4 bg-black/[0.08] mx-0.5" />

                <button
                  type="button"
                  onClick={addPage}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-[#86868B]" />
                  <span>Nouvelle page</span>
                </button>
              </>
            ) : (
              <>
                {/* Pastille couleur directe */}
                {selectedElement.type !== 'image' && (
                  <label
                    title="Couleur"
                    className="relative w-6 h-6 rounded-full ring-1 ring-black/15 overflow-hidden shrink-0 cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: selectedElement.fill }}
                  >
                    <input
                      type="color"
                      disabled={selectedElement.locked}
                      value={selectedElement.fill}
                      onChange={(e) =>
                        updateElement(
                          selectedElement.id,
                          { fill: e.target.value },
                          { coalesceKey: `fill:${selectedElement.id}` },
                        )
                      }
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                    />
                  </label>
                )}

                {/* Contrôles rapides Texte */}
                {selectedElement.type === 'text' && !selectedElement.locked && (
                  <>
                    <span className="w-px h-4 bg-black/[0.08] mx-1" />
                    <select
                      value={selectedElement.fontFamily}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          fontFamily: e.target.value,
                        })
                      }
                      className="text-[12px] font-medium text-[#1D1D1F] bg-transparent hover:bg-[#F5F5F7] rounded-full px-2 py-1 outline-none cursor-pointer max-w-[124px] truncate"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center bg-[#F5F5F7] rounded-full px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontSize: Math.max(10, selectedElement.fontSize - 4),
                          })
                        }
                        className="p-1 rounded-full text-[#1D1D1F] hover:bg-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 text-[11.5px] font-semibold tabular-nums text-[#1D1D1F]">
                        {selectedElement.fontSize}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            fontSize: Math.min(280, selectedElement.fontSize + 4),
                          })
                        }
                        className="p-1 rounded-full text-[#1D1D1F] hover:bg-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      title="Gras"
                      onClick={() =>
                        updateElement(selectedElement.id, {
                          fontWeight:
                            selectedElement.fontWeight === 'bold'
                              ? 'normal'
                              : 'bold',
                        })
                      }
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        selectedElement.fontWeight === 'bold'
                          ? 'bg-[#1D1D1F] text-white'
                          : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Italique"
                      onClick={() =>
                        updateElement(selectedElement.id, {
                          fontStyle:
                            selectedElement.fontStyle === 'italic'
                              ? 'normal'
                              : 'italic',
                        })
                      }
                      className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                        selectedElement.fontStyle === 'italic'
                          ? 'bg-[#1D1D1F] text-white'
                          : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Changer l'alignement"
                      onClick={() =>
                        updateElement(selectedElement.id, {
                          align: cycleTextAlign(selectedElement.align),
                        })
                      }
                      className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      {selectedElement.align === 'left' && (
                        <AlignLeft className="w-3.5 h-3.5" />
                      )}
                      {selectedElement.align === 'center' && (
                        <AlignCenter className="w-3.5 h-3.5" />
                      )}
                      {selectedElement.align === 'right' && (
                        <AlignRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </>
                )}

                {/* Contrôle rapide Arrondi des coins (Rectangle, Polygone ou Image) */}
                {(selectedElement.type === 'rect' ||
                  selectedElement.type === 'polygon' ||
                  selectedElement.type === 'image') &&
                  !selectedElement.locked &&
                  (() => {
                    const maxR =
                      selectedElement.type === 'polygon'
                        ? getMaxPolygonCornerRadius(
                            selectedElement.polygonKind,
                            selectedElement.width,
                            selectedElement.height,
                          )
                        : Math.round(
                            Math.min(
                              selectedElement.width,
                              selectedElement.height,
                            ) / 2,
                          )
                    return (
                      <>
                        <span className="w-px h-4 bg-black/[0.08] mx-1" />
                        <div className="flex items-center gap-1.5 px-1.5 text-[11.5px]">
                          <span className="text-[#86868B] font-medium whitespace-nowrap">
                            Arrondi
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={maxR}
                            value={Math.min(
                              selectedElement.cornerRadius ?? 0,
                              maxR,
                            )}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { cornerRadius: Number(e.target.value) },
                                { coalesceKey: `qradius:${selectedElement.id}` },
                              )
                            }
                            className="w-20 studio-range"
                          />
                          <span className="text-[11px] font-semibold tabular-nums text-[#1D1D1F] w-7 text-right">
                            {selectedElement.cornerRadius ?? 0}
                          </span>
                        </div>
                      </>
                    )
                  })()}

                {/* Contrôle rapide Courbure & Flèche pour Lignes */}
                {selectedElement.type === 'line' && !selectedElement.locked && (
                  <>
                    <span className="w-px h-4 bg-black/[0.08] mx-1" />
                    <div className="flex items-center gap-1.5 px-1.5 text-[11.5px]">
                      <span className="text-[#86868B] font-medium whitespace-nowrap">
                        Courbure
                      </span>
                      <input
                        type="range"
                        min={-260}
                        max={260}
                        value={selectedElement.curve}
                        onChange={(e) => {
                          const nextC = Number(e.target.value)
                          updateElement(
                            selectedElement.id,
                            {
                              curve: nextC,
                              height: Math.max(
                                selectedElement.height,
                                Math.abs(nextC) + 90,
                              ),
                            },
                            { coalesceKey: `qcurve:${selectedElement.id}` },
                          )
                        }}
                        className="w-20 studio-range"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateElement(selectedElement.id, {
                            arrowEnd: !selectedElement.arrowEnd,
                          })
                        }
                        title="Activer / désactiver la pointe de flèche"
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer transition-colors ${
                          selectedElement.arrowEnd
                            ? 'bg-[#0071E3] text-white'
                            : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EBEBF0]'
                        }`}
                      >
                        Flèche →
                      </button>
                    </div>
                  </>
                )}

                <span className="w-px h-4 bg-black/[0.08] mx-1" />

                {!selectedElement.locked && (
                  <>
                    <button
                      type="button"
                      title="Centrer sur la page"
                      onClick={() => centerElement(selectedElement.id)}
                      className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Avancer d'un plan"
                      onClick={() => moveLayerUp(selectedElement.id)}
                      className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Reculer d'un plan"
                      onClick={() => moveLayerDown(selectedElement.id)}
                      className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Dupliquer (Ctrl+D)"
                      onClick={() => duplicateElement(selectedElement.id)}
                      className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  title={
                    selectedElement.locked
                      ? 'Déverrouiller le calque'
                      : 'Verrouiller le calque'
                  }
                  onClick={() => toggleLockElement(selectedElement.id)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    selectedElement.locked
                      ? 'bg-[#F59E0B]/15 text-[#D97706]'
                      : 'text-[#1D1D1F] hover:bg-[#F5F5F7]'
                  }`}
                >
                  {selectedElement.locked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                </button>

                {!selectedElement.locked && (
                  <button
                    type="button"
                    title="Supprimer (Suppr)"
                    onClick={() => deleteElement(selectedElement.id)}
                    className="p-1.5 rounded-full text-[#FF3B30] hover:bg-[#FF3B30]/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* SCÈNE KONVA DÉFILABLE */}
        <div
          ref={containerRef}
          className="w-full h-full overflow-auto studio-scroll"
        >
          <div
            className="relative"
            style={{ width: `${stageWidth}px`, height: `${stageHeight}px` }}
          >
            <Stage
              width={stageWidth}
              height={stageHeight}
              onMouseDown={handleStageMouseDown}
              onTouchStart={handleStageMouseDown}
            >
              <Layer>
                {/* Ombre portée douce sous la page */}
                <KonvaRect
                  name="artboard-background"
                  x={offsetX}
                  y={offsetY}
                  width={canvasWidth * zoom}
                  height={canvasHeight * zoom}
                  fill="#FFFFFF"
                  shadowColor="rgba(0, 0, 0, 0.09)"
                  shadowBlur={38}
                  shadowOffsetY={10}
                />

                {/* Groupe exportable aux dimensions natives */}
                <Group
                  ref={artboardExportGroupRef}
                  x={offsetX}
                  y={offsetY}
                  scaleX={zoom}
                  scaleY={zoom}
                >
                  <KonvaRect
                    ref={artboardBgRectRef}
                    name="artboard-background"
                    x={0}
                    y={0}
                    width={canvasWidth}
                    height={canvasHeight}
                    fill={
                      canvasGradient?.enabled ? undefined : canvasBackground
                    }
                    fillLinearGradientStartPoint={
                      canvasGradient?.enabled ? { x: 0, y: 0 } : undefined
                    }
                    fillLinearGradientEndPoint={
                      canvasGradient?.enabled
                        ? {
                            x: Math.cos(gradAngleRad) * canvasWidth,
                            y: Math.sin(gradAngleRad) * canvasHeight,
                          }
                        : undefined
                    }
                    fillLinearGradientColorStops={
                      canvasGradient?.enabled
                        ? [0, canvasGradient.from, 1, canvasGradient.to]
                        : undefined
                    }
                  />

                  <Group
                    clipX={0}
                    clipY={0}
                    clipWidth={canvasWidth}
                    clipHeight={canvasHeight}
                  >
                    {elements.map((el) => {
                      const registerNode = (node: Konva.Node | null) => {
                        if (node) {
                          nodeRefs.current[el.id] = node
                        } else {
                          delete nodeRefs.current[el.id]
                        }
                      }

                      if (el.type === 'rect') {
                        return (
                          <KonvaRect
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            width={el.width}
                            height={el.height}
                            cornerRadius={el.cornerRadius}
                            fill={el.fill}
                            stroke={
                              el.strokeWidth
                                ? el.stroke ?? '#1D1D1F'
                                : undefined
                            }
                            strokeWidth={el.strokeWidth ?? 0}
                            shadowEnabled={Boolean(el.shadowEnabled)}
                            shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                            shadowBlur={el.shadowBlur ?? 24}
                            shadowOffsetY={el.shadowOffsetY ?? 8}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          />
                        )
                      }

                      if (el.type === 'circle') {
                        return (
                          <KonvaCircle
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            radius={el.radius}
                            fill={el.fill}
                            stroke={
                              el.strokeWidth
                                ? el.stroke ?? '#1D1D1F'
                                : undefined
                            }
                            strokeWidth={el.strokeWidth ?? 0}
                            shadowEnabled={Boolean(el.shadowEnabled)}
                            shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                            shadowBlur={el.shadowBlur ?? 24}
                            shadowOffsetY={el.shadowOffsetY ?? 8}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          />
                        )
                      }

                      if (el.type === 'path') {
                        return (
                          <KonvaPath
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            data={el.data}
                            scaleX={el.width / el.viewBoxSize}
                            scaleY={el.height / el.viewBoxSize}
                            fill={el.fill}
                            stroke={
                              el.strokeWidth
                                ? el.stroke ?? '#1D1D1F'
                                : undefined
                            }
                            strokeWidth={el.strokeWidth ?? 0}
                            shadowEnabled={Boolean(el.shadowEnabled)}
                            shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                            shadowBlur={el.shadowBlur ?? 24}
                            shadowOffsetY={el.shadowOffsetY ?? 8}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          />
                        )
                      }

                      if (el.type === 'text') {
                        const fontStyleCombined =
                          el.fontWeight === 'bold' && el.fontStyle === 'italic'
                            ? 'italic bold'
                            : el.fontWeight === 'bold'
                              ? 'bold'
                              : el.fontStyle === 'italic'
                                ? 'italic'
                                : 'normal'

                        return (
                          <KonvaText
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            width={el.width}
                            text={el.text}
                            fontSize={el.fontSize}
                            fontFamily={el.fontFamily}
                            fontStyle={fontStyleCombined}
                            align={el.align}
                            lineHeight={el.lineHeight}
                            fill={el.fill}
                            shadowEnabled={Boolean(el.shadowEnabled)}
                            shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.25)'}
                            shadowBlur={el.shadowBlur ?? 20}
                            shadowOffsetY={el.shadowOffsetY ?? 6}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            visible={editingTextId !== el.id}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDblClick={() => startInlineTextEdit(el)}
                            onDblTap={() => startInlineTextEdit(el)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          />
                        )
                      }

                      if (el.type === 'polygon') {
                        const polyPath = buildRoundedPolygonPath(
                          el.polygonKind,
                          el.width,
                          el.height,
                          el.cornerRadius,
                        )
                        return (
                          <Group
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            width={el.width}
                            height={el.height}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          >
                            <KonvaRect
                              width={el.width}
                              height={el.height}
                              fill="#000000"
                              opacity={0.001}
                            />
                            <KonvaPath
                              data={polyPath}
                              fill={el.fill}
                              stroke={
                                el.strokeWidth
                                  ? el.stroke ?? '#1D1D1F'
                                  : undefined
                              }
                              strokeWidth={el.strokeWidth ?? 0}
                              shadowEnabled={Boolean(el.shadowEnabled)}
                              shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                              shadowBlur={el.shadowBlur ?? 24}
                              shadowOffsetY={el.shadowOffsetY ?? 8}
                            />
                          </Group>
                        )
                      }

                      if (el.type === 'line') {
                        const geo = computeLineGeometry(el)
                        return (
                          <Group
                            key={el.id}
                            ref={registerNode}
                            id={el.id}
                            x={el.x}
                            y={el.y}
                            width={el.width}
                            height={el.height}
                            rotation={el.rotation}
                            opacity={el.opacity}
                            draggable={!el.locked}
                            onClick={() => selectElement(el.id)}
                            onTap={() => selectElement(el.id)}
                            onDragStart={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          >
                            <KonvaRect
                              width={el.width}
                              height={el.height}
                              fill="#000000"
                              opacity={0.001}
                            />
                            <KonvaPath
                              data={geo.shaftPath}
                              stroke={el.fill}
                              strokeWidth={el.lineThickness}
                              lineCap="round"
                              lineJoin="round"
                              dash={geo.dashArray}
                              hitStrokeWidth={28}
                              shadowEnabled={Boolean(el.shadowEnabled)}
                              shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                              shadowBlur={el.shadowBlur ?? 20}
                              shadowOffsetY={el.shadowOffsetY ?? 6}
                            />
                            {geo.arrowHeadsPath && (
                              <KonvaPath
                                data={geo.arrowHeadsPath}
                                stroke={el.fill}
                                strokeWidth={el.lineThickness}
                                lineCap="round"
                                lineJoin="round"
                                hitStrokeWidth={28}
                              />
                            )}
                          </Group>
                        )
                      }

                      if (el.type === 'image') {
                        return (
                          <CanvasImageNode
                            key={el.id}
                            element={el}
                            registerNode={registerNode}
                            onSelect={() => selectElement(el.id)}
                            onDragMove={(e) => handleDragMove(el, e)}
                            onDragEnd={(e) => handleDragEnd(el, e)}
                            onTransformEnd={(e) => handleTransformEnd(el, e)}
                          />
                        )
                      }

                      return null
                    })}
                  </Group>
                </Group>

                {/* Guides magnétiques d'alignement (hors export) */}
                {snapGuides.vertical && (
                  <KonvaLine
                    points={[
                      offsetX + (canvasWidth * zoom) / 2,
                      offsetY,
                      offsetX + (canvasWidth * zoom) / 2,
                      offsetY + canvasHeight * zoom,
                    ]}
                    stroke="#0071E3"
                    strokeWidth={1}
                    dash={[4, 4]}
                    listening={false}
                  />
                )}
                {snapGuides.horizontal && (
                  <KonvaLine
                    points={[
                      offsetX,
                      offsetY + (canvasHeight * zoom) / 2,
                      offsetX + canvasWidth * zoom,
                      offsetY + (canvasHeight * zoom) / 2,
                    ]}
                    stroke="#0071E3"
                    strokeWidth={1}
                    dash={[4, 4]}
                    listening={false}
                  />
                )}

                {/* Transformer avec poignées circulaires */}
                <Transformer
                  ref={transformerRef}
                  enabledAnchors={enabledAnchors}
                  keepRatio={selectedElement?.type === 'circle'}
                  rotateAnchorOffset={24}
                  borderStroke="#0071E3"
                  borderStrokeWidth={1.5}
                  anchorStroke="#0071E3"
                  anchorFill="#FFFFFF"
                  anchorSize={9}
                  anchorCornerRadius={5}
                  boundBoxFunc={(oldBox, newBox) => {
                    if (
                      Math.abs(newBox.width) < 16 ||
                      Math.abs(newBox.height) < 16
                    ) {
                      return oldBox
                    }
                    return newBox
                  }}
                />

                {/* Poignée centrale interactive de courbure pour les lignes & flèches */}
                {selectedElement?.type === 'line' &&
                  !selectedElement.locked &&
                  (() => {
                    const geo = computeLineGeometry(selectedElement)
                    const rad = (selectedElement.rotation * Math.PI) / 180
                    const cos = Math.cos(rad)
                    const sin = Math.sin(rad)
                    const artX =
                      selectedElement.x +
                      geo.midPoint.x * cos -
                      geo.midPoint.y * sin
                    const artY =
                      selectedElement.y +
                      geo.midPoint.x * sin +
                      geo.midPoint.y * cos
                    const screenX = offsetX + artX * zoom
                    const screenY = offsetY + artY * zoom

                    return (
                      <KonvaCircle
                        x={screenX}
                        y={screenY}
                        radius={7.5}
                        fill="#FF9500"
                        stroke="#FFFFFF"
                        strokeWidth={2.5}
                        shadowEnabled
                        shadowColor="rgba(0,0,0,0.25)"
                        shadowBlur={6}
                        draggable
                        onMouseEnter={(e) => {
                          const stage = e.target.getStage()
                          if (stage) stage.container().style.cursor = 'ns-resize'
                        }}
                        onMouseLeave={(e) => {
                          const stage = e.target.getStage()
                          if (stage) stage.container().style.cursor = 'default'
                        }}
                        onDragMove={(e) => {
                          const dragArtX = (e.target.x() - offsetX) / zoom
                          const dragArtY = (e.target.y() - offsetY) / zoom
                          const dx = dragArtX - selectedElement.x
                          const dy = dragArtY - selectedElement.y
                          const unrotY = -dx * sin + dy * cos
                          const nextCurve = Math.max(
                            -260,
                            Math.min(
                              260,
                              Math.round(
                                (selectedElement.height / 2 - unrotY) * 2,
                              ),
                            ),
                          )
                          const nextMidY =
                            selectedElement.height / 2 - nextCurve / 2
                          const lockedArtX =
                            selectedElement.x +
                            (selectedElement.width / 2) * cos -
                            nextMidY * sin
                          const lockedArtY =
                            selectedElement.y +
                            (selectedElement.width / 2) * sin +
                            nextMidY * cos
                          e.target.position({
                            x: offsetX + lockedArtX * zoom,
                            y: offsetY + lockedArtY * zoom,
                          })
                          updateElement(
                            selectedElement.id,
                            {
                              curve: nextCurve,
                              height: Math.max(
                                selectedElement.height,
                                Math.abs(nextCurve) + 90,
                              ),
                            },
                            { coalesceKey: `curve-drag:${selectedElement.id}` },
                          )
                        }}
                      />
                    )
                  })()}
              </Layer>
            </Stage>

            {/* Étiquette discrète de format & dimensions juste au-dessus du plan de travail */}
            <div
              style={{
                position: 'absolute',
                left: `${offsetX}px`,
                top: `${Math.max(6, offsetY - 22)}px`,
              }}
              className="text-[11px] font-medium text-[#86868B] pointer-events-none select-none flex items-center gap-1.5"
            >
              <span>
                {FORMAT_PRESETS.find(
                  (f) => f.width === canvasWidth && f.height === canvasHeight,
                )?.label ?? 'Format sur mesure'}
              </span>
              <span>·</span>
              <span className="tabular-nums">
                {canvasWidth} × {canvasHeight} px
              </span>
            </div>

            {/* Éditeur de texte inline au double-clic */}
            {editingTextElement && (
              <textarea
                id="inline-canvas-text-editor"
                autoFocus
                value={inlineTextDraft}
                onChange={(e) => setInlineTextDraft(e.target.value)}
                onBlur={commitInlineTextEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault()
                    setEditingTextId(null)
                  } else if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    commitInlineTextEdit()
                  }
                }}
                style={{
                  position: 'absolute',
                  left: `${offsetX + editingTextElement.x * zoom}px`,
                  top: `${offsetY + editingTextElement.y * zoom}px`,
                  width: `${Math.max(80, editingTextElement.width * zoom)}px`,
                  minHeight: `${Math.max(48, editingTextElement.height * zoom + 20)}px`,
                  fontSize: `${editingTextElement.fontSize * zoom}px`,
                  fontFamily: editingTextElement.fontFamily,
                  fontWeight: editingTextElement.fontWeight,
                  fontStyle: editingTextElement.fontStyle,
                  lineHeight: editingTextElement.lineHeight,
                  textAlign: editingTextElement.align,
                  color: editingTextElement.fill,
                  transform: `rotate(${editingTextElement.rotation}deg)`,
                  transformOrigin: 'top left',
                }}
                className="bg-white/95 backdrop-blur-md outline-2 outline-[#0071E3] rounded-lg p-0 m-0 resize-none overflow-hidden z-30 shadow-lg"
              />
            )}
          </div>
        </div>
      </div>

      {/* BARRE INFÉRIEURE : VIGNETTES DE PAGES / SCÈNES PROPORTIONNELLES + ZOOM */}
      <footer
        id="pages-filmstrip-bar"
        className="h-[62px] bg-white/90 backdrop-blur-xl border-t border-black/[0.06] px-4 flex items-center justify-between gap-4 shrink-0 z-20 select-none"
      >
        {/* Vignettes des pages */}
        <div className="flex items-center gap-2 overflow-x-auto studio-scroll py-1 min-w-0">
          {pages.map((page, index) => {
            const isActive = page.id === activePageId
            return (
              <div
                key={page.id}
                onClick={() => selectPage(page.id)}
                className={`group relative flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#0071E3]/8 border-[#0071E3] text-[#0071E3]'
                    : 'bg-[#F5F5F7] border-transparent hover:border-black/15 text-[#1D1D1F]'
                }`}
              >
                <ArtboardPreview
                  width={canvasWidth}
                  height={canvasHeight}
                  background={page.canvasBackground}
                  gradient={page.canvasGradient}
                  elements={page.elements}
                  maxWidth={42}
                  maxHeight={26}
                  className="rounded-[4px] ring-1 ring-black/12"
                />
                <span className="text-[11.5px] font-semibold tabular-nums whitespace-nowrap">
                  Page {index + 1}
                </span>

                {/* Actions rapides sur la page active */}
                {isActive && (
                  <div
                    className="flex items-center gap-0.5 ml-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {pages.length > 1 && index > 0 && (
                      <button
                        type="button"
                        title="Déplacer à gauche"
                        onClick={() => movePage(page.id, 'left')}
                        className="p-0.5 rounded hover:bg-black/[0.06] text-[#1D1D1F] cursor-pointer"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                    )}
                    {pages.length > 1 && index < pages.length - 1 && (
                      <button
                        type="button"
                        title="Déplacer à droite"
                        onClick={() => movePage(page.id, 'right')}
                        className="p-0.5 rounded hover:bg-black/[0.06] text-[#1D1D1F] cursor-pointer"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      title="Dupliquer cette page"
                      onClick={() => duplicatePage(page.id)}
                      className="p-1 rounded hover:bg-black/[0.06] text-[#1D1D1F] cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    {pages.length > 1 && (
                      <button
                        type="button"
                        title="Supprimer cette page"
                        onClick={() => deletePage(page.id)}
                        className="p-1 rounded hover:bg-[#FF3B30]/12 text-[#FF3B30] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          <button
            id="add-page-btn"
            type="button"
            onClick={addPage}
            title="Ajouter une page / slide"
            className="h-9 px-3 rounded-xl border border-dashed border-black/20 hover:border-[#0071E3] hover:text-[#0071E3] bg-white/70 text-[12px] font-medium text-[#1D1D1F] flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter</span>
          </button>
        </div>

        {/* Contrôles de zoom & Compteur de pages à droite */}
        <div
          id="floating-zoom-pill"
          className="flex items-center gap-2 shrink-0"
        >
          <span className="hidden xl:inline text-[11.5px] font-medium text-[#86868B] tabular-nums">
            Page {activePageIndex + 1} / {pages.length}
          </span>

          <div className="flex items-center gap-0.5 bg-[#F5F5F7] rounded-full p-0.5">
            <button
              id="zoom-out-btn"
              type="button"
              onClick={zoomOut}
              title="Zoom arrière"
              aria-label="Zoom arrière"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#1D1D1F] hover:bg-white transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              id="zoom-reset-btn"
              type="button"
              onClick={requestFitZoom}
              title="Ajuster à l'écran"
              className="px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-[#1D1D1F] hover:bg-white rounded-full transition-colors cursor-pointer min-w-[48px] text-center"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              id="zoom-in-btn"
              type="button"
              onClick={zoomIn}
              title="Zoom avant"
              aria-label="Zoom avant"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#1D1D1F] hover:bg-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              id="zoom-fit-icon-btn"
              type="button"
              onClick={requestFitZoom}
              title="Ajuster le plan de travail"
              aria-label="Ajuster le plan de travail"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:bg-white hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </main>
  )
}
