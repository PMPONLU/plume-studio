import {
  Check,
  ChevronDown,
  ChevronLeft,
  CloudCheck,
  Download,
  FileDown,
  Maximize2,
  Play,
  Redo2,
  Sparkles,
  Undo2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { FORMAT_PRESETS } from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { ExportFormat } from '../../types/editor'

export function TopBar() {
  const projectTitle = useEditorStore((s) => s.projectTitle)
  const setProjectTitle = useEditorStore((s) => s.setProjectTitle)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const setCanvasSize = useEditorStore((s) => s.setCanvasSize)
  const setAppView = useEditorStore((s) => s.setAppView)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.past.length > 0)
  const canRedo = useEditorStore((s) => s.future.length > 0)
  const triggerExport = useEditorStore((s) => s.triggerExport)
  const exportProjectJson = useEditorStore((s) => s.exportProjectJson)

  const [openMenu, setOpenMenu] = useState<'resize' | 'export' | null>(null)
  const [useMagicResize, setUseMagicResize] = useState(true)
  const [justExported, setJustExported] = useState(false)

  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    window.addEventListener('mousedown', handleOutside)
    return () => window.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleDownload = (format: ExportFormat) => {
    triggerExport({ format, pixelRatio: 2 })
    setOpenMenu(null)
    setJustExported(true)
    window.setTimeout(() => setJustExported(false), 1800)
  }

  const currentPreset = FORMAT_PRESETS.find(
    (f) => f.width === canvasWidth && f.height === canvasHeight,
  )

  return (
    <header
      id="editor-topbar"
      ref={menuRef}
      className="h-[52px] w-full bg-white/88 backdrop-blur-xl border-b border-black/[0.06] px-3 sm:px-4 flex items-center justify-between gap-3 shrink-0 z-30 select-none"
    >
      {/* Gauche : Retour Accueil + Titre + Magic Resize */}
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <button
          id="back-home-btn"
          type="button"
          onClick={() => setAppView('home')}
          title="Retour à l'accueil"
          className="inline-flex items-center gap-1 pl-2 pr-2.5 py-1.5 rounded-full text-[12.5px] font-medium text-[#1D1D1F] hover:bg-[#F5F5F7] transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4 text-[#86868B]" />
          <span className="hidden sm:inline">Accueil</span>
        </button>

        <span className="text-black/12 text-sm font-light">/</span>

        <input
          id="project-title-input"
          type="text"
          value={projectTitle}
          onChange={(e) => setProjectTitle(e.target.value)}
          placeholder="Sans titre"
          className="text-[13px] font-semibold text-[#1D1D1F] bg-transparent hover:bg-[#F5F5F7] focus:bg-[#F5F5F7] rounded-lg px-2 py-1 outline-none transition-colors w-32 sm:w-48 truncate"
        />

        <span
          title="Sauvegarde automatique active"
          className="hidden lg:inline-flex items-center gap-1 text-[11px] text-[#86868B]"
        >
          <CloudCheck className="w-3.5 h-3.5 text-[#34C759]" />
        </span>

        {/* Bouton Redimensionner (Magic Resize style Adobe Express / Canva) */}
        <div className="relative hidden md:block">
          <button
            id="magic-resize-btn"
            type="button"
            onClick={() =>
              setOpenMenu(openMenu === 'resize' ? null : 'resize')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[12px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 text-[#86868B]" />
            <span>
              {currentPreset
                ? `${currentPreset.shortLabel} · ${canvasWidth}×${canvasHeight}`
                : `${canvasWidth}×${canvasHeight}`}
            </span>
            <ChevronDown className="w-3 h-3 text-[#86868B]" />
          </button>

          {openMenu === 'resize' && (
            <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/[0.08] shadow-[0_12px_36px_rgba(0,0,0,0.12)] p-3 z-50 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[12px] font-semibold text-[#1D1D1F] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0071E3]" />
                  <span>Magic Resize</span>
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-[#86868B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useMagicResize}
                    onChange={(e) => setUseMagicResize(e.target.checked)}
                    className="accent-[#0071E3] rounded"
                  />
                  <span>Adapter contenu</span>
                </label>
              </div>

              <div className="space-y-1">
                {FORMAT_PRESETS.map((fmt) => {
                  const active =
                    fmt.width === canvasWidth && fmt.height === canvasHeight
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => {
                        setCanvasSize(fmt.width, fmt.height, useMagicResize)
                        setOpenMenu(null)
                      }}
                      className={`w-full px-3 py-2 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0071E3]/10 text-[#0071E3] font-semibold'
                          : 'hover:bg-[#F5F5F7] text-[#1D1D1F]'
                      }`}
                    >
                      <span className="text-[12.5px]">{fmt.label}</span>
                      <span className="text-[11px] font-mono text-[#86868B]">
                        {fmt.width}×{fmt.height}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Centre : Annuler / Rétablir */}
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

      {/* Droite : Mode Présentation + Menu Exporter */}
      <div className="flex items-center gap-2">
        <button
          id="present-mode-btn"
          type="button"
          onClick={() => setAppView('present')}
          title="Aperçu plein écran / Diaporama"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[12.5px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Présenter</span>
        </button>

        <div className="relative">
          <button
            id="export-png-btn"
            type="button"
            onClick={() =>
              setOpenMenu(openMenu === 'export' ? null : 'export')
            }
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-medium text-white transition-all cursor-pointer active:scale-[0.97] ${
              justExported
                ? 'bg-[#34C759]'
                : 'bg-[#0071E3] hover:bg-[#0077ED] shadow-[0_1px_2px_rgba(0,113,227,0.28)]'
            }`}
          >
            {justExported ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                <span>Téléchargé</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" strokeWidth={2.1} />
                <span>Exporter</span>
                <ChevronDown className="w-3 h-3 opacity-80" />
              </>
            )}
          </button>

          {openMenu === 'export' && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-black/[0.08] shadow-[0_12px_36px_rgba(0,0,0,0.14)] p-2 z-50 space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-[#86868B]">
                Image haute définition (2x)
              </div>
              <button
                id="export-opt-png"
                type="button"
                onClick={() => handleDownload('png')}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#F5F5F7] flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                    PNG Haute Qualité
                  </div>
                  <div className="text-[10.5px] text-[#86868B]">
                    Idéal pour réseaux & slides
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-[#F5F5F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">
                  .png
                </span>
              </button>

              <button
                id="export-opt-transparent"
                type="button"
                onClick={() => handleDownload('png-transparent')}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#F5F5F7] flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                    PNG Fond Transparent
                  </div>
                  <div className="text-[10.5px] text-[#86868B]">
                    Idéal pour logos & icônes
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-[#0071E3]/10 px-1.5 py-0.5 rounded text-[#0071E3]">
                  Alpha
                </span>
              </button>

              <button
                id="export-opt-jpg"
                type="button"
                onClick={() => handleDownload('jpg')}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#F5F5F7] flex items-center justify-between text-left transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                    JPG Optimisé
                  </div>
                  <div className="text-[10.5px] text-[#86868B]">
                    Fichier léger pour le web
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-[#F5F5F7] px-1.5 py-0.5 rounded text-[#1D1D1F]">
                  .jpg
                </span>
              </button>

              <div className="my-1 border-t border-black/[0.06]" />

              <button
                type="button"
                onClick={() => {
                  exportProjectJson()
                  setOpenMenu(null)
                }}
                className="w-full px-3 py-2 rounded-xl hover:bg-[#F5F5F7] flex items-center gap-2.5 text-left text-[12px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5 text-[#86868B]" />
                <span>Sauvegarder le fichier (.json)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
