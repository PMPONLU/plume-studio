import { useId } from 'react'
import type { CanvasElement, CanvasGradient } from '../../types/editor'
import {
  buildRoundedPolygonPath,
  computeLineGeometry,
} from '../../utils/shapeGeometry'

interface ArtboardPreviewProps {
  width: number
  height: number
  background: string
  gradient?: CanvasGradient
  elements: CanvasElement[]
  maxWidth: number
  maxHeight: number
  className?: string
}

export function ArtboardPreview({
  width,
  height,
  background,
  gradient,
  elements,
  maxWidth,
  maxHeight,
  className = '',
}: ArtboardPreviewProps) {
  const gradId = useId()

  const safeW = Math.max(1, width)
  const safeH = Math.max(1, height)

  // Différencier visuellement l'échelle d'un petit format (ex: Logo 800×800) d'un grand format (ex: 1080×1080 ou 1920×1080)
  const physicalScaleFactor =
    safeW <= 850 && safeH <= 850 ? 0.8 : 1

  const availW = maxWidth * physicalScaleFactor
  const availH = maxHeight * physicalScaleFactor
  const fitScale = Math.min(availW / safeW, availH / safeH)

  const displayW = Math.max(14, Math.round(safeW * fitScale))
  const displayH = Math.max(14, Math.round(safeH * fitScale))

  const angleRad = ((gradient?.angle ?? 135) * Math.PI) / 180
  const x2 = Math.round(50 + Math.cos(angleRad) * 50)
  const y2 = Math.round(50 + Math.sin(angleRad) * 50)

  return (
    <div
      style={{ width: `${displayW}px`, height: `${displayH}px` }}
      className={`overflow-hidden bg-white select-none pointer-events-none shrink-0 ${className}`}
    >
      <svg
        viewBox={`0 0 ${safeW} ${safeH}`}
        width={displayW}
        height={displayH}
        className="block w-full h-full"
      >
        {gradient?.enabled && (
          <defs>
            <linearGradient
              id={gradId}
              x1="0%"
              y1="0%"
              x2={`${x2}%`}
              y2={`${y2}%`}
            >
              <stop offset="0%" stopColor={gradient.from} />
              <stop offset="100%" stopColor={gradient.to} />
            </linearGradient>
          </defs>
        )}

        <rect
          x={0}
          y={0}
          width={safeW}
          height={safeH}
          fill={gradient?.enabled ? `url(#${gradId})` : background}
        />

        {elements.map((el) => {
          if (el.type === 'rect') {
            return (
              <rect
                key={el.id}
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                rx={el.cornerRadius}
                ry={el.cornerRadius}
                fill={el.fill}
                stroke={el.strokeWidth ? el.stroke ?? '#1D1D1F' : undefined}
                strokeWidth={el.strokeWidth}
                opacity={el.opacity}
                transform={
                  el.rotation
                    ? `rotate(${el.rotation} ${el.x} ${el.y})`
                    : undefined
                }
              />
            )
          }

          if (el.type === 'circle') {
            return (
              <circle
                key={el.id}
                cx={el.x}
                cy={el.y}
                r={el.radius}
                fill={el.fill}
                stroke={el.strokeWidth ? el.stroke ?? '#1D1D1F' : undefined}
                strokeWidth={el.strokeWidth}
                opacity={el.opacity}
              />
            )
          }

          if (el.type === 'path') {
            const sx = el.width / el.viewBoxSize
            const sy = el.height / el.viewBoxSize
            return (
              <g
                key={el.id}
                opacity={el.opacity}
                transform={`translate(${el.x}, ${el.y}) rotate(${el.rotation}) scale(${sx}, ${sy})`}
              >
                <path d={el.data} fill={el.fill} />
              </g>
            )
          }

          if (el.type === 'image') {
            return (
              <image
                key={el.id}
                href={el.src}
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                opacity={el.opacity}
                preserveAspectRatio="none"
                transform={
                  el.rotation
                    ? `rotate(${el.rotation} ${el.x} ${el.y})`
                    : undefined
                }
              />
            )
          }

          if (el.type === 'text') {
            return (
              <foreignObject
                key={el.id}
                x={el.x}
                y={el.y}
                width={el.width}
                height={Math.max(el.height * 1.5, el.fontSize * 3.5)}
                opacity={el.opacity}
                transform={
                  el.rotation
                    ? `rotate(${el.rotation} ${el.x} ${el.y})`
                    : undefined
                }
              >
                <div
                  style={{
                    fontSize: `${el.fontSize}px`,
                    fontFamily: el.fontFamily,
                    fontWeight: el.fontWeight,
                    fontStyle: el.fontStyle,
                    textAlign: el.align,
                    lineHeight: el.lineHeight,
                    color: el.fill,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {el.text}
                </div>
              </foreignObject>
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
              <g
                key={el.id}
                opacity={el.opacity}
                transform={`translate(${el.x}, ${el.y}) rotate(${el.rotation})`}
              >
                <path
                  d={polyPath}
                  fill={el.fill}
                  stroke={el.strokeWidth ? el.stroke ?? '#1D1D1F' : undefined}
                  strokeWidth={el.strokeWidth}
                />
              </g>
            )
          }

          if (el.type === 'line') {
            const geo = computeLineGeometry(el)
            return (
              <g
                key={el.id}
                opacity={el.opacity}
                transform={`translate(${el.x}, ${el.y}) rotate(${el.rotation})`}
              >
                <path
                  d={geo.shaftPath}
                  fill="none"
                  stroke={el.fill}
                  strokeWidth={el.lineThickness}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={geo.dashArray?.join(' ')}
                />
                {geo.arrowHeadsPath && (
                  <path
                    d={geo.arrowHeadsPath}
                    fill="none"
                    stroke={el.fill}
                    strokeWidth={el.lineThickness}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            )
          }

          return null
        })}
      </svg>
    </div>
  )
}
