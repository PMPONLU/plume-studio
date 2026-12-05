import {
  Check,
  Download,
  Feather,
  Maximize2,
  Minus,
  Plus,
  Redo2,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'
import { FORMAT_PRESETS } from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'

export function TopBar() {
  const projectTitle = useEditorStore((s) => s.projectTitle)
  const setProjectTitle = useEditorStore((s) => s.setProjectTitle)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const setCanvasSize = useEditorStore((s) => s.setCanvasSize)
  const zoom = useEditorStore((s) => s.zoom)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const requestFitZoom = useEditorStore((s) => s.requestFitZoom)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.past.length > 0)
  const canRedo = useEditorStore((s) => s.future.length > 0)
  const triggerExportPng = useEditorStore((s) => s.triggerExportPng)

  const [justExported, setJustExported] = useState(false)

  const handleExport = () => {
    triggerExportPng()
    setJustExported(true)
    window.setTimeout(() => setJustExported(false), 1800)
  }

  const currentFormatValue =
    FORMAT_PRESETS.find(
      (f) => f.width === canvasWidth && f.height === canvasHeight,
    )?.id ?? 'custom'

  return (
    <header
      id="editor-topbar"
      className="h-14 w-full bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 shrink-0 z-20 select-none"
    >
      {/* Marque + Titre du projet + Sélecteur rapide de format */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5 pr-3 border-r border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <Feather className="w-4 h-4" strokeWidth={2.25} />
          </div>
          <h1 className="text-sm font-bold tracking-tight text-slate-900 m-0 whitespace-nowrap">
            Plume Studio
          </h1>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="project-title-input" className="sr-only">
            Titre du projet
          </label>
          <input
            id="project-title-input"
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            placeholder="Nom du design..."
            className="text-sm font-semibold text-slate-800 bg-transparent hover:bg-slate-100 focus:bg-white border border-transparent focus:border-blue-500 rounded-md px-2.5 py-1 outline-none transition-colors w-40 sm:w-56 truncate"
          />

          <select
            id="topbar-format-select"
            aria-label="Format du canevas"
            value={currentFormatValue}
            onChange={(e) => {
              const found = FORMAT_PRESETS.find((f) => f.id === e.target.value)
              if (found) {
                setCanvasSize(found.width, found.height)
              }
            }}
            className="hidden lg:inline-block text-xs font-semibold bg-slate-100 hover:bg-slate-200/70 text-slate-700 border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer transition-colors"
          >
            {FORMAT_PRESETS.map((fmt) => (
              <option key={fmt.id} value={fmt.id}>
                {fmt.shortLabel} ({fmt.width}×{fmt.height})
              </option>
            ))}
            {currentFormatValue === 'custom' && (
              <option value="custom">
                Personnalisé ({canvasWidth}×{canvasHeight})
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Historique Undo/Redo + Contrôles de Zoom */}
      <div className="flex items-center gap-2">
        <div
          className="flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/80"
          role="group"
          aria-label="Historique"
        >
          <button
            id="undo-btn"
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Annuler (Ctrl+Z)"
            aria-label="Annuler"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            id="redo-btn"
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Rétablir (Ctrl+Y)"
            aria-label="Rétablir"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div
          className="hidden sm:flex items-center bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/80"
          role="group"
          aria-label="Contrôles du zoom"
        >
          <button
            id="zoom-out-btn"
            type="button"
            onClick={zoomOut}
            title="Zoom arrière"
            aria-label="Zoom arrière"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition-all cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            id="zoom-reset-btn"
            type="button"
            onClick={requestFitZoom}
            title="Ajuster à la fenêtre"
            className="px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-700 hover:bg-white rounded-md transition-all cursor-pointer min-w-[54px] text-center"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            id="zoom-in-btn"
            type="button"
            onClick={zoomIn}
            title="Zoom avant"
            aria-label="Zoom avant"
            className="p-1.5 rounded-md text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            id="zoom-fit-icon-btn"
            type="button"
            onClick={requestFitZoom}
            title="Centrer et ajuster"
            aria-label="Centrer et ajuster"
            className="p-1.5 rounded-md text-slate-500 hover:bg-white hover:text-slate-900 transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Action Export PNG */}
      <div className="flex items-center gap-2">
        <button
          id="export-png-btn"
          type="button"
          onClick={handleExport}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-[0.98] ${
            justExported
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {justExported ? (
            <>
              <Check className="w-4 h-4" />
              <span>PNG exporté</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Exporter en PNG</span>
            </>
          )}
        </button>
      </div>
    </header>
  )
}
