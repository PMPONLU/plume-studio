import {
  ChevronLeft,
  ImagePlus,
  LayoutGrid,
  PaintBucket,
  Palette,
  RotateCcw,
  Search,
  Shapes,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  COLOR_SWATCHES,
  DESIGN_TEMPLATES,
  DESIGN_THEMES,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  TEMPLATE_CATEGORIES,
  VECTOR_STICKERS,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { DesignTemplate, SidebarTab } from '../../types/editor'
import {
  POLYGON_CATALOG,
  buildRoundedPolygonPath,
} from '../../utils/shapeGeometry'
import { ArtboardPreview } from '../common/ArtboardPreview'

const TABS: { id: SidebarTab; label: string; icon: typeof Type }[] = [
  { id: 'templates', label: 'Modèles', icon: LayoutGrid },
  { id: 'styles', label: 'Styles', icon: Palette },
  { id: 'text', label: 'Texte', icon: Type },
  { id: 'shapes', label: 'Éléments', icon: Shapes },
  { id: 'backgrounds', label: 'Fonds', icon: PaintBucket },
  { id: 'uploads', label: 'Médias', icon: ImagePlus },
]

function CompactTemplateCard({
  tpl,
  onSelect,
}: {
  tpl: DesignTemplate
  onSelect: () => void
}) {
  return (
    <button
      id={`template-${tpl.id}`}
      type="button"
      onClick={onSelect}
      className="text-left rounded-2xl border border-black/[0.06] overflow-hidden bg-white hover:shadow-[0_6px_18px_rgba(0,0,0,0.07)] transition-all duration-200 cursor-pointer group flex flex-col"
    >
      <div className="h-28 w-full bg-[#F5F5F7] p-2.5 flex items-center justify-center relative overflow-hidden">
        <ArtboardPreview
          width={tpl.width}
          height={tpl.height}
          background={tpl.canvasBackground}
          gradient={tpl.canvasGradient}
          elements={tpl.elements}
          maxWidth={112}
          maxHeight={88}
          className="rounded-md shadow-xs ring-1 ring-black/[0.06] group-hover:scale-[1.05] transition-transform duration-200"
        />
        {tpl.additionalPages && tpl.additionalPages.length > 0 && (
          <span className="absolute top-1.5 right-1.5 text-[8.5px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full bg-[#1D1D1F]/80 text-white">
            {1 + tpl.additionalPages.length}p
          </span>
        )}
      </div>

      <div className="px-2.5 py-2 border-t border-black/[0.04]">
        <div className="text-[11.5px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors truncate">
          {tpl.name}
        </div>
        <div className="text-[10px] text-[#86868B] truncate tabular-nums">
          {tpl.categoryLabel} · {tpl.width}×{tpl.height}
        </div>
      </div>
    </button>
  )
}

export function LeftSidebar() {
  const activeTab = useEditorStore((s) => s.activeTab)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const selectedCategory = useEditorStore((s) => s.selectedCategory)
  const setSelectedCategory = useEditorStore((s) => s.setSelectedCategory)
  const selectedId = useEditorStore((s) => s.selectedId)
  const elements = useEditorStore((s) => s.elements)
  const updateElement = useEditorStore((s) => s.updateElement)
  const addText = useEditorStore((s) => s.addText)
  const addTextPairing = useEditorStore((s) => s.addTextPairing)
  const addShape = useEditorStore((s) => s.addShape)
  const addSticker = useEditorStore((s) => s.addSticker)
  const applyTheme = useEditorStore((s) => s.applyTheme)
  const setCanvasBackground = useEditorStore((s) => s.setCanvasBackground)
  const setCanvasGradient = useEditorStore((s) => s.setCanvasGradient)
  const addImageFromDataUrl = useEditorStore((s) => s.addImageFromDataUrl)
  const uploadedAssets = useEditorStore((s) => s.uploadedAssets)
  const insertUploadedAsset = useEditorStore((s) => s.insertUploadedAsset)
  const applyTemplate = useEditorStore((s) => s.applyTemplate)
  const clearCanvas = useEditorStore((s) => s.clearCanvas)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const query = searchQuery.trim().toLowerCase()

  const filteredTemplates = useMemo(
    () =>
      DESIGN_TEMPLATES.filter((t) => {
        const matchCat =
          selectedCategory === 'all' || t.category === selectedCategory
        const matchQ =
          !query ||
          t.name.toLowerCase().includes(query) ||
          t.subtitle.toLowerCase().includes(query) ||
          t.categoryLabel.toLowerCase().includes(query)
        return matchCat && matchQ
      }),
    [selectedCategory, query],
  )

  const filteredStickers = useMemo(
    () =>
      !query
        ? VECTOR_STICKERS
        : VECTOR_STICKERS.filter((s) => s.name.toLowerCase().includes(query)),
    [query],
  )

  const selectedElement = useMemo(
    () => elements.find((el) => el.id === selectedId) ?? null,
    [elements, selectedId],
  )

  const handleTabClick = (tabId: SidebarTab) => {
    setSearchQuery('')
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
      {/* Dock d'outils vertical */}
      <nav
        aria-label="Outils de création"
        className="w-[70px] bg-white/92 backdrop-blur-xl border-r border-black/[0.06] py-3 px-2 flex flex-col items-center gap-1"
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
              className={`w-full py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1D1D1F] text-white shadow-xs'
                  : 'text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
              }`}
            >
              <Icon
                className="w-[18px] h-[18px]"
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Tiroir contextuel */}
      {drawerOpen && (
        <div className="w-[304px] h-full bg-white/95 backdrop-blur-xl border-r border-black/[0.06] flex flex-col overflow-hidden">
          <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#1D1D1F] m-0">
              {activeTab === 'templates' && 'Modèles'}
              {activeTab === 'styles' && 'Styles & Thèmes'}
              {activeTab === 'text' && 'Typographie'}
              {activeTab === 'shapes' && 'Éléments & Icônes'}
              {activeTab === 'backgrounds' && 'Arrière-plans'}
              {activeTab === 'uploads' && 'Médias'}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              title="Masquer le panneau"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#86868B] hover:bg-[#F5F5F7] hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Barre de recherche intégrée pour Modèles & Éléments */}
          {(activeTab === 'templates' || activeTab === 'shapes') && (
            <div className="px-4 pb-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === 'templates'
                      ? 'Rechercher un modèle...'
                      : 'Rechercher une forme ou icône...'
                  }
                  className="w-full bg-[#F5F5F7] focus:bg-white border border-transparent focus:border-[#0071E3] rounded-xl pl-8.5 pr-3 py-1.5 text-[12px] text-[#1D1D1F] placeholder:text-[#86868B] outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* Pilules de catégories (onglet Modèles) */}
          {activeTab === 'templates' && (
            <div className="px-4 pb-2.5 border-b border-black/[0.05] flex flex-wrap gap-1">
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
          )}

          <div className="flex-1 overflow-y-auto studio-scroll px-4 py-3 space-y-4">
            {/* 1. ONGLET MODÈLES */}
            {activeTab === 'templates' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredTemplates.map((tpl) => (
                    <CompactTemplateCard
                      key={tpl.id}
                      tpl={tpl}
                      onSelect={() => applyTemplate(tpl)}
                    />
                  ))}
                </div>

                {filteredTemplates.length === 0 && (
                  <p className="text-center text-[12px] text-[#86868B] py-6">
                    Aucun modèle ne correspond à votre recherche.
                  </p>
                )}

                <button
                  id="clear-canvas-btn"
                  type="button"
                  onClick={clearCanvas}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[12px] font-medium text-[#1D1D1F] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#86868B]" />
                  <span>Vider la page active</span>
                </button>
              </div>
            )}

            {/* 2. ONGLET STYLES & THÈMES EN 1 CLIC */}
            {activeTab === 'styles' && (
              <div className="space-y-3">
                <p className="text-[11.5px] text-[#86868B] leading-relaxed">
                  Appliquez instantanément une harmonie de couleurs et de polices à toute la page active.
                </p>

                <div className="space-y-2">
                  {DESIGN_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => applyTheme(theme)}
                      className="w-full p-3 rounded-2xl border border-black/[0.06] bg-white hover:border-[#0071E3] hover:shadow-xs flex items-center justify-between gap-3 transition-all cursor-pointer group"
                    >
                      <div className="min-w-0 text-left">
                        <div className="text-[12.5px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors">
                          {theme.name}
                        </div>
                        <div className="text-[10.5px] text-[#86868B] truncate mt-0.5">
                          {theme.headingFont} + {theme.bodyFont}
                        </div>
                      </div>

                      <div className="flex items-center -space-x-1.5 shrink-0">
                        {[
                          theme.background,
                          theme.surface,
                          theme.primary,
                          theme.secondary,
                        ].map((hex, i) => (
                          <span
                            key={i}
                            className="w-6 h-6 rounded-full ring-2 ring-white border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. ONGLET TEXTE + APERÇUS DE POLICES */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <button
                    id="add-heading-btn"
                    type="button"
                    onClick={() => addText('heading')}
                    className="w-full text-left px-4 py-3 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] transition-all cursor-pointer"
                  >
                    <span className="block text-[18px] font-bold tracking-tight text-[#1D1D1F]">
                      Ajouter un titre
                    </span>
                  </button>

                  <button
                    id="add-subheading-btn"
                    type="button"
                    onClick={() => addText('subheading')}
                    className="w-full text-left px-4 py-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] transition-all cursor-pointer"
                  >
                    <span className="block text-[14.5px] font-semibold text-[#1D1D1F]">
                      Ajouter un sous-titre
                    </span>
                  </button>

                  <button
                    id="add-body-btn"
                    type="button"
                    onClick={() => addText('body')}
                    className="w-full text-left px-4 py-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] transition-all cursor-pointer"
                  >
                    <span className="block text-[12.5px] font-normal text-[#1D1D1F]/80">
                      Ajouter un paragraphe
                    </span>
                  </button>
                </div>

                {/* Aperçus visuels des polices */}
                <div>
                  <div className="text-[11px] font-medium text-[#86868B] mb-2">
                    Caractères & Polices
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {FONT_OPTIONS.map((f) => {
                      const isActiveFont =
                        selectedElement?.type === 'text' &&
                        selectedElement.fontFamily === f.value
                      return (
                        <button
                          key={f.value}
                          type="button"
                          onClick={() => {
                            if (selectedElement?.type === 'text') {
                              updateElement(selectedElement.id, {
                                fontFamily: f.value,
                              })
                            } else {
                              addText('heading', f.value)
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            isActiveFont
                              ? 'border-[#0071E3] bg-[#0071E3]/6'
                              : 'border-black/[0.06] bg-white hover:bg-[#F5F5F7]'
                          }`}
                        >
                          <div
                            className="text-[20px] font-bold text-[#1D1D1F] leading-none"
                            style={{ fontFamily: f.value }}
                          >
                            Ag
                          </div>
                          <div className="text-[10px] text-[#86868B] mt-1.5 truncate">
                            {f.sample}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Duos typographiques */}
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#86868B] mb-2">
                    <Sparkles className="w-3 h-3" />
                    <span>Combinaisons prêtes à l’emploi</span>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => addTextPairing('modern')}
                      className="w-full text-left p-3 rounded-2xl border border-black/[0.06] bg-white hover:border-black/20 transition-all cursor-pointer"
                    >
                      <div className="text-[14px] font-bold tracking-tight text-[#1D1D1F]">
                        Studio Moderne
                      </div>
                      <div className="text-[11px] text-[#86868B]">
                        Clarté minimale & équilibre
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => addTextPairing('editorial')}
                      className="w-full text-left p-3 rounded-2xl border border-black/[0.06] bg-white hover:border-black/20 transition-all cursor-pointer"
                    >
                      <div className="text-[9.5px] font-semibold tracking-widest uppercase text-[#86868B]">
                        COLLECTION 2027
                      </div>
                      <div
                        className="text-[16px] font-bold italic text-[#1D1D1F]"
                        style={{ fontFamily: 'Playfair Display, serif' }}
                      >
                        L’art de la simplicité.
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. ONGLET ÉLÉMENTS (Lignes courbables, Flèches, Formes à coins arrondissables & Symboles) */}
            {activeTab === 'shapes' && (
              <div className="space-y-5">
                {!query && (
                  <>
                    {/* LIGNES COURBABLES & FLÈCHES REDIMENSIONNABLES */}
                    <div>
                      <div className="text-[11px] font-medium text-[#86868B] mb-2">
                        Lignes courbables & Flèches
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          id="add-line-btn"
                          type="button"
                          onClick={() => addShape('line')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <line x1="4" y1="14" x2="44" y2="14" stroke="#1D1D1F" strokeWidth="3.5" strokeLinecap="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Ligne
                          </span>
                        </button>

                        <button
                          id="add-curved-line-btn"
                          type="button"
                          onClick={() => addShape('curved-line')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <path d="M4 22 Q24 2 44 22" fill="none" stroke="#1D1D1F" strokeWidth="3.5" strokeLinecap="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Arc courbe
                          </span>
                        </button>

                        <button
                          id="add-dashed-line-btn"
                          type="button"
                          onClick={() => addShape('dashed-line')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <line x1="4" y1="14" x2="44" y2="14" stroke="#1D1D1F" strokeWidth="3.5" strokeDasharray="6 5" strokeLinecap="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Pointillés
                          </span>
                        </button>

                        <button
                          id="add-arrow-right-btn"
                          type="button"
                          onClick={() => addShape('arrow-right')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <path d="M5 14 L41 14 M32 6 L42 14 L32 22" fill="none" stroke="#0071E3" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Flèche →
                          </span>
                        </button>

                        <button
                          id="add-curved-arrow-btn"
                          type="button"
                          onClick={() => addShape('curved-arrow')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <path d="M5 22 Q24 2 42 19 M33 19 L42 19 L40 10" fill="none" stroke="#0071E3" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Flèche courbe
                          </span>
                        </button>

                        <button
                          id="add-double-arrow-btn"
                          type="button"
                          onClick={() => addShape('double-arrow')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <svg viewBox="0 0 48 28" className="w-10 h-6 group-hover:scale-105 transition-transform">
                            <path d="M7 14 L41 14 M14 7 L6 14 L14 21 M34 7 L42 14 L34 21" fill="none" stroke="#4F46E5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Double ↔
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* FORMES DE BASE & POLYGONES (COINS ARRONDISSABLES) */}
                    <div>
                      <div className="text-[11px] font-medium text-[#86868B] mb-2">
                        Formes & Polygones (coins arrondissables)
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          id="add-rect-btn"
                          type="button"
                          onClick={() => addShape('rect')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-7 h-7 bg-[#1D1D1F] group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Carré
                          </span>
                        </button>

                        <button
                          id="add-rounded-rect-btn"
                          type="button"
                          onClick={() => addShape('rounded-rect')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-8 h-7 rounded-lg bg-[#0071E3] group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Arrondi
                          </span>
                        </button>

                        <button
                          id="add-circle-btn"
                          type="button"
                          onClick={() => addShape('circle')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#0D9488] group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Cercle
                          </span>
                        </button>

                        <button
                          id="add-pill-btn"
                          type="button"
                          onClick={() => addShape('pill')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-9 h-4 my-1.5 rounded-full bg-[#1D1D1F] group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Capsule
                          </span>
                        </button>

                        <button
                          id="add-arch-btn"
                          type="button"
                          onClick={() => addShape('arch')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-6 h-7 rounded-t-full rounded-b-sm bg-[#EA580C] group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Arche
                          </span>
                        </button>

                        <button
                          id="add-frame-btn"
                          type="button"
                          onClick={() => addShape('frame')}
                          className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                        >
                          <div className="w-8 h-7 rounded-lg bg-white border border-[#D2D2D7] shadow-2xs group-hover:scale-105 transition-transform" />
                          <span className="text-[10px] font-medium text-[#1D1D1F]">
                            Carte
                          </span>
                        </button>

                        {POLYGON_CATALOG.map((polyItem) => (
                          <button
                            key={polyItem.kind}
                            id={`add-poly-${polyItem.kind}-btn`}
                            type="button"
                            onClick={() => addShape(polyItem.kind)}
                            className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                          >
                            <svg
                              viewBox="0 0 40 40"
                              className="w-7 h-7 group-hover:scale-105 transition-transform"
                            >
                              <path
                                d={buildRoundedPolygonPath(polyItem.kind, 40, 40, 2)}
                                fill={polyItem.defaultFill}
                              />
                            </svg>
                            <span className="text-[10px] font-medium text-[#1D1D1F] truncate w-full text-center">
                              {polyItem.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Stickers, Galets organiques & Icônes vectorielles */}
                <div>
                  <div className="text-[11px] font-medium text-[#86868B] mb-2">
                    Formes organiques & Icônes vectorielles
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {filteredStickers.map((stk) => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() => addSticker(stk)}
                        className="p-2.5 rounded-2xl bg-[#F5F5F7] hover:bg-[#EBEBF0] flex flex-col items-center gap-1.5 transition-all cursor-pointer group"
                      >
                        <svg
                          viewBox={`0 0 ${stk.viewBoxSize} ${stk.viewBoxSize}`}
                          className="w-7 h-7 group-hover:scale-110 transition-transform"
                        >
                          <path d={stk.data} fill={stk.defaultFill} />
                        </svg>
                        <span className="text-[10px] font-medium text-[#1D1D1F] truncate w-full text-center">
                          {stk.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. ONGLET ARRIÈRE-PLANS (Dégradés + Couleurs unies) */}
            {activeTab === 'backgrounds' && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-medium text-[#86868B] mb-2">
                    Dégradés lumineux
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {GRADIENT_PRESETS.map((grad) => (
                      <button
                        key={grad.id}
                        type="button"
                        onClick={() =>
                          setCanvasGradient({
                            enabled: true,
                            from: grad.from,
                            to: grad.to,
                            angle: grad.angle,
                          })
                        }
                        className="group rounded-2xl overflow-hidden border border-black/[0.06] bg-white hover:shadow-sm transition-all cursor-pointer text-left"
                      >
                        <div
                          className="h-16 w-full group-hover:scale-105 transition-transform"
                          style={{
                            background: `linear-gradient(${grad.angle}deg, ${grad.from}, ${grad.to})`,
                          }}
                        />
                        <div className="px-2.5 py-1.5 text-[11px] font-medium text-[#1D1D1F] truncate">
                          {grad.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-[#86868B] mb-2">
                    Couleurs unies
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setCanvasBackground(hex)}
                        style={{ backgroundColor: hex }}
                        title={hex}
                        className="h-11 rounded-xl ring-1 ring-black/10 hover:scale-105 transition-transform cursor-pointer"
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. ONGLET MÉDIAS / IMPORTER */}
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
                    Importer un média
                  </p>
                  <p className="text-[11px] text-[#86868B] mb-4">
                    PNG, JPG, WebP ou SVG depuis votre appareil
                  </p>
                  <button
                    id="upload-image-btn"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2 px-4 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-medium transition-colors cursor-pointer"
                  >
                    Parcourir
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
                      Vos imports ({uploadedAssets.length})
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
