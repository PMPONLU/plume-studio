import type Konva from 'konva'
import { useEffect, useState } from 'react'
import { Image as KonvaImage } from 'react-konva'
import type { ImageElement } from '../../types/editor'

interface CanvasImageNodeProps {
  element: ImageElement
  onSelect: () => void
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void
  registerNode: (node: Konva.Node | null) => void
}

export function CanvasImageNode({
  element,
  onSelect,
  onDragMove,
  onDragEnd,
  onTransformEnd,
  registerNode,
}: CanvasImageNodeProps) {
  const [htmlImage, setHtmlImage] = useState<HTMLImageElement | undefined>(
    undefined,
  )

  useEffect(() => {
    let active = true
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (active) {
        setHtmlImage(img)
      }
    }
    img.src = element.src
    return () => {
      active = false
    }
  }, [element.src])

  return (
    <KonvaImage
      ref={(node) => registerNode(node)}
      id={element.id}
      image={htmlImage}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      cornerRadius={element.cornerRadius ?? 0}
      stroke={element.strokeWidth ? element.stroke ?? '#1D1D1F' : undefined}
      strokeWidth={element.strokeWidth ?? 0}
      shadowEnabled={Boolean(element.shadowEnabled)}
      shadowColor={element.shadowColor ?? 'rgba(0,0,0,0.22)'}
      shadowBlur={element.shadowBlur ?? 24}
      shadowOffsetY={element.shadowOffsetY ?? 8}
      rotation={element.rotation}
      opacity={element.opacity}
      draggable={!element.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragStart={onSelect}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformEnd={onTransformEnd}
    />
  )
}
