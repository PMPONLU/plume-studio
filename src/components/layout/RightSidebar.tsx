import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  Bold,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Image as ImageIcon,
  Italic,
  Lock,
  Minus,
  Sparkles,
  Square,
  Trash2,
  Type,
  Unlock,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  COLOR_SWATCHES,
  FONT_OPTIONS,
  FORMAT_PRESETS,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { AlignTarget, CanvasElement, TextAlign } from '../../types/editor'
import { getMaxPolygonCornerRadius } from '../../utils/shapeGeometry'

function LayerTypeIcon({ element }: { element: CanvasElement }) {
  if (element.type === 'text')
    return <Type className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
  if (element.type === 'circle')
    return <Circle className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
  if (element.type === 'image')
    return <ImageIcon className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
  if (element.type === 'line')
    return <Minus className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
  if (element.type === 'path' || element.type === 'polygon')
    return <Sparkles className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
  return <Square className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
}

const ALIGN_ACTIONS: {
  id: AlignTarget
  label: string
  icon: typeof AlignStartVertical
}[] = [
  { id: 'left', label: 'Aligner à gauche', icon: AlignStartVertical },
  { id: 'center-h', label: 'Centrer horizontalement', icon: AlignCenterVertical },
  { id: 'right', label: 'Aligner à droite', icon: AlignEndVertical },
  { id: 'top', label: 'Aligner en haut', icon: AlignStartHorizontal },
  { id: 'center-v', label: 'Centrer verticalement', icon: AlignCenterHorizontal },
  { id: 'bottom', label: 'Aligner en bas', icon: AlignEndHorizontal },
]

export function RightSidebar() {
  const elements = useEditorStore((s) => s.elements)
  const selectedId = useEditorStore((s) => s.selectedId)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const canvasBackground = useEditorStore((s) => s.canvasBackground)
  const canvasGradient = useEditorStore((s) => s.canvasGradient)

  const setCanvasBackground = useEditorStore((s) => s.setCanvasBackground)
  const setCanvasGradient = useEditorStore((s) => s.setCanvasGradient)
  const setCanvasSize = useEditorStore((s) => s.setCanvasSize)
  const selectElement = useEditorStore((s) => s.selectElement)
  const updateElement = useEditorStore((s) => s.updateElement)
  const toggleLockElement = useEditorStore((s) => s.toggleLockElement)
  const alignElement = useEditorStore((s) => s.alignElement)
  const deleteElement = useEditorStore((s) => s.deleteElement)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const moveLayerUp = useEditorStore((s) => s.moveLayerUp)
  const moveLayerDown = useEditorStore((s) => s.moveLayerDown)

  const [inspectorView, setInspectorView] = useState<'style' | 'layers'>('style')

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) ?? null,
    [elements, selectedId],
  )

  const layersTopFirst = useMemo(() => [...elements].reverse(), [elements])

  const renderLayerRow = (
    el: CanvasElement,
    visualIndex: number,
    compact: boolean,
  ) => {
    const isSelected = el.id === selectedId
    const isTopMost = visualIndex === 0
    const isBottomMost = visualIndex === layersTopFirst.length - 1
    const displayLabel =
      el.type === 'text'
        ? el.text.trim().slice(0, compact ? 20 : 26) || 'Texte'
        : el.name

    return (
      <div
        key={el.id}
        onClick={() => selectElement(el.id)}
        className={`group flex items-center justify-between gap-2 ${
          compact ? 'px-2.5 py-1.5 text-[12px]' : 'px-3 py-2.5 text-[12.5px]'
        } rounded-xl transition-all cursor-pointer ${
          isSelected
            ? 'bg-[#0071E3]/10 text-[#0071E3] font-medium'
            : compact
              ? 'text-[#1D1D1F] hover:bg-black/[0.04]'
              : 'bg-[#F5F5F7]/70 text-[#1D1D1F] hover:bg-[#F5F5F7]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <LayerTypeIcon element={el} />
          {el.type !== 'image' && (
            <span
              className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15 shrink-0"
              style={{ backgroundColor: el.fill }}
            />
          )}
          <span className="truncate">{displayLabel}</span>
        </div>

        <div
          className="flex items-center gap-0.5 shrink-0 opacity-80 group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => toggleLockElement(el.id)}
            title={el.locked ? 'Déverrouiller' : 'Verrouiller'}
            className={`p-1 rounded-full transition-colors cursor-pointer ${
              el.locked
                ? 'text-[#D97706] bg-[#F59E0B]/15'
                : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/[0.06]'
            }`}
          >
            {el.locked ? (
              <Lock className="w-3 h-3" />
            ) : (
              <Unlock className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            disabled={isTopMost}
            onClick={() => moveLayerUp(el.id)}
            title="Monter"
            className="p-1 rounded-full hover:bg-black/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={isBottomMost}
            onClick={() => moveLayerDown(el.id)}
            title="Descendre"
            className="p-1 rounded-full hover:bg-black/[0.06] disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={el.locked}
            onClick={() => deleteElement(el.id)}
            title="Supprimer"
            className="p-1 rounded-full text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 disabled:opacity-25 disabled:pointer-events-none cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <aside
      id="editor-right-sidebar"
      className="w-[296px] h-full bg-white/95 backdrop-blur-xl border-l border-black/[0.06] flex flex-col shrink-0 z-20 select-none overflow-hidden"
    >
      {/* En-tête avec Contrôle Segmenté */}
      <div className="px-4 pt-3.5 pb-2.5 border-b border-black/[0.05]">
        <div className="grid grid-cols-2 p-0.5 rounded-xl bg-[#F5F5F7]">
          <button
            type="button"
            onClick={() => setInspectorView('style')}
            className={`py-1.5 text-[12px] font-medium rounded-[9px] transition-all cursor-pointer ${
              inspectorView === 'style'
                ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            {selectedElement ? 'Style & Effets' : 'Document'}
          </button>
          <button
            type="button"
            onClick={() => setInspectorView('layers')}
            className={`py-1.5 text-[12px] font-medium rounded-[9px] transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              inspectorView === 'layers'
                ? 'bg-white text-[#1D1D1F] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                : 'text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <span>Calques</span>
            <span
              id="layers-count-badge"
              className="text-[10.5px] px-1.5 py-0.2 rounded-full bg-black/[0.06] text-[#1D1D1F] tabular-nums"
            >
              {elements.length}
            </span>
          </button>
        </div>
      </div>

      {inspectorView === 'style' ? (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* SECTION PROPRIÉTÉS */}
          <div className="flex-1 overflow-y-auto studio-scroll px-4 py-4 space-y-5">
            {!selectedElement ? (
              <>
                {/* Formats prédéfinis de la page */}
                <div>
                  <span className="block text-[12px] font-semibold text-[#1D1D1F] mb-2.5">
                    Format de la page
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 mb-3">
                    {FORMAT_PRESETS.map((fmt) => {
                      const isCurrent =
                        fmt.width === canvasWidth && fmt.height === canvasHeight
                      return (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => setCanvasSize(fmt.width, fmt.height, true)}
                          className={`px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                            isCurrent
                              ? 'bg-[#1D1D1F] text-white shadow-xs'
                              : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EBEBF0]'
                          }`}
                        >
                          <div className="text-[11.5px] font-semibold leading-tight">
                            {fmt.shortLabel}
                          </div>
                          <div
                            className={`text-[10px] mt-0.5 tabular-nums ${
                              isCurrent ? 'text-white/70' : 'text-[#86868B]'
                            }`}
                          >
                            {fmt.width} × {fmt.height}
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="bg-[#F5F5F7] rounded-xl px-3 py-2 flex items-center justify-between text-[12px]">
                      <span className="text-[#86868B] font-medium">L</span>
                      <input
                        type="number"
                        min={200}
                        max={4000}
                        value={canvasWidth}
                        onChange={(e) => {
                          const v = Number(e.target.value)
                          if (v >= 200) setCanvasSize(v, canvasHeight, false)
                        }}
                        className="w-16 text-right font-semibold tabular-nums text-[#1D1D1F] bg-transparent outline-none"
                      />
                    </label>
                    <label className="bg-[#F5F5F7] rounded-xl px-3 py-2 flex items-center justify-between text-[12px]">
                      <span className="text-[#86868B] font-medium">H</span>
                      <input
                        type="number"
                        min={200}
                        max={4000}
                        value={canvasHeight}
                        onChange={(e) => {
                          const v = Number(e.target.value)
                          if (v >= 200) setCanvasSize(canvasWidth, v, false)
                        }}
                        className="w-16 text-right font-semibold tabular-nums text-[#1D1D1F] bg-transparent outline-none"
                      />
                    </label>
                  </div>
                </div>

                {/* Couleur ou Dégradé de l'arrière-plan */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[12px] font-semibold text-[#1D1D1F]">
                      Arrière-plan
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        canvasGradient?.enabled
                          ? setCanvasGradient(undefined)
                          : setCanvasGradient({
                              enabled: true,
                              from: canvasBackground,
                              to: '#0071E3',
                              angle: 135,
                            })
                      }
                      className="text-[11px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                    >
                      {canvasGradient?.enabled
                        ? 'Couleur unie'
                        : 'Activer un dégradé'}
                    </button>
                  </div>

                  {canvasGradient?.enabled ? (
                    <div className="p-3 rounded-2xl bg-[#F5F5F7] space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex items-center gap-2 bg-white rounded-xl p-2">
                          <input
                            type="color"
                            value={canvasGradient.from}
                            onChange={(e) =>
                              setCanvasGradient({
                                ...canvasGradient,
                                from: e.target.value,
                              })
                            }
                            className="w-6 h-6 rounded-full studio-color-well cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase truncate">
                            {canvasGradient.from}
                          </span>
                        </label>
                        <label className="flex items-center gap-2 bg-white rounded-xl p-2">
                          <input
                            type="color"
                            value={canvasGradient.to}
                            onChange={(e) =>
                              setCanvasGradient({
                                ...canvasGradient,
                                to: e.target.value,
                              })
                            }
                            className="w-6 h-6 rounded-full studio-color-well cursor-pointer shrink-0"
                          />
                          <span className="text-[11px] font-mono uppercase truncate">
                            {canvasGradient.to}
                          </span>
                        </label>
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-[#86868B] mb-1">
                          <span>Angle</span>
                          <span>{canvasGradient.angle}°</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={360}
                          value={canvasGradient.angle}
                          onChange={(e) =>
                            setCanvasGradient({
                              ...canvasGradient,
                              angle: Number(e.target.value),
                            })
                          }
                          className="w-full studio-range"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F5F5F7] mb-3">
                        <input
                          id="artboard-bg-color"
                          type="color"
                          value={canvasBackground}
                          onChange={(e) =>
                            setCanvasBackground(e.target.value, 'canvas-bg')
                          }
                          className="w-7 h-7 rounded-full ring-1 ring-black/10 studio-color-well cursor-pointer shrink-0"
                        />
                        <span className="text-[12px] font-mono font-medium text-[#1D1D1F] uppercase">
                          {canvasBackground}
                        </span>
                      </div>

                      <div className="grid grid-cols-8 gap-2">
                        {COLOR_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setCanvasBackground(hex)}
                            title={`Fond ${hex}`}
                            aria-label={`Couleur de fond ${hex}`}
                            style={{ backgroundColor: hex }}
                            className={`w-6 h-6 rounded-full transition-transform hover:scale-110 cursor-pointer ${
                              canvasBackground.toLowerCase() ===
                              hex.toLowerCase()
                                ? 'ring-2 ring-[#0071E3] ring-offset-2'
                                : 'ring-1 ring-black/10'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* En-tête de l'élément sélectionné + Cadenas / Dupliquer / Supprimer */}
                <div className="flex items-center justify-between pb-3 border-b border-black/[0.05]">
                  <span className="text-[13px] font-semibold text-[#1D1D1F] truncate pr-2">
                    {selectedElement.name}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      id="lock-element-btn"
                      type="button"
                      onClick={() => toggleLockElement(selectedElement.id)}
                      title={
                        selectedElement.locked
                          ? 'Déverrouiller'
                          : 'Verrouiller'
                      }
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        selectedElement.locked
                          ? 'bg-[#F59E0B]/15 text-[#D97706]'
                          : 'text-[#86868B] hover:text-[#1D1D1F] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      {selectedElement.locked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Unlock className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      id="duplicate-element-btn"
                      type="button"
                      disabled={selectedElement.locked}
                      onClick={() => duplicateElement(selectedElement.id)}
                      title="Dupliquer"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id="delete-selected-btn"
                      type="button"
                      disabled={selectedElement.locked}
                      onClick={() => deleteElement(selectedElement.id)}
                      title="Supprimer"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#FF3B30] hover:bg-[#FF3B30]/10 disabled:opacity-30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {selectedElement.locked ? (
                  <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#F59E0B]/25 text-[12px] text-[#92400E] space-y-2">
                    <p className="font-semibold m-0">Ce calque est verrouillé</p>
                    <p className="text-[11.5px] opacity-85 m-0">
                      Déverrouillez-le via l’icône cadenas pour modifier son style ou le déplacer sur la page.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* ALIGNEMENT SUR LA PAGE (6 directions) */}
                    <div>
                      <span className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5">
                        Aligner sur la page
                      </span>
                      <div className="grid grid-cols-6 gap-1 bg-[#F5F5F7] p-1 rounded-xl">
                        {ALIGN_ACTIONS.map(({ id, label, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            title={label}
                            onClick={() => alignElement(selectedElement.id, id)}
                            className="py-1.5 rounded-lg flex items-center justify-center text-[#1D1D1F] hover:bg-white hover:shadow-2xs transition-all cursor-pointer"
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* PROPRIÉTÉS TEXTE */}
                    {selectedElement.type === 'text' && (
                      <div className="space-y-4">
                        <div>
                          <label
                            htmlFor="prop-text-content"
                            className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5"
                          >
                            Texte
                          </label>
                          <textarea
                            id="prop-text-content"
                            rows={3}
                            value={selectedElement.text}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { text: e.target.value },
                                { coalesceKey: `txt:${selectedElement.id}` },
                              )
                            }
                            className="w-full rounded-xl bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-[#0071E3] px-3 py-2.5 text-[12.5px] text-[#1D1D1F] outline-none transition-all resize-y"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="prop-font-family"
                            className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5"
                          >
                            Police
                          </label>
                          <select
                            id="prop-font-family"
                            value={selectedElement.fontFamily}
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                fontFamily: e.target.value,
                              })
                            }
                            className="w-full rounded-xl bg-[#F5F5F7] hover:bg-[#EBEBF0] px-3 py-2 text-[12.5px] font-medium text-[#1D1D1F] outline-none cursor-pointer transition-colors"
                          >
                            {FONT_OPTIONS.map((f) => (
                              <option key={f.value} value={f.value}>
                                {f.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label
                              htmlFor="prop-font-size"
                              className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5"
                            >
                              Corps (px)
                            </label>
                            <input
                              id="prop-font-size"
                              type="number"
                              min={10}
                              max={280}
                              value={selectedElement.fontSize}
                              onChange={(e) => {
                                const val = Number(e.target.value)
                                if (!Number.isNaN(val) && val >= 8) {
                                  updateElement(
                                    selectedElement.id,
                                    { fontSize: Math.min(280, val) },
                                    { coalesceKey: `fs:${selectedElement.id}` },
                                  )
                                }
                              }}
                              className="w-full rounded-xl bg-[#F5F5F7] focus:bg-white focus:ring-2 focus:ring-[#0071E3] px-3 py-1.5 text-[12.5px] font-semibold tabular-nums text-[#1D1D1F] outline-none"
                            />
                          </div>

                          <div>
                            <span className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5">
                              Style
                            </span>
                            <div className="grid grid-cols-2 gap-1 bg-[#F5F5F7] p-0.5 rounded-xl">
                              <button
                                id="prop-font-bold-btn"
                                type="button"
                                onClick={() =>
                                  updateElement(selectedElement.id, {
                                    fontWeight:
                                      selectedElement.fontWeight === 'bold'
                                        ? 'normal'
                                        : 'bold',
                                  })
                                }
                                title="Gras"
                                className={`py-1.5 rounded-[9px] flex items-center justify-center transition-all cursor-pointer ${
                                  selectedElement.fontWeight === 'bold'
                                    ? 'bg-white text-[#1D1D1F] shadow-2xs'
                                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                                }`}
                              >
                                <Bold className="w-3.5 h-3.5" />
                              </button>
                              <button
                                id="prop-font-italic-btn"
                                type="button"
                                onClick={() =>
                                  updateElement(selectedElement.id, {
                                    fontStyle:
                                      selectedElement.fontStyle === 'italic'
                                        ? 'normal'
                                        : 'italic',
                                  })
                                }
                                title="Italique"
                                className={`py-1.5 rounded-[9px] flex items-center justify-center transition-all cursor-pointer ${
                                  selectedElement.fontStyle === 'italic'
                                    ? 'bg-white text-[#1D1D1F] shadow-2xs'
                                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                                }`}
                              >
                                <Italic className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div>
                          <span className="block text-[12px] font-semibold text-[#1D1D1F] mb-1.5">
                            Alignement du texte
                          </span>
                          <div className="grid grid-cols-3 gap-1 bg-[#F5F5F7] p-0.5 rounded-xl">
                            {(
                              [
                                {
                                  value: 'left',
                                  icon: AlignLeft,
                                  label: 'Gauche',
                                },
                                {
                                  value: 'center',
                                  icon: AlignCenter,
                                  label: 'Centré',
                                },
                                {
                                  value: 'right',
                                  icon: AlignRight,
                                  label: 'Droite',
                                },
                              ] as {
                                value: TextAlign
                                icon: typeof AlignLeft
                                label: string
                              }[]
                            ).map(({ value, icon: Icon, label }) => (
                              <button
                                key={value}
                                type="button"
                                title={label}
                                onClick={() =>
                                  updateElement(selectedElement.id, {
                                    align: value,
                                  })
                                }
                                className={`py-1.5 rounded-[9px] flex items-center justify-center transition-all cursor-pointer ${
                                  selectedElement.align === value
                                    ? 'bg-white text-[#1D1D1F] shadow-2xs'
                                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* COINS ARRONDIS (RECTANGLE, POLYGONE OU IMAGE) */}
                    {(selectedElement.type === 'rect' ||
                      selectedElement.type === 'polygon' ||
                      selectedElement.type === 'image') &&
                      (() => {
                        const maxRadius =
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
                        const curRadius = selectedElement.cornerRadius ?? 0
                        return (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <label
                                htmlFor="prop-corner-radius"
                                className="text-[12px] font-semibold text-[#1D1D1F]"
                              >
                                Arrondi des angles
                              </label>
                              <span className="text-[12px] font-medium tabular-nums text-[#86868B]">
                                {curRadius} px
                              </span>
                            </div>
                            <input
                              id="prop-corner-radius"
                              type="range"
                              min={0}
                              max={maxRadius}
                              value={Math.min(curRadius, maxRadius)}
                              onChange={(e) =>
                                updateElement(
                                  selectedElement.id,
                                  { cornerRadius: Number(e.target.value) },
                                  { coalesceKey: `radius:${selectedElement.id}` },
                                )
                              }
                              className="w-full studio-range mb-2"
                            />
                            <div className="grid grid-cols-4 gap-1">
                              {[
                                { lbl: 'Net', val: 0 },
                                { lbl: 'Doux', val: Math.min(maxRadius, 16) },
                                { lbl: 'Rond', val: Math.min(maxRadius, 42) },
                                { lbl: 'Max', val: maxRadius },
                              ].map((preset) => (
                                <button
                                  key={preset.lbl}
                                  type="button"
                                  onClick={() =>
                                    updateElement(selectedElement.id, {
                                      cornerRadius: preset.val,
                                    })
                                  }
                                  className={`py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors ${
                                    curRadius === preset.val
                                      ? 'bg-[#1D1D1F] text-white'
                                      : 'bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#EBEBF0]'
                                  }`}
                                >
                                  {preset.lbl}
                                </button>
                              ))}
                            </div>
                          </div>
                        )
                      })()}

                    {/* CONTRÔLES DÉDIÉS : LIGNES COURBABLES & FLÈCHES */}
                    {selectedElement.type === 'line' && (
                      <div className="p-3 rounded-2xl bg-[#F5F5F7] space-y-3.5">
                        {/* Courbure de la ligne */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label
                              htmlFor="prop-line-curve"
                              className="text-[12px] font-semibold text-[#1D1D1F]"
                            >
                              Courbure de la ligne
                            </label>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11.5px] font-medium tabular-nums text-[#86868B]">
                                {selectedElement.curve} px
                              </span>
                              {selectedElement.curve !== 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateElement(selectedElement.id, {
                                      curve: 0,
                                    })
                                  }
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#0071E3] font-medium cursor-pointer"
                                >
                                  Droite
                                </button>
                              )}
                            </div>
                          </div>
                          <input
                            id="prop-line-curve"
                            type="range"
                            min={-260}
                            max={260}
                            value={selectedElement.curve}
                            onChange={(e) => {
                              const nextCurve = Number(e.target.value)
                              const neededH = Math.max(
                                selectedElement.height,
                                Math.abs(nextCurve) + 90,
                              )
                              updateElement(
                                selectedElement.id,
                                { curve: nextCurve, height: neededH },
                                { coalesceKey: `curve:${selectedElement.id}` },
                              )
                            }}
                            className="w-full studio-range"
                          />
                        </div>

                        {/* Longueur rapide */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                              Longueur / Envergure
                            </span>
                            <span className="text-[11.5px] tabular-nums text-[#86868B]">
                              {selectedElement.width} px
                            </span>
                          </div>
                          <input
                            id="prop-line-width"
                            type="range"
                            min={60}
                            max={1600}
                            value={selectedElement.width}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { width: Number(e.target.value) },
                                { coalesceKey: `lw:${selectedElement.id}` },
                              )
                            }
                            className="w-full studio-range"
                          />
                        </div>

                        {/* Épaisseur du trait */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                              Épaisseur du trait
                            </span>
                            <span className="text-[11.5px] tabular-nums text-[#86868B]">
                              {selectedElement.lineThickness} px
                            </span>
                          </div>
                          <input
                            id="prop-line-thickness"
                            type="range"
                            min={2}
                            max={28}
                            value={selectedElement.lineThickness}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { lineThickness: Number(e.target.value) },
                                { coalesceKey: `lt:${selectedElement.id}` },
                              )
                            }
                            className="w-full studio-range"
                          />
                        </div>

                        {/* Pointes de flèche */}
                        <div>
                          <span className="block text-[11.5px] font-medium text-[#1D1D1F] mb-1.5">
                            Pointes de flèche
                          </span>
                          <div className="grid grid-cols-4 gap-1 bg-white p-1 rounded-xl">
                            {[
                              { lbl: 'Sans', s: false, e: false },
                              { lbl: 'Fin →', s: false, e: true },
                              { lbl: '← Déb.', s: true, e: false },
                              { lbl: '↔ Dbl', s: true, e: true },
                            ].map((opt) => {
                              const active =
                                selectedElement.arrowStart === opt.s &&
                                selectedElement.arrowEnd === opt.e
                              return (
                                <button
                                  key={opt.lbl}
                                  type="button"
                                  onClick={() =>
                                    updateElement(selectedElement.id, {
                                      arrowStart: opt.s,
                                      arrowEnd: opt.e,
                                    })
                                  }
                                  className={`py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer transition-colors ${
                                    active
                                      ? 'bg-[#1D1D1F] text-white'
                                      : 'text-[#86868B] hover:text-[#1D1D1F]'
                                  }`}
                                >
                                  {opt.lbl}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* Taille de la pointe (flèche agrandissable) */}
                        {(selectedElement.arrowStart ||
                          selectedElement.arrowEnd) && (
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                                Taille de la pointe
                              </span>
                              <span className="text-[11.5px] tabular-nums text-[#86868B]">
                                {selectedElement.arrowSize} px
                              </span>
                            </div>
                            <input
                              id="prop-arrow-size"
                              type="range"
                              min={10}
                              max={72}
                              value={selectedElement.arrowSize}
                              onChange={(e) =>
                                updateElement(
                                  selectedElement.id,
                                  { arrowSize: Number(e.target.value) },
                                  { coalesceKey: `as:${selectedElement.id}` },
                                )
                              }
                              className="w-full studio-range"
                            />
                          </div>
                        )}

                        {/* Style de ligne : Continu / Tirets / Pointillés */}
                        <div>
                          <span className="block text-[11.5px] font-medium text-[#1D1D1F] mb-1.5">
                            Style du tracé
                          </span>
                          <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl">
                            {(
                              [
                                { id: 'solid', lbl: 'Continu' },
                                { id: 'dashed', lbl: 'Tirets' },
                                { id: 'dotted', lbl: 'Points' },
                              ] as const
                            ).map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() =>
                                  updateElement(selectedElement.id, {
                                    dashStyle: d.id,
                                  })
                                }
                                className={`py-1 rounded-lg text-[10.5px] font-medium cursor-pointer transition-colors ${
                                  selectedElement.dashStyle === d.id
                                    ? 'bg-[#1D1D1F] text-white'
                                    : 'text-[#86868B] hover:text-[#1D1D1F]'
                                }`}
                              >
                                {d.lbl}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* RAYON (CERCLE) */}
                    {selectedElement.type === 'circle' && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label
                            htmlFor="prop-circle-radius"
                            className="text-[12px] font-semibold text-[#1D1D1F]"
                          >
                            Rayon
                          </label>
                          <span className="text-[12px] font-medium tabular-nums text-[#86868B]">
                            {selectedElement.radius} px
                          </span>
                        </div>
                        <input
                          id="prop-circle-radius"
                          type="range"
                          min={16}
                          max={600}
                          value={selectedElement.radius}
                          onChange={(e) => {
                            const nextR = Number(e.target.value)
                            updateElement(
                              selectedElement.id,
                              {
                                radius: nextR,
                                width: nextR * 2,
                                height: nextR * 2,
                              },
                              { coalesceKey: `cradius:${selectedElement.id}` },
                            )
                          }}
                          className="w-full studio-range"
                        />
                      </div>
                    )}

                    {/* COULEUR DE REMPLISSAGE */}
                    {selectedElement.type !== 'image' && (
                      <div>
                        <label
                          htmlFor="prop-fill-color"
                          className="block text-[12px] font-semibold text-[#1D1D1F] mb-2"
                        >
                          Couleur
                        </label>
                        <div className="flex items-center gap-2.5 p-2 rounded-xl bg-[#F5F5F7] mb-3">
                          <input
                            id="prop-fill-color"
                            type="color"
                            value={selectedElement.fill}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { fill: e.target.value },
                                { coalesceKey: `fill:${selectedElement.id}` },
                              )
                            }
                            className="w-7 h-7 rounded-full ring-1 ring-black/10 studio-color-well cursor-pointer shrink-0"
                          />
                          <span className="text-[12px] font-mono font-medium text-[#1D1D1F] uppercase">
                            {selectedElement.fill}
                          </span>
                        </div>

                        <div className="grid grid-cols-8 gap-2">
                          {COLOR_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                updateElement(selectedElement.id, { fill: hex })
                              }
                              title={`Couleur ${hex}`}
                              aria-label={`Choisir la couleur ${hex}`}
                              style={{ backgroundColor: hex }}
                              className={`w-6 h-6 rounded-full transition-transform hover:scale-110 cursor-pointer ${
                                selectedElement.fill.toLowerCase() ===
                                hex.toLowerCase()
                                  ? 'ring-2 ring-[#0071E3] ring-offset-2'
                                  : 'ring-1 ring-black/10'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* CONTOUR / BORDURE (Formes, Polygones, Icônes & Images — hors Lignes) */}
                    {selectedElement.type !== 'text' &&
                      selectedElement.type !== 'line' && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[12px] font-semibold text-[#1D1D1F]">
                            Bordure
                          </span>
                          <span className="text-[12px] font-medium tabular-nums text-[#86868B]">
                            {selectedElement.strokeWidth ?? 0} px
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <input
                            type="color"
                            value={selectedElement.stroke ?? '#1D1D1F'}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                {
                                  stroke: e.target.value,
                                  strokeWidth: Math.max(
                                    2,
                                    selectedElement.strokeWidth ?? 0,
                                  ),
                                },
                                { coalesceKey: `stroke:${selectedElement.id}` },
                              )
                            }
                            className="w-6 h-6 rounded-full ring-1 ring-black/10 studio-color-well cursor-pointer shrink-0"
                          />
                          <input
                            type="range"
                            min={0}
                            max={24}
                            value={selectedElement.strokeWidth ?? 0}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                {
                                  strokeWidth: Number(e.target.value),
                                  stroke: selectedElement.stroke ?? '#1D1D1F',
                                },
                                { coalesceKey: `sw:${selectedElement.id}` },
                              )
                            }
                            className="flex-1 studio-range"
                          />
                        </div>
                      </div>
                    )}

                    {/* EFFET D'OMBRE PORTÉE */}
                    <div className="p-3 rounded-2xl bg-[#F5F5F7] space-y-2.5">
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-[12px] font-semibold text-[#1D1D1F]">
                          Ombre douce
                        </span>
                        <input
                          type="checkbox"
                          checked={Boolean(selectedElement.shadowEnabled)}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              shadowEnabled: e.target.checked,
                              shadowBlur: selectedElement.shadowBlur ?? 24,
                              shadowOffsetY: selectedElement.shadowOffsetY ?? 8,
                            })
                          }
                          className="accent-[#0071E3] w-4 h-4 rounded cursor-pointer"
                        />
                      </label>

                      {selectedElement.shadowEnabled && (
                        <div className="space-y-2 pt-1">
                          <div>
                            <div className="flex justify-between text-[11px] text-[#86868B] mb-1">
                              <span>Flou</span>
                              <span>{selectedElement.shadowBlur ?? 24} px</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={64}
                              value={selectedElement.shadowBlur ?? 24}
                              onChange={(e) =>
                                updateElement(
                                  selectedElement.id,
                                  { shadowBlur: Number(e.target.value) },
                                  { coalesceKey: `shb:${selectedElement.id}` },
                                )
                              }
                              className="w-full studio-range"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] text-[#86868B] mb-1">
                              <span>Distance verticale</span>
                              <span>
                                {selectedElement.shadowOffsetY ?? 8} px
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={40}
                              value={selectedElement.shadowOffsetY ?? 8}
                              onChange={(e) =>
                                updateElement(
                                  selectedElement.id,
                                  { shadowOffsetY: Number(e.target.value) },
                                  { coalesceKey: `shy:${selectedElement.id}` },
                                )
                              }
                              className="w-full studio-range"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* OPACITÉ */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label
                          htmlFor="prop-opacity"
                          className="text-[12px] font-semibold text-[#1D1D1F]"
                        >
                          Opacité
                        </label>
                        <span className="text-[12px] font-medium tabular-nums text-[#86868B]">
                          {Math.round(selectedElement.opacity * 100)}%
                        </span>
                      </div>
                      <input
                        id="prop-opacity"
                        type="range"
                        min={5}
                        max={100}
                        value={Math.round(selectedElement.opacity * 100)}
                        onChange={(e) =>
                          updateElement(
                            selectedElement.id,
                            { opacity: Number(e.target.value) / 100 },
                            { coalesceKey: `opacity:${selectedElement.id}` },
                          )
                        }
                        className="w-full studio-range"
                      />
                    </div>

                    {/* DISPOSITION X / Y / ANGLE */}
                    <div>
                      <span className="block text-[12px] font-semibold text-[#1D1D1F] mb-2">
                        Position & Angle
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        <label className="bg-[#F5F5F7] rounded-xl px-2.5 py-2 flex items-center justify-between text-[11.5px]">
                          <span className="text-[#86868B] font-medium">X</span>
                          <input
                            type="number"
                            value={selectedElement.x}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { x: Number(e.target.value) || 0 },
                                { coalesceKey: `posX:${selectedElement.id}` },
                              )
                            }
                            className="w-11 text-right font-semibold tabular-nums text-[#1D1D1F] bg-transparent outline-none"
                          />
                        </label>
                        <label className="bg-[#F5F5F7] rounded-xl px-2.5 py-2 flex items-center justify-between text-[11.5px]">
                          <span className="text-[#86868B] font-medium">Y</span>
                          <input
                            type="number"
                            value={selectedElement.y}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { y: Number(e.target.value) || 0 },
                                { coalesceKey: `posY:${selectedElement.id}` },
                              )
                            }
                            className="w-11 text-right font-semibold tabular-nums text-[#1D1D1F] bg-transparent outline-none"
                          />
                        </label>
                        <label className="bg-[#F5F5F7] rounded-xl px-2.5 py-2 flex items-center justify-between text-[11.5px]">
                          <span className="text-[#86868B] font-medium">°</span>
                          <input
                            type="number"
                            value={selectedElement.rotation}
                            onChange={(e) =>
                              updateElement(
                                selectedElement.id,
                                { rotation: Number(e.target.value) || 0 },
                                { coalesceKey: `rot:${selectedElement.id}` },
                              )
                            }
                            className="w-11 text-right font-semibold tabular-nums text-[#1D1D1F] bg-transparent outline-none"
                          />
                        </label>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {/* TIROIR CALQUES RAPIDE EN BAS */}
          <div className="h-[32%] min-h-[158px] border-t border-black/[0.06] flex flex-col bg-[#FAFAFC]">
            <div className="px-4 py-2 flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[#86868B]">
                Ordre des calques
              </span>
              {elements.length > 3 && (
                <button
                  type="button"
                  onClick={() => setInspectorView('layers')}
                  className="text-[11px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                >
                  Tout voir
                </button>
              )}
            </div>
            <div
              id="layers-list"
              className="flex-1 overflow-y-auto studio-scroll px-3 pb-2.5 space-y-1"
            >
              {layersTopFirst.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center px-4 text-[11.5px] text-[#86868B]">
                  Aucun élément sur cette page
                </div>
              ) : (
                layersTopFirst.map((el, idx) => renderLayerRow(el, idx, true))
              )}
            </div>
          </div>
        </div>
      ) : (
        /* VUE CALQUES PLEINE HAUTEUR */
        <div
          id="layers-list"
          className="flex-1 overflow-y-auto studio-scroll p-3 space-y-1"
        >
          {layersTopFirst.length === 0 ? (
            <div className="h-full flex items-center justify-center text-center px-6 text-[12px] text-[#86868B]">
              Sélectionnez un modèle ou ajoutez des éléments pour voir la pile de calques.
            </div>
          ) : (
            layersTopFirst.map((el, idx) => renderLayerRow(el, idx, false))
          )}
        </div>
      )}
    </aside>
  )
}
