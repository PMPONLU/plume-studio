import type Konva from 'konva'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Crosshair,
  Italic,
  Maximize2,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Circle as KonvaCircle,
  Group,
  Layer,
  Line as KonvaLine,
  Rect as KonvaRect,
  Stage,
  Text as KonvaText,
  Transformer,
} from 'react-konva'
import { FONT_OPTIONS } from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { CanvasElement, TextAlign, TextElement } from '../../types/editor'
import { CanvasImageNode } from './CanvasImageNode'

export function EditorCanvas() {
  const elements = useEditorStore((s) => s.elements)
  const selectedId = useEditorStore((s) => s.selectedId)
  const editingTextId = useEditorStore((s) => s.editingTextId)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const canvasBackground = useEditorStore((s) => s.canvasBackground)
  const projectTitle = useEditorStore((s) => s.projectTitle)
  const zoom = useEditorStore((s) => s.zoom)
  const fitTrigger = useEditorStore((s) => s.fitTrigger)

  const selectElement = useEditorStore((s) => s.selectElement)
  const setEditingTextId = useEditorStore((s) => s.setEditingTextId)
  const updateElement = useEditorStore((s) => s.updateElement)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const centerElement = useEditorStore((s) => s.centerElement)
  const deleteElement = useEditorStore((s) => s.deleteElement)
  const moveLayerUp = useEditorStore((s) => s.moveLayerUp)
  const moveLayerDown = useEditorStore((s) => s.moveLayerDown)
  const setZoom = useEditorStore((s) => s.setZoom)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const requestFitZoom = useEditorStore((s) => s.requestFitZoom)
  const registerExportHandler = useEditorStore((s) => s.registerExportHandler)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const artboardExportGroupRef = useRef<Konva.Group | null>(null)
  const transformerRef = useRef<Konva.Transformer | null>(null)
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({})
  const lastAppliedFitRef = useRef<number>(0)

  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [inlineTextDraft, setInlineTextDraft] = useState('')
  const [snapGuides, setSnapGuides] = useState<{ vertical: boolean; horizontal: boolean }>({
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

  // Ajuster automatiquement le zoom à l'ouverture et au changement de format
  useEffect(() => {
    if (viewport.width <= 0 || viewport.height <= 0) return
    if (lastAppliedFitRef.current === fitTrigger) return

    lastAppliedFitRef.current = fitTrigger
    const fit = Math.min(
      (viewport.width - 128) / canvasWidth,
      (viewport.height - 128) / canvasHeight,
    )
    const clampedFit = Math.min(
      0.92,
      Math.max(0.18, Math.floor(fit * 100) / 100),
    )
    setZoom(clampedFit)
  }, [viewport.width, viewport.height, canvasWidth, canvasHeight, fitTrigger, setZoom])

  const padding = 48
  const effectiveVpW = viewport.width || 900
  const effectiveVpH = viewport.height || 700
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

  useEffect(() => {
    const tr = transformerRef.current
    if (!tr) return

    if (selectedId && selectedId !== editingTextId) {
      const targetNode = nodeRefs.current[selectedId]
      if (targetNode) {
        tr.nodes([targetNode])
        tr.getLayer()?.batchDraw()
        return
      }
    }
    tr.nodes([])
    tr.getLayer()?.batchDraw()
  }, [selectedId, editingTextId, elements, zoom, canvasWidth, canvasHeight])

  // Export PNG haute qualité (pixelRatio: 2)
  const exportArtboardPng = useCallback(() => {
    const group = artboardExportGroupRef.current
    if (!group) return

    const prevX = group.x()
    const prevY = group.y()
    const prevScaleX = group.scaleX()
    const prevScaleY = group.scaleY()

    group.position({ x: 0, y: 0 })
    group.scale({ x: 1, y: 1 })

    const dataUrl = group.toDataURL({
      x: 0,
      y: 0,
      width: canvasWidth,
      height: canvasHeight,
      pixelRatio: 2,
      mimeType: 'image/png',
    })

    group.position({ x: prevX, y: prevY })
    group.scale({ x: prevScaleX, y: prevScaleY })
    group.getLayer()?.batchDraw()

    const safeFileName =
      (projectTitle || 'design-plume')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/gi, '-')
        .replace(/^-+|-+$/g, '') || 'design-plume'

    const link = document.createElement('a')
    link.download = `${safeFileName}-${canvasWidth}x${canvasHeight}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [projectTitle, canvasWidth, canvasHeight])

  useEffect(() => {
    registerExportHandler(exportArtboardPng)
    return () => registerExportHandler(null)
  }, [exportArtboardPng, registerExportHandler])

  const handleStageMouseDown = (
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    const clickedOnStage = e.target === e.target.getStage()
    const clickedOnArtboardBg = e.target.name() === 'artboard-background'
    if (clickedOnStage || clickedOnArtboardBg) {
      selectElement(null)
    }
  }

  // Magnétisme intelligent au centre du plan de travail (style Keynote / Canva)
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
    if (!selectedElement) return []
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

  return (
    <main
      id="editor-canvas-viewport"
      className="flex-1 h-full relative overflow-hidden bg-[#EFF0F4]"
    >
      {/* BARRE FLOTTANTE CONTEXTUELLE (fusion Canva + Adobe Express + Apple Glass) */}
      {selectedElement && !editingTextElement && (
        <div
          id="floating-quick-bar"
          className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-white/90 backdrop-blur-xl border border-black/[0.07] shadow-[0_8px_28px_rgba(0,0,0,0.08)] rounded-full px-2.5 py-1.5 select-none max-w-[94%]"
        >
          {/* Pastille couleur directe */}
          {selectedElement.type !== 'image' && (
            <label
              title="Couleur"
              className="relative w-6 h-6 rounded-full ring-1 ring-black/15 overflow-hidden shrink-0 cursor-pointer hover:scale-105 transition-transform"
              style={{ backgroundColor: selectedElement.fill }}
            >
              <input
                type="color"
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
          {selectedElement.type === 'text' && (
            <>
              <span className="w-px h-4 bg-black/[0.08] mx-1" />
              <select
                value={selectedElement.fontFamily}
                onChange={(e) =>
                  updateElement(selectedElement.id, {
                    fontFamily: e.target.value,
                  })
                }
                className="text-[12px] font-medium text-[#1D1D1F] bg-transparent hover:bg-[#F5F5F7] rounded-full px-2 py-1 outline-none cursor-pointer max-w-[128px] truncate"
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
                      selectedElement.fontWeight === 'bold' ? 'normal' : 'bold',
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

          {/* Contrôles rapides d'agencement universels */}
          <span className="w-px h-4 bg-black/[0.08] mx-1" />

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
            title="Dupliquer"
            onClick={() => duplicateElement(selectedElement.id)}
            className="p-1.5 rounded-full text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            title="Supprimer (Suppr)"
            onClick={() => deleteElement(selectedElement.id)}
            className="p-1.5 rounded-full text-[#FF3B30] hover:bg-[#FF3B30]/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ZONE DÉFILABLE DU CANEVAS */}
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
              {/* Élévation douce style Apple sous le plan de travail */}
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
                  name="artboard-background"
                  x={0}
                  y={0}
                  width={canvasWidth}
                  height={canvasHeight}
                  fill={canvasBackground}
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
                          stroke={el.stroke}
                          strokeWidth={el.strokeWidth}
                          rotation={el.rotation}
                          opacity={el.opacity}
                          draggable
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
                          stroke={el.stroke}
                          strokeWidth={el.strokeWidth}
                          rotation={el.rotation}
                          opacity={el.opacity}
                          draggable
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
                          rotation={el.rotation}
                          opacity={el.opacity}
                          visible={editingTextId !== el.id}
                          draggable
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

                    if (el.type === 'image') {
                      return (
                        <CanvasImageNode
                          key={el.id}
                          element={el}
                          registerNode={registerNode}
                          onSelect={() => selectElement(el.id)}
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

              {/* Transformer avec poignées circulaires Apple Blue */}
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
            </Layer>
          </Stage>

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

      {/* PILULE DE ZOOM FLOTTANTE EN BAS À DROITE (style Apple Freeform / Adobe Express) */}
      <div
        id="floating-zoom-pill"
        className="absolute bottom-4 right-4 z-20 flex items-center gap-0.5 bg-white/90 backdrop-blur-xl border border-black/[0.07] shadow-[0_4px_20px_rgba(0,0,0,0.06)] rounded-full p-1 select-none"
      >
        <button
          id="zoom-out-btn"
          type="button"
          onClick={zoomOut}
          title="Zoom arrière"
          aria-label="Zoom arrière"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          id="zoom-reset-btn"
          type="button"
          onClick={requestFitZoom}
          title="Ajuster à l'écran"
          className="px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-[#1D1D1F] hover:bg-[#F5F5F7] rounded-full transition-colors cursor-pointer min-w-[50px] text-center"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          id="zoom-in-btn"
          type="button"
          onClick={zoomIn}
          title="Zoom avant"
          aria-label="Zoom avant"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <span className="w-px h-3.5 bg-black/[0.08] mx-0.5" />
        <button
          id="zoom-fit-icon-btn"
          type="button"
          onClick={requestFitZoom}
          title="Centrer le document"
          aria-label="Centrer le document"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </main>
  )
}
