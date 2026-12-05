import {
  ChevronLeft,
  ImagePlus,
  LayoutGrid,
  RotateCcw,
  Shapes,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  DESIGN_TEMPLATES,
  FORMAT_PRESETS,
  TEMPLATE_CATEGORIES,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { DesignTemplate, SidebarTab } from '../../types/editor'

const TABS: { id: SidebarTab; label: string; icon: typeof Type }[] = [
  { id: 'templates', label: 'Modèles', icon: LayoutGrid },
  { id: 'text', label: 'Texte', icon: Type },
  { id: 'shapes', label: 'Éléments', icon: Shapes },
  { id: 'uploads', label: 'Médias', icon: ImagePlus },
]

function TemplatePreviewArtwork({ tpl }: { tpl: DesignTemplate }) {
  const isLandscape = tpl.width > tpl.height
  const isStory = tpl.height > tpl.width * 1.4
  const isPoster = !isStory && tpl.height > tpl.width

  const aspectClass = isLandscape
    ? 'w-full aspect-[16/9]'
    : isStory
      ? 'w-[50%] mx-auto aspect-[9/16]'
      : isPoster
        ? 'w-[70%] mx-auto aspect-[4/5]'
        : 'w-[74%] mx-auto aspect-square'

  const isLightBg =
    tpl.canvasBackground.toUpperCase() === '#FFFFFF' ||
    tpl.canvasBackground.toUpperCase().startsWith('#F') ||
    tpl.canvasBackground.toUpperCase().startsWith('#E')

  return (
    <div className="w-full py-3.5 px-3.5 bg-[#F5F5F7] flex items-center justify-center relative overflow-hidden rounded-t-2xl">
      <div
        className={`${aspectClass} rounded-xl shadow-[0_4px_14px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.05] relative overflow-hidden flex flex-col justify-between p-2.5 transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
        style={{ backgroundColor: tpl.canvasBackground }}
      >
        <div
          className="w-9 h-9 rounded-full absolute -right-2 -top-2 opacity-85"
          style={{ backgroundColor: tpl.accentColor }}
        />
        {tpl.secondaryColor && (
          <div
            className="w-12 h-4 rounded-md opacity-20"
            style={{ backgroundColor: tpl.secondaryColor }}
          />
        )}

        <div className="relative z-10 mt-auto">
          <span
            className="inline-block text-[9px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded-full mb-1 text-white"
            style={{ backgroundColor: tpl.accentColor }}
          >
            {tpl.categoryLabel}
          </span>
          <div
            className={`text-[11px] font-bold leading-tight truncate ${
              isLightBg ? 'text-[#1D1D1F]' : 'text-white'
            }`}
          >
            {tpl.previewHeadline}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LeftSidebar() {
  const activeTab = useEditorStore((s) => s.activeTab)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const selectedCategory = useEditorStore((s) => s.selectedCategory)
  const setSelectedCategory = useEditorStore((s) => s.setSelectedCategory)
  const setCanvasSize = useEditorStore((s) => s.setCanvasSize)
  const addText = useEditorStore((s) => s.addText)
  const addTextPairing = useEditorStore((s) => s.addTextPairing)
  const addShape = useEditorStore((s) => s.addShape)
  const addImageFromDataUrl = useEditorStore((s) => s.addImageFromDataUrl)
  const uploadedAssets = useEditorStore((s) => s.uploadedAssets)
  const insertUploadedAsset = useEditorStore((s) => s.insertUploadedAsset)
  const applyTemplate = useEditorStore((s) => s.applyTemplate)
  const clearCanvas = useEditorStore((s) => s.clearCanvas)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const filteredTemplates = useMemo(
    () =>
      selectedCategory === 'all'
        ? DESIGN_TEMPLATES
        : DESIGN_TEMPLATES.filter((t) => t.category === selectedCategory),
    [selectedCategory],
  )

  const handleTabClick = (tabId: SidebarTab) => {
    if (activeTab === tabId && drawerOpen) {
      setDrawerOpen(false)
    } else {
      setActiveTab(tabId)
      setDrawerOpen(true)
    }
  }

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError(
        'Veuillez choisir une image valide (PNG, JPG, WebP, SVG).',
      )
      return
    }
    setUploadError(null)

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      if (typeof dataUrl !== 'string') return

      const img = new window.Image()
      img.onload = () => {
        const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Image'
        addImageFromDataUrl(
          dataUrl,
          cleanName,
          img.naturalWidth || 600,
          img.naturalHeight || 600,
        )
      }
      img.onerror = () => {
        setUploadError("Impossible de charger l'image sélectionnée.")
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processImageFile(file)
    }
    e.target.value = ''
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDraggingFile(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      processImageFile(file)
    }
  }

  return (
    <aside
      id="editor-left-sidebar"
      className="flex h-full shrink-0 z-20 select-none"
    >
      {/* Dock minimaliste style Adobe Express / Apple */}
      <nav
        aria-label="Outils de création"
        className="w-[68px] bg-white/90 backdrop-blur-xl border-r border-black/[0.06] py-3 px-2 flex flex-col items-center gap-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id && drawerOpen
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => handleTabClick(tab.id)}
              className={`w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1D1D1F] text-white shadow-xs'
                  : 'text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Tiroir rétractable épuré */}
      {drawerOpen && (
        <div className="w-[292px] h-full bg-white/95 backdrop-blur-xl border-r border-black/[0.06] flex flex-col overflow-hidden">
          <div className="px-4 pt-4 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-[#1D1D1F] m-0">
                {activeTab === 'templates' && 'Modèles'}
                {activeTab === 'text' && 'Texte'}
                {activeTab === 'shapes' && 'Éléments'}
                {activeTab === 'uploads' && 'Médias'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              title="Masquer le panneau"
              aria-label="Masquer le panneau"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Barre de filtres segmentée dans l'onglet Modèles */}
          {activeTab === 'templates' && (
            <div className="px-4 pb-3 border-b border-black/[0.05] space-y-3">
              {/* Formats vierges rapides style Adobe Express */}
              <div>
                <div className="text-[11px] font-medium text-[#86868B] mb-1.5">
                  Formats rapides
                </div>
                <div className="flex gap-1.5 overflow-x-auto studio-scroll pb-1">
                  {FORMAT_PRESETS.map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => {
                        clearCanvas()
                        setCanvasSize(fmt.width, fmt.height)
                      }}
                      className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#F5F5F7] hover:bg-[#E8E8ED] text-left transition-colors cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold text-[#1D1D1F] whitespace-nowrap">
                        {fmt.shortLabel}
                      </div>
                      <div className="text-[10px] text-[#86868B] whitespace-nowrap">
                        {fmt.width}×{fmt.height}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pilules de catégories */}
              <div className="flex flex-wrap gap-1">
                {TEMPLATE_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      id={`cat-filter-${cat.id}`}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#1D1D1F] text-white'
                          : 'bg-[#F5F5F7] text-[#86868B] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto studio-scroll px-4 py-3 space-y-3">
            {/* ONGLET MODÈLES */}
            {activeTab === 'templates' && (
              <div className="space-y-3 pb-2">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    id={`template-${tpl.id}`}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="w-full text-left rounded-2xl border border-black/[0.06] overflow-hidden bg-white hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] transition-all duration-200 cursor-pointer group"
                  >
                    <TemplatePreviewArtwork tpl={tpl} />
                    <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors truncate">
                          {tpl.name}
                        </div>
                        <div className="text-[11px] text-[#86868B] truncate">
                          {tpl.subtitle}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}

                <button
                  id="clear-canvas-btn"
                  type="button"
                  onClick={clearCanvas}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[12px] font-medium text-[#1D1D1F] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#86868B]" />
                  <span>Réinitialiser la page</span>
                </button>
              </div>
            )}

            {/* ONGLET TEXTE */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <button
                    id="add-heading-btn"
                    type="button"
                    onClick={() => addText('heading')}
                    className="w-full text-left px-4 py-3.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#ECECEE] transition-all cursor-pointer group"
                  >
                    <span className="block text-[19px] font-bold tracking-tight text-[#1D1D1F]">
                      Ajouter un titre
                    </span>
                  </button>

                  <button
                    id="add-subheading-btn"
                    type="button"
                    onClick={() => addText('subheading')}
                    className="w-full text-left px-4 py-3 rounded-2xl bg-[#F5F5F7] hover:bg-[#ECECEE] transition-all cursor-pointer group"
                  >
                    <span className="block text-[15px] font-semibold text-[#1D1D1F]">
                      Ajouter un sous-titre
                    </span>
                  </button>

                  <button
                    id="add-body-btn"
                    type="button"
                    onClick={() => addText('body')}
                    className="w-full text-left px-4 py-3 rounded-2xl bg-[#F5F5F7] hover:bg-[#ECECEE] transition-all cursor-pointer group"
                  >
                    <span className="block text-[13px] font-normal text-[#1D1D1F]/80">
                      Ajouter un corps de texte
                    </span>
                  </button>
                </div>

                {/* Duos typographiques style Canva / Adobe Express */}
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#86868B] mb-2">
                    <Sparkles className="w-3 h-3" />
                    <span>Duos typographiques</span>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => addTextPairing('keynote')}
                      className="w-full text-left p-3.5 rounded-2xl border border-black/[0.06] bg-white hover:border-black/20 transition-all cursor-pointer"
                    >
                      <div className="text-[15px] font-bold tracking-tight text-[#1D1D1F]">
                        Keynote Moderne
                      </div>
                      <div className="text-[11px] text-[#86868B] mt-0.5">
                        Clarté minimale & équilibre parfait
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => addTextPairing('editorial')}
                      className="w-full text-left p-3.5 rounded-2xl border border-black/[0.06] bg-white hover:border-black/20 transition-all cursor-pointer"
                    >
                      <div className="text-[10px] font-semibold tracking-widest uppercase text-[#86868B]">
                        COLLECTION 2027
                      </div>
                      <div
                        className="text-[17px] font-bold italic text-[#1D1D1F] mt-0.5"
                        style={{ fontFamily: 'Playfair Display, serif' }}
                      >
                        L’art de la simplicité.
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => addTextPairing('minimal')}
                      className="w-full text-left p-3.5 rounded-2xl border border-black/[0.06] bg-white hover:border-black/20 transition-all cursor-pointer"
                    >
                      <div className="text-[13px] font-bold tracking-wide text-[#0071E3]">
                        NOUVELLE PERSPECTIVE
                      </div>
                      <div className="text-[11px] text-[#86868B] mt-0.5">
                        Design • Identité • Studio
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ONGLET ÉLÉMENTS / FORMES */}
            {activeTab === 'shapes' && (
              <div className="space-y-3">
                <div className="text-[11px] font-medium text-[#86868B]">
                  Formes essentielles
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id="add-rect-btn"
                    type="button"
                    onClick={() => addShape('rect')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-11 h-11 bg-[#1D1D1F] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Carré
                    </span>
                  </button>

                  <button
                    id="add-rounded-rect-btn"
                    type="button"
                    onClick={() => addShape('rounded-rect')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-10 rounded-xl bg-[#0071E3] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Arrondi
                    </span>
                  </button>

                  <button
                    id="add-circle-btn"
                    type="button"
                    onClick={() => addShape('circle')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-11 h-11 rounded-full bg-[#0D9488] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Cercle
                    </span>
                  </button>

                  <button
                    id="add-pill-btn"
                    type="button"
                    onClick={() => addShape('pill')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-14 h-7 my-2 rounded-full bg-[#1D1D1F] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Capsule
                    </span>
                  </button>

                  <button
                    id="add-frame-btn"
                    type="button"
                    onClick={() => addShape('frame')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-10 rounded-xl bg-white border-2 border-[#D2D2D7] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Carte surface
                    </span>
                  </button>

                  <button
                    id="add-line-btn"
                    type="button"
                    onClick={() => addShape('line')}
                    className="p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
                  >
                    <div className="w-14 h-1 my-5 rounded-full bg-[#1D1D1F] group-hover:scale-105 transition-transform" />
                    <span className="text-[11.5px] font-medium text-[#1D1D1F]">
                      Ligne fine
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* ONGLET MÉDIAS / IMPORTER */}
            {activeTab === 'uploads' && (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  id="upload-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDraggingFile(true)
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={handleDrop}
                  className={`p-6 rounded-2xl border border-dashed text-center transition-all ${
                    isDraggingFile
                      ? 'border-[#0071E3] bg-[#0071E3]/5'
                      : 'border-black/15 bg-[#F5F5F7]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-white text-[#1D1D1F] shadow-2xs flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-4 h-4" />
                  </div>
                  <p className="text-[13px] font-semibold text-[#1D1D1F] mb-1">
                    Déposez une image
                  </p>
                  <p className="text-[11px] text-[#86868B] mb-4">
                    PNG, JPG, WebP ou SVG
                  </p>
                  <button
                    id="upload-image-btn"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2 px-4 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-white text-[12px] font-medium transition-colors cursor-pointer"
                  >
                    Choisir un fichier
                  </button>
                </div>

                {uploadError && (
                  <div className="p-3 rounded-xl bg-rose-50 text-[12px] text-rose-600">
                    {uploadError}
                  </div>
                )}

                {uploadedAssets.length > 0 && (
                  <div>
                    <h3 className="text-[11px] font-medium text-[#86868B] mb-2">
                      Bibliothèque ({uploadedAssets.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {uploadedAssets.map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => insertUploadedAsset(asset)}
                          title={`Insérer ${asset.name}`}
                          className="group relative aspect-square rounded-xl border border-black/[0.06] overflow-hidden bg-[#F5F5F7] hover:ring-2 hover:ring-[#0071E3] transition-all cursor-pointer"
                        >
                          <img
                            src={asset.src}
                            alt={asset.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
