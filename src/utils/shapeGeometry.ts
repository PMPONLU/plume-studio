import type { LineDashStyle, LineElement, PolygonKind } from '../types/editor'

export const POLYGON_CATALOG: {
  kind: PolygonKind
  label: string
  defaultFill: string
  defaultCornerRadius?: number
}[] = [
  { kind: 'triangle', label: 'Triangle', defaultFill: '#0071E3' },
  { kind: 'right-triangle', label: 'Triangle rect.', defaultFill: '#4F46E5' },
  { kind: 'diamond', label: 'Losange', defaultFill: '#0D9488' },
  { kind: 'pentagon', label: 'Pentagone', defaultFill: '#EA580C' },
  { kind: 'hexagon', label: 'Hexagone', defaultFill: '#1D1D1F' },
  { kind: 'octagon', label: 'Octogone', defaultFill: '#311B56' },
  { kind: 'star-5', label: 'Étoile 5', defaultFill: '#F5A623' },
  { kind: 'star-4', label: 'Éclat 4', defaultFill: '#E5192B' },
  { kind: 'star-8', label: ' Sceau 8', defaultFill: '#0071E3' },
  { kind: 'block-arrow', label: 'Flèche pleine', defaultFill: '#1D1D1F' },
  { kind: 'chevron', label: 'Chevron', defaultFill: '#0D9488' },
  { kind: 'parallelogram', label: 'Parallélo.', defaultFill: '#4F46E5' },
  { kind: 'trapezoid', label: 'Trapèze', defaultFill: '#EA580C' },
  { kind: 'cross', label: 'Croix +', defaultFill: '#E11D48' },
]

function regularPolygonNormalized(sides: number, rotationOffset = -Math.PI / 2): [number, number][] {
  const raw: [number, number][] = []
  for (let i = 0; i < sides; i++) {
    const a = rotationOffset + (i * 2 * Math.PI) / sides
    raw.push([Math.cos(a), Math.sin(a)])
  }
  return normalizePoints(raw)
}

function starPolygonNormalized(pointsCount: number, innerRatio: number): [number, number][] {
  const raw: [number, number][] = []
  const total = pointsCount * 2
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? 1 : innerRatio
    const a = -Math.PI / 2 + (i * Math.PI) / pointsCount
    raw.push([Math.cos(a) * r, Math.sin(a) * r])
  }
  return normalizePoints(raw)
}

function normalizePoints(pts: [number, number][]): [number, number][] {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const [x, y] of pts) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  const spanX = Math.max(1e-6, maxX - minX)
  const spanY = Math.max(1e-6, maxY - minY)
  return pts.map(([x, y]) => [(x - minX) / spanX, (y - minY) / spanY])
}

export function getPolygonVertices(
  kind: PolygonKind,
  width: number,
  height: number,
): [number, number][] {
  const w = Math.max(8, width)
  const h = Math.max(8, height)

  let norm: [number, number][]
  switch (kind) {
    case 'triangle':
      norm = [
        [0.5, 0],
        [1, 1],
        [0, 1],
      ]
      break
    case 'right-triangle':
      norm = [
        [0, 0],
        [1, 1],
        [0, 1],
      ]
      break
    case 'diamond':
      norm = [
        [0.5, 0],
        [1, 0.5],
        [0.5, 1],
        [0, 0.5],
      ]
      break
    case 'pentagon':
      norm = regularPolygonNormalized(5)
      break
    case 'hexagon':
      norm = regularPolygonNormalized(6)
      break
    case 'octagon':
      norm = regularPolygonNormalized(8, -Math.PI / 2 + Math.PI / 8)
      break
    case 'star-5':
      norm = starPolygonNormalized(5, 0.4)
      break
    case 'star-4':
      norm = starPolygonNormalized(4, 0.28)
      break
    case 'star-8':
      norm = starPolygonNormalized(8, 0.72)
      break
    case 'parallelogram':
      norm = [
        [0.2, 0],
        [1, 0],
        [0.8, 1],
        [0, 1],
      ]
      break
    case 'trapezoid':
      norm = [
        [0.2, 0],
        [0.8, 0],
        [1, 1],
        [0, 1],
      ]
      break
    case 'chevron':
      norm = [
        [0, 0],
        [0.68, 0],
        [1, 0.5],
        [0.68, 1],
        [0, 1],
        [0.32, 0.5],
      ]
      break
    case 'block-arrow':
      norm = [
        [0, 0.27],
        [0.56, 0.27],
        [0.56, 0],
        [1, 0.5],
        [0.56, 1],
        [0.56, 0.73],
        [0, 0.73],
      ]
      break
    case 'cross': {
      const a = 0.34
      const b = 0.66
      norm = [
        [a, 0],
        [b, 0],
        [b, a],
        [1, a],
        [1, b],
        [b, b],
        [b, 1],
        [a, 1],
        [a, b],
        [0, b],
        [0, a],
        [a, a],
      ]
      break
    }
  }

  return norm.map(([nx, ny]) => [nx * w, ny * h])
}

export function getMaxPolygonCornerRadius(
  kind: PolygonKind,
  width: number,
  height: number,
): number {
  const pts = getPolygonVertices(kind, width, height)
  let minEdge = Infinity
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[(i + 1) % pts.length]
    const d = Math.hypot(x2 - x1, y2 - y1)
    if (d < minEdge) minEdge = d
  }
  return Math.max(8, Math.round(minEdge * 0.48))
}

export function buildRoundedPolygonPath(
  kind: PolygonKind,
  width: number,
  height: number,
  cornerRadius: number,
): string {
  const pts = getPolygonVertices(kind, width, height)
  const n = pts.length
  if (n < 3) return ''

  const r = Math.max(0, cornerRadius)
  if (r <= 0.5) {
    return (
      pts
        .map(([x, y], idx) =>
          `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`,
        )
        .join(' ') + ' Z'
    )
  }

  const parts: string[] = []
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n]
    const curr = pts[i]
    const next = pts[(i + 1) % n]

    const vPrevX = prev[0] - curr[0]
    const vPrevY = prev[1] - curr[1]
    const dPrev = Math.hypot(vPrevX, vPrevY) || 1

    const vNextX = next[0] - curr[0]
    const vNextY = next[1] - curr[1]
    const dNext = Math.hypot(vNextX, vNextY) || 1

    const cut = Math.min(r, dPrev * 0.48, dNext * 0.48)

    const ax = curr[0] + (vPrevX / dPrev) * cut
    const ay = curr[1] + (vPrevY / dPrev) * cut
    const bx = curr[0] + (vNextX / dNext) * cut
    const by = curr[1] + (vNextY / dNext) * cut

    parts.push(`${i === 0 ? 'M' : 'L'} ${ax.toFixed(2)} ${ay.toFixed(2)}`)
    parts.push(`Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}`)
  }

  parts.push('Z')
  return parts.join(' ')
}

export interface ComputedLineGeometry {
  shaftPath: string
  arrowHeadsPath: string
  midPoint: { x: number; y: number }
  dashArray?: number[]
}

export function getLineDashArray(
  dashStyle: LineDashStyle,
  thickness: number,
): number[] | undefined {
  const t = Math.max(2, thickness)
  if (dashStyle === 'dashed') return [t * 3, t * 2.1]
  if (dashStyle === 'dotted') return [t * 0.25, t * 2.2]
  return undefined
}

function buildArrowWings(
  tipX: number,
  tipY: number,
  fromX: number,
  fromY: number,
  arrowSize: number,
): string {
  const dx = tipX - fromX
  const dy = tipY - fromY
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const px = -uy
  const py = ux

  const headLen = Math.max(8, arrowSize)
  const halfWing = headLen * 0.56

  const baseX = tipX - ux * headLen
  const baseY = tipY - uy * headLen

  const w1x = baseX + px * halfWing
  const w1y = baseY + py * halfWing
  const w2x = baseX - px * halfWing
  const w2y = baseY - py * halfWing

  return `M ${w1x.toFixed(2)} ${w1y.toFixed(2)} L ${tipX.toFixed(2)} ${tipY.toFixed(2)} L ${w2x.toFixed(2)} ${w2y.toFixed(2)}`
}

export function computeLineGeometry(
  el: Pick<
    LineElement,
    | 'width'
    | 'height'
    | 'curve'
    | 'lineThickness'
    | 'arrowStart'
    | 'arrowEnd'
    | 'arrowSize'
    | 'dashStyle'
  >,
): ComputedLineGeometry {
  const w = Math.max(24, el.width)
  const h = Math.max(24, el.height)
  const midY = h / 2
  const pad = Math.min(
    w * 0.22,
    Math.max(
      el.lineThickness * 0.8,
      el.arrowStart || el.arrowEnd ? el.arrowSize * 0.28 : 4,
    ),
  )

  const sx = pad
  const sy = midY
  const ex = w - pad
  const ey = midY

  const cx = w / 2
  const cy = midY - el.curve

  const shaftPath = `M ${sx.toFixed(2)} ${sy.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`

  // Point exact sur la courbe quadratique à t = 0.5
  const midPoint = {
    x: cx,
    y: midY - el.curve / 2,
  }

  const heads: string[] = []
  if (el.arrowEnd) {
    heads.push(buildArrowWings(ex, ey, cx, cy, el.arrowSize))
  }
  if (el.arrowStart) {
    heads.push(buildArrowWings(sx, sy, cx, cy, el.arrowSize))
  }

  return {
    shaftPath,
    arrowHeadsPath: heads.join(' '),
    midPoint,
    dashArray: getLineDashArray(el.dashStyle, el.lineThickness),
  }
}
