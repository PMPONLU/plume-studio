import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  Crosshair,
  Image as ImageIcon,
  Italic,
  Layers,
  Sliders,
  Square,
  Trash2,
  Type,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  COLOR_SWATCHES,
  FONT_OPTIONS,
  FORMAT_PRESETS,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { CanvasElement, TextAlign } from '../../types/editor'

function LayerTypeIcon({ element }: { element: CanvasElement }) {
  if (element.type === 'text')
    return <Type className="w-3.5 h-3.5 text-slate-500 shrink-0" />
  if (element.type === 'circle')
    return <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
  if (element.type === 'image')
    return <ImageIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
  return <Square className="w-3.5 h-3.5 text-slate-500 shrink-0" />
}

export function RightSidebar() {
  const elements = useEditorStore((s) => s.elements)
  const selectedId = useEditorStore((s) => s.selectedId)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const canvasBackground = useEditorStore((s) => s.canvasBackground)

  const setCanvasBackground = useEditorStore((s) => s.setCanvasBackground)
  const setCanvasSize = useEditorStore((s) => s.setCanvasSize)
  const selectElement = useEditorStore((s) => s.selectElement)
  const updateElement = useEditorStore((s) => s.updateElement)
  const deleteElement = useEditorStore((s) => s.deleteElement)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const centerElement = useEditorStore((s) => s.centerElement)
  const moveLayerUp = useEditorStore((s) => s.moveLayerUp)
  const moveLayerDown = useEditorStore((s) => s.moveLayerDown)

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) ?? null,
    [elements, selectedId],
  )

  const layersTopFirst = useMemo(() => [...elements].reverse(), [elements])

  return (
    <aside
      id="editor-right-sidebar"
      className="w-[304px] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 z-10 select-none overflow-hidden"
    >
      {/* SECTION HAUTE : Propriétés contextuelles */}
      <div className="flex-1 min-h-0 flex flex-col border-b border-slate-200">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-slate-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 m-0">
              {selectedElement ? 'Propriétés' : 'Plan de travail'}
            </h2>
          </div>

          {selectedElement && (
            <div className="flex items-center gap-1">
              <button
                id="center-element-btn"
                type="button"
                onClick={() => centerElement(selectedElement.id)}
                title="Centrer sur le plan de travail"
                aria-label="Centrer sur le plan de travail"
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
              </button>
              <button
                id="duplicate-element-btn"
                type="button"
                onClick={() => duplicateElement(selectedElement.id)}
                title="Dupliquer l'élément"
                aria-label="Dupliquer l'élément"
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                id="delete-selected-btn"
                type="button"
                onClick={() => deleteElement(selectedElement.id)}
                title="Supprimer (Suppr)"
                aria-label="Supprimer l'élément sélectionné"
                className="p-1.5 rounded-md text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-5">
          {!selectedElement ? (
            <>
              {/* FORMATS PRÉDÉFINIS & DIMENSIONS */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Format du document
                </span>
                <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                  {FORMAT_PRESETS.map((fmt) => {
                    const isCurrent =
                      fmt.width === canvasWidth && fmt.height === canvasHeight
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => setCanvasSize(fmt.width, fmt.height)}
                        className={`px-2.5 py-2 rounded-lg border text-left transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-blue-50 border-blue-400 text-blue-800'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70'
                        }`}
                      >
                        <div className="text-xs font-bold leading-tight">
                          {fmt.shortLabel}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                          {fmt.width} × {fmt.height} px
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">L</span>
                    <input
                      type="number"
                      min={200}
                      max={4000}
                      value={canvasWidth}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        if (v >= 200) setCanvasSize(v, canvasHeight)
                      }}
                      className="w-16 text-right font-semibold tabular-nums text-slate-800 bg-transparent outline-none"
                    />
                  </label>
                  <label className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">H</span>
                    <input
                      type="number"
                      min={200}
                      max={4000}
                      value={canvasHeight}
                      onChange={(e) => {
                        const v = Number(e.target.value)
                        if (v >= 200) setCanvasSize(canvasWidth, v)
                      }}
                      className="w-16 text-right font-semibold tabular-nums text-slate-800 bg-transparent outline-none"
                    />
                  </label>
                </div>
              </div>

              {/* COULEUR DE FOND */}
              <div>
                <label
                  htmlFor="artboard-bg-color"
                  className="block text-xs font-semibold text-slate-700 mb-2"
                >
                  Couleur de fond du canevas
                </label>
                <div className="flex items-center gap-2.5 mb-3">
                  <input
                    id="artboard-bg-color"
                    type="color"
                    value={canvasBackground}
                    onChange={(e) =>
                      setCanvasBackground(e.target.value, 'canvas-bg')
                    }
                    className="w-9 h-9 rounded-lg border border-slate-200 p-0.5 bg-white cursor-pointer"
                  />
                  <span className="text-xs font-mono font-medium text-slate-600 uppercase bg-slate-100 px-2.5 py-1.5 rounded-md border border-slate-200">
                    {canvasBackground}
                  </span>
                </div>

                <div className="grid grid-cols-8 gap-1.5">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCanvasBackground(hex)}
                      title={`Fond ${hex}`}
                      aria-label={`Couleur de fond ${hex}`}
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                        canvasBackground.toLowerCase() === hex.toLowerCase()
                          ? 'ring-2 ring-blue-600 ring-offset-1 border-white'
                          : 'border-slate-300/80'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs text-slate-600">
                <div className="font-semibold text-slate-800">
                  Raccourcis clavier
                </div>
                <div className="flex items-center justify-between">
                  <span>Supprimer la sélection</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-semibold text-slate-700">
                    Suppr
                  </kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span>Annuler</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-semibold text-slate-700">
                    Ctrl + Z
                  </kbd>
                </div>
                <div className="flex items-center justify-between">
                  <span>Rétablir</span>
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-semibold text-slate-700">
                    Ctrl + Y
                  </kbd>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* PROPRIÉTÉS SPÉCIFIQUES AU TEXTE */}
              {selectedElement.type === 'text' && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="prop-text-content"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Contenu du texte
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
                      className="w-full rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 px-3 py-2 text-xs text-slate-900 outline-none transition-colors resize-y"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prop-font-family"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Police d’écriture
                    </label>
                    <select
                      id="prop-font-family"
                      value={selectedElement.fontFamily}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          fontFamily: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white focus:border-blue-500 px-2.5 py-2 text-xs font-medium text-slate-800 outline-none cursor-pointer"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="prop-font-size"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Taille (px)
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
                        className="w-full rounded-lg border border-slate-200 bg-white focus:border-blue-500 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-800 outline-none"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Style & Casse
                      </span>
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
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
                          className={`flex-1 py-1.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                            selectedElement.fontWeight === 'bold'
                              ? 'bg-white text-blue-600 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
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
                          className={`flex-1 py-1.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                            selectedElement.fontStyle === 'italic'
                              ? 'bg-white text-blue-600 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Alignement
                    </span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                      {(
                        [
                          { value: 'left', icon: AlignLeft, label: 'Gauche' },
                          { value: 'center', icon: AlignCenter, label: 'Centré' },
                          { value: 'right', icon: AlignRight, label: 'Droite' },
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
                            updateElement(selectedElement.id, { align: value })
                          }
                          className={`py-1.5 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                            selectedElement.align === value
                              ? 'bg-white text-blue-600 shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* RAYON D'ARRONDI DES COINS (RECTANGLE) */}
              {selectedElement.type === 'rect' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="prop-corner-radius"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Coins arrondis
                    </label>
                    <span className="text-xs font-semibold tabular-nums text-slate-500">
                      {selectedElement.cornerRadius} px
                    </span>
                  </div>
                  <input
                    id="prop-corner-radius"
                    type="range"
                    min={0}
                    max={Math.round(
                      Math.min(selectedElement.width, selectedElement.height) / 2,
                    )}
                    value={selectedElement.cornerRadius}
                    onChange={(e) =>
                      updateElement(
                        selectedElement.id,
                        { cornerRadius: Number(e.target.value) },
                        { coalesceKey: `radius:${selectedElement.id}` },
                      )
                    }
                    className="w-full studio-range"
                  />
                </div>
              )}

              {/* RAYON (CERCLE) */}
              {selectedElement.type === 'circle' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="prop-circle-radius"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Rayon du cercle
                    </label>
                    <span className="text-xs font-semibold tabular-nums text-slate-500">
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

              {/* COULEUR (TEXTE, RECTANGLE, CERCLE) */}
              {selectedElement.type !== 'image' && (
                <div>
                  <label
                    htmlFor="prop-fill-color"
                    className="block text-xs font-semibold text-slate-700 mb-2"
                  >
                    Couleur
                  </label>
                  <div className="flex items-center gap-2.5 mb-2.5">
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
                      className="w-9 h-9 rounded-lg border border-slate-200 p-0.5 bg-white cursor-pointer"
                    />
                    <span className="text-xs font-mono font-medium text-slate-600 uppercase bg-slate-100 px-2.5 py-1.5 rounded-md border border-slate-200">
                      {selectedElement.fill}
                    </span>
                  </div>

                  <div className="grid grid-cols-8 gap-1.5">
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
                        className={`w-6 h-6 rounded-md border transition-transform hover:scale-110 cursor-pointer ${
                          selectedElement.fill.toLowerCase() ===
                          hex.toLowerCase()
                            ? 'ring-2 ring-blue-600 ring-offset-1 border-white'
                            : 'border-slate-300/80'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* OPACITÉ (TOUS LES ÉLÉMENTS) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="prop-opacity"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Opacité
                  </label>
                  <span className="text-xs font-semibold tabular-nums text-slate-500">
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

              {/* POSITION & ROTATION */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Position & Rotation
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <label className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">X</span>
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
                      className="w-12 text-right font-semibold tabular-nums text-slate-800 bg-transparent outline-none"
                    />
                  </label>
                  <label className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">Y</span>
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
                      className="w-12 text-right font-semibold tabular-nums text-slate-800 bg-transparent outline-none"
                    />
                  </label>
                  <label className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">°</span>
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
                      className="w-12 text-right font-semibold tabular-nums text-slate-800 bg-transparent outline-none"
                    />
                  </label>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* SECTION BASSE : Liste des calques */}
      <div className="h-[38%] min-h-[200px] flex flex-col bg-slate-50/40">
        <div className="px-4 py-2.5 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-500" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 m-0">
              Calques
            </h2>
          </div>
          <span
            id="layers-count-badge"
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 tabular-nums"
          >
            {elements.length}
          </span>
        </div>

        <div
          id="layers-list"
          className="flex-1 overflow-y-auto studio-scroll p-2 space-y-1"
        >
          {layersTopFirst.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 text-xs text-slate-400">
              Choisissez un modèle à gauche ou ajoutez une forme / un texte.
            </div>
          ) : (
            layersTopFirst.map((el, visualIndex) => {
              const isSelected = el.id === selectedId
              const isTopMost = visualIndex === 0
              const isBottomMost = visualIndex === layersTopFirst.length - 1
              const displayLabel =
                el.type === 'text'
                  ? el.text.trim().slice(0, 26) || 'Texte'
                  : el.name

              return (
                <div
                  key={el.id}
                  onClick={() => selectElement(el.id)}
                  className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/90 border-blue-300 text-blue-950 font-semibold shadow-2xs'
                      : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <LayerTypeIcon element={el} />
                    {el.type !== 'image' && (
                      <span
                        className="w-3 h-3 rounded-xs border border-slate-300 shrink-0"
                        style={{ backgroundColor: el.fill }}
                      />
                    )}
                    <span className="truncate">{displayLabel}</span>
                  </div>

                  <div
                    className="flex items-center gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={isTopMost}
                      onClick={() => moveLayerUp(el.id)}
                      title="Monter d'un calque"
                      aria-label="Monter d'un calque"
                      className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBottomMost}
                      onClick={() => moveLayerDown(el.id)}
                      title="Descendre d'un calque"
                      aria-label="Descendre d'un calque"
                      className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteElement(el.id)}
                      title="Supprimer le calque"
                      aria-label="Supprimer le calque"
                      className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </aside>
  )
}
