import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  Circle as KonvaCircle,
  Group,
  Layer,
  Path as KonvaPath,
  Rect as KonvaRect,
  Stage,
  Text as KonvaText,
} from 'react-konva'
import { useEditorStore } from '../../store/useEditorStore'
import {
  buildRoundedPolygonPath,
  computeLineGeometry,
} from '../../utils/shapeGeometry'
import { CanvasImageNode } from './CanvasImageNode'

export function PresentationModal() {
  const pages = useEditorStore((s) => s.pages)
  const activePageId = useEditorStore((s) => s.activePageId)
  const selectPage = useEditorStore((s) => s.selectPage)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const setAppView = useEditorStore((s) => s.setAppView)

  const [winSize, setWinSize] = useState({
    w: window.innerWidth,
    h: window.innerHeight,
  })

  const activeIndex = Math.max(
    0,
    pages.findIndex((p) => p.id === activePageId),
  )
  const currentPage = pages[activeIndex] ?? pages[0]

  useEffect(() => {
    const onResize = () =>
      setWinSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAppView('editor')
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        if (activeIndex < pages.length - 1) {
          selectPage(pages[activeIndex + 1].id)
        }
      } else if (e.key === 'ArrowLeft') {
        if (activeIndex > 0) {
          selectPage(pages[activeIndex - 1].id)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIndex, pages, selectPage, setAppView])

  const scale = Math.min(
    (winSize.w - 96) / canvasWidth,
    (winSize.h - 110) / canvasHeight,
  )
  const stageW = Math.max(100, Math.round(canvasWidth * scale))
  const stageH = Math.max(100, Math.round(canvasHeight * scale))

  const gradAngleRad =
    ((currentPage.canvasGradient?.angle ?? 135) * Math.PI) / 180

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0C] text-white flex flex-col items-center justify-center select-none">
      {/* Barre de contrôle supérieure discrète */}
      <div className="absolute top-4 inset-x-6 flex items-center justify-between z-20">
        <span className="text-[12.5px] font-medium text-white/70 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full">
          Page {activeIndex + 1} / {pages.length}
        </span>

        <button
          type="button"
          onClick={() => setAppView('editor')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md text-[12.5px] font-medium text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span>Quitter (Échap)</span>
        </button>
      </div>

      {/* Diapositive mise à l'échelle plein écran */}
      <div className="rounded-lg overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <Stage width={stageW} height={stageH}>
          <Layer>
            <Group
              scaleX={scale}
              scaleY={scale}
              clipX={0}
              clipY={0}
              clipWidth={canvasWidth}
              clipHeight={canvasHeight}
            >
              <KonvaRect
                x={0}
                y={0}
                width={canvasWidth}
                height={canvasHeight}
                fill={
                  currentPage.canvasGradient?.enabled
                    ? undefined
                    : currentPage.canvasBackground
                }
                fillLinearGradientStartPoint={
                  currentPage.canvasGradient?.enabled
                    ? { x: 0, y: 0 }
                    : undefined
                }
                fillLinearGradientEndPoint={
                  currentPage.canvasGradient?.enabled
                    ? {
                        x: Math.cos(gradAngleRad) * canvasWidth,
                        y: Math.sin(gradAngleRad) * canvasHeight,
                      }
                    : undefined
                }
                fillLinearGradientColorStops={
                  currentPage.canvasGradient?.enabled
                    ? [
                        0,
                        currentPage.canvasGradient.from,
                        1,
                        currentPage.canvasGradient.to,
                      ]
                    : undefined
                }
              />

              {currentPage.elements.map((el) => {
                if (el.type === 'rect') {
                  return (
                    <KonvaRect
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      width={el.width}
                      height={el.height}
                      cornerRadius={el.cornerRadius}
                      fill={el.fill}
                      stroke={el.strokeWidth ? el.stroke : undefined}
                      strokeWidth={el.strokeWidth}
                      shadowEnabled={Boolean(el.shadowEnabled)}
                      shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                      shadowBlur={el.shadowBlur ?? 24}
                      shadowOffsetY={el.shadowOffsetY ?? 8}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      listening={false}
                    />
                  )
                }
                if (el.type === 'circle') {
                  return (
                    <KonvaCircle
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      radius={el.radius}
                      fill={el.fill}
                      stroke={el.strokeWidth ? el.stroke : undefined}
                      strokeWidth={el.strokeWidth}
                      shadowEnabled={Boolean(el.shadowEnabled)}
                      shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                      shadowBlur={el.shadowBlur ?? 24}
                      shadowOffsetY={el.shadowOffsetY ?? 8}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      listening={false}
                    />
                  )
                }
                if (el.type === 'path') {
                  return (
                    <KonvaPath
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      data={el.data}
                      scaleX={el.width / el.viewBoxSize}
                      scaleY={el.height / el.viewBoxSize}
                      fill={el.fill}
                      stroke={el.strokeWidth ? el.stroke : undefined}
                      strokeWidth={el.strokeWidth}
                      shadowEnabled={Boolean(el.shadowEnabled)}
                      shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                      shadowBlur={el.shadowBlur ?? 24}
                      shadowOffsetY={el.shadowOffsetY ?? 8}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      listening={false}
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
                      listening={false}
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
                    <KonvaPath
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      data={polyPath}
                      fill={el.fill}
                      stroke={el.strokeWidth ? el.stroke : undefined}
                      strokeWidth={el.strokeWidth}
                      shadowEnabled={Boolean(el.shadowEnabled)}
                      shadowColor={el.shadowColor ?? 'rgba(0,0,0,0.22)'}
                      shadowBlur={el.shadowBlur ?? 24}
                      shadowOffsetY={el.shadowOffsetY ?? 8}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      listening={false}
                    />
                  )
                }
                if (el.type === 'line') {
                  const geo = computeLineGeometry(el)
                  return (
                    <Group
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      rotation={el.rotation}
                      opacity={el.opacity}
                      listening={false}
                    >
                      <KonvaPath
                        data={geo.shaftPath}
                        stroke={el.fill}
                        strokeWidth={el.lineThickness}
                        lineCap="round"
                        lineJoin="round"
                        dash={geo.dashArray}
                      />
                      {geo.arrowHeadsPath && (
                        <KonvaPath
                          data={geo.arrowHeadsPath}
                          stroke={el.fill}
                          strokeWidth={el.lineThickness}
                          lineCap="round"
                          lineJoin="round"
                        />
                      )}
                    </Group>
                  )
                }
                if (el.type === 'image') {
                  return (
                    <CanvasImageNode
                      key={el.id}
                      element={{ ...el, locked: true }}
                      registerNode={() => {}}
                      onSelect={() => {}}
                      onDragMove={() => {}}
                      onDragEnd={() => {}}
                      onTransformEnd={() => {}}
                    />
                  )
                }
                return null
              })}
            </Group>
          </Layer>
        </Stage>
      </div>

      {/* Flèches de navigation entre diapositives */}
      {pages.length > 1 && (
        <div className="absolute bottom-5 flex items-center gap-3 z-20">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => selectPage(pages[activeIndex - 1].id)}
            className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 disabled:opacity-30 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={activeIndex === pages.length - 1}
            onClick={() => selectPage(pages[activeIndex + 1].id)}
            className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 disabled:opacity-30 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}
