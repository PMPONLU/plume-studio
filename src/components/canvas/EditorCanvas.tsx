import type Konva from 'konva'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Circle as KonvaCircle,
  Group,
  Layer,
  Rect as KonvaRect,
  Stage,
  Text as KonvaText,
  Transformer,
} from 'react-konva'
import { useEditorStore } from '../../store/useEditorStore'
import type { CanvasElement, TextElement } from '../../types/editor'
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
  const setZoom = useEditorStore((s) => s.setZoom)
  const registerExportHandler = useEditorStore((s) => s.registerExportHandler)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const artboardExportGroupRef = useRef<Konva.Group | null>(null)
  const transformerRef = useRef<Konva.Transformer | null>(null)
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({})
  const lastAppliedFitRef = useRef<number>(0)

  const [viewport, setViewport] = useState({ width: 0, height: 0 })
  const [inlineTextDraft, setInlineTextDraft] = useState('')

  // Observer la taille réelle de la zone centrale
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

  // Recalculer automatiquement le zoom optimal à l'ouverture et lors d'un changement de format / modèle
  useEffect(() => {
    if (viewport.width <= 0 || viewport.height <= 0) return
    if (lastAppliedFitRef.current === fitTrigger) return

    lastAppliedFitRef.current = fitTrigger
    const fit = Math.min(
      (viewport.width - 96) / canvasWidth,
      (viewport.height - 96) / canvasHeight,
    )
    const clampedFit = Math.min(
      0.95,
      Math.max(0.18, Math.floor(fit * 100) / 100),
    )
    setZoom(clampedFit)
  }, [viewport.width, viewport.height, canvasWidth, canvasHeight, fitTrigger, setZoom])

  // Dimensions de la scène Konva et position centrée du plan de travail
  const padding = 40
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

  // Synchroniser le Konva.Transformer avec l'élément sélectionné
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

  // Export PNG haute qualité (canvasWidth × canvasHeight @ pixelRatio: 2)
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

  const handleDragEnd = (
    el: CanvasElement,
    e: Konva.KonvaEventObject<DragEvent>,
  ) => {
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

    // Rectangle ou Image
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
      ref={containerRef}
      id="editor-canvas-viewport"
      className="flex-1 h-full overflow-auto studio-scroll relative bg-[#E7EBF0]"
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
            {/* Ombre portée externe du plan de travail (exclue de l'export PNG) */}
            <KonvaRect
              name="artboard-background"
              x={offsetX}
              y={offsetY}
              width={canvasWidth * zoom}
              height={canvasHeight * zoom}
              fill="#FFFFFF"
              shadowColor="rgba(15, 23, 42, 0.16)"
              shadowBlur={28}
              shadowOffsetY={8}
            />

            {/* Groupe exportable aux dimensions exactes du format */}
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

              {/* Découpe stricte aux limites du plan de travail */}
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

            {/* Transformer de sélection hors du groupe d'export */}
            <Transformer
              ref={transformerRef}
              enabledAnchors={enabledAnchors}
              keepRatio={selectedElement?.type === 'circle'}
              rotateAnchorOffset={26}
              borderStroke="#2563EB"
              borderStrokeWidth={1.5}
              anchorStroke="#2563EB"
              anchorFill="#FFFFFF"
              anchorSize={9}
              anchorCornerRadius={2}
              boundBoxFunc={(oldBox, newBox) => {
                if (Math.abs(newBox.width) < 16 || Math.abs(newBox.height) < 16) {
                  return oldBox
                }
                return newBox
              }}
            />
          </Layer>
        </Stage>

        {/* Éditeur de texte inline lors du double-clic sur le canevas */}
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
            className="bg-white/90 backdrop-blur-xs outline-2 outline-blue-600 rounded-sm p-0 m-0 resize-none overflow-hidden z-30 shadow-md"
          />
        )}
      </div>
    </main>
  )
}
