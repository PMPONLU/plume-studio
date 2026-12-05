import {
  Check,
  ChevronDown,
  Download,
  Feather,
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
      className="h-[52px] w-full bg-white/85 backdrop-blur-xl border-b border-black/[0.06] px-4 flex items-center justify-between gap-4 shrink-0 z-30 select-none"
    >
      {/* Gauche : Marque sobre + Titre du document + Format */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[9px] bg-[#1D1D1F] text-white flex items-center justify-center shadow-2xs">
            <Feather className="w-3.5 h-3.5" strokeWidth={2.2} />
          </div>
          <h1 className="text-[13px] font-semibold tracking-tight text-[#1D1D1F] m-0 whitespace-nowrap">
            Plume
          </h1>
        </div>

        <span className="text-black/15 text-sm font-light select-none">/</span>

        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="project-title-input" className="sr-only">
            Titre du projet
          </label>
          <input
            id="project-title-input"
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            placeholder="Sans titre"
            className="text-[13px] font-medium text-[#1D1D1F] bg-transparent hover:bg-[#F5F5F7] focus:bg-[#F5F5F7] rounded-lg px-2.5 py-1 outline-none transition-colors w-40 sm:w-52 truncate"
          />

          <div className="hidden md:flex relative items-center">
            <select
              id="topbar-format-select"
              aria-label="Format du canevas"
              value={currentFormatValue}
              onChange={(e) => {
                const found = FORMAT_PRESETS.find(
                  (f) => f.id === e.target.value,
                )
                if (found) {
                  setCanvasSize(found.width, found.height)
                }
              }}
              className="appearance-none text-[12px] font-medium bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F]/80 rounded-full pl-3 pr-7 py-1 outline-none cursor-pointer transition-colors"
            >
              {FORMAT_PRESETS.map((fmt) => (
                <option key={fmt.id} value={fmt.id}>
                  {fmt.shortLabel} · {fmt.width}×{fmt.height}
                </option>
              ))}
              {currentFormatValue === 'custom' && (
                <option value="custom">
                  Sur mesure · {canvasWidth}×{canvasHeight}
                </option>
              )}
            </select>
            <ChevronDown className="w-3 h-3 text-[#86868B] pointer-events-none absolute right-2.5" />
          </div>
        </div>
      </div>

      {/* Centre : Contrôle segmenté Annuler / Rétablir style Apple */}
      <div className="flex items-center gap-1.5">
        <div
          className="flex items-center bg-[#F5F5F7] p-0.5 rounded-full"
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
            className="px-2.5 py-1 rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
          <button
            id="redo-btn"
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Rétablir (Ctrl+Y)"
            aria-label="Rétablir"
            className="px-2.5 py-1 rounded-full text-[#1D1D1F] hover:bg-white hover:shadow-2xs disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Droite : Bouton d'exportation Apple Pill */}
      <div className="flex items-center gap-2">
        <button
          id="export-png-btn"
          type="button"
          onClick={handleExport}
          className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-medium text-white transition-all cursor-pointer active:scale-[0.97] ${
            justExported
              ? 'bg-[#34C759]'
              : 'bg-[#0071E3] hover:bg-[#0077ED] shadow-[0_1px_2px_rgba(0,113,227,0.28)]'
          }`}
        >
          {justExported ? (
            <>
              <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
              <span>Exporté</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" strokeWidth={2.1} />
              <span>Exporter</span>
            </>
          )}
        </button>
      </div>
    </header>
  )
}
