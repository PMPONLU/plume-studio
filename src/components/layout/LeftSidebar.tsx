import {
  Circle,
  ImagePlus,
  LayoutTemplate,
  RectangleHorizontal,
  RotateCcw,
  Shapes,
  Square,
  Type,
  Upload,
} from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import {
  DESIGN_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { DesignTemplate, SidebarTab } from '../../types/editor'

const TABS: { id: SidebarTab; label: string; icon: typeof Type }[] = [
  { id: 'templates', label: 'Modèles', icon: LayoutTemplate },
  { id: 'text', label: 'Texte', icon: Type },
  { id: 'shapes', label: 'Formes', icon: Shapes },
  { id: 'uploads', label: 'Importer', icon: ImagePlus },
]

function TemplatePreviewArtwork({ tpl }: { tpl: DesignTemplate }) {
  // Calculer des dimensions proportionnelles fidèles au ratio du modèle
  const isLandscape = tpl.width > tpl.height
  const isStory = tpl.height > tpl.width * 1.4
  const isPoster = !isStory && tpl.height > tpl.width

  const aspectClass = isLandscape
    ? 'w-full aspect-[16/9]'
    : isStory
      ? 'w-[54%] mx-auto aspect-[9/16]'
      : isPoster
        ? 'w-[74%] mx-auto aspect-[4/5]'
        : 'w-[78%] mx-auto aspect-square'

  const isLightBg =
    tpl.canvasBackground.toUpperCase() === '#FFFFFF' ||
    tpl.canvasBackground.toUpperCase().startsWith('#F') ||
    tpl.canvasBackground.toUpperCase().startsWith('#E')

  return (
    <div className="w-full py-3 px-3 bg-slate-100/90 flex items-center justify-center relative overflow-hidden">
      <div
        className={`${aspectClass} rounded-lg shadow-sm border border-slate-900/10 relative overflow-hidden flex flex-col justify-between p-2.5 transition-transform duration-200 group-hover:scale-[1.03]`}
        style={{ backgroundColor: tpl.canvasBackground }}
      >
        {/* Formes décoratives miniatures évoquant la composition */}
        <div
          className="w-10 h-10 rounded-full absolute -right-2 -top-2 opacity-80"
          style={{ backgroundColor: tpl.accentColor }}
        />
        {tpl.secondaryColor && (
          <div
            className="w-14 h-5 rounded-md opacity-25"
            style={{ backgroundColor: tpl.secondaryColor }}
          />
        )}

        <div className="relative z-10 mt-auto">
          <span
            className="inline-block text-[9px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded mb-1 text-white"
            style={{ backgroundColor: tpl.accentColor }}
          >
            {tpl.categoryLabel}
          </span>
          <div
            className={`text-xs font-extrabold leading-tight truncate ${
              isLightBg ? 'text-slate-900' : 'text-white'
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
  const addText = useEditorStore((s) => s.addText)
  const addShape = useEditorStore((s) => s.addShape)
  const addImageFromDataUrl = useEditorStore((s) => s.addImageFromDataUrl)
  const uploadedAssets = useEditorStore((s) => s.uploadedAssets)
  const insertUploadedAsset = useEditorStore((s) => s.insertUploadedAsset)
  const applyTemplate = useEditorStore((s) => s.applyTemplate)
  const clearCanvas = useEditorStore((s) => s.clearCanvas)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const filteredTemplates = useMemo(
    () =>
      selectedCategory === 'all'
        ? DESIGN_TEMPLATES
        : DESIGN_TEMPLATES.filter((t) => t.category === selectedCategory),
    [selectedCategory],
  )

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError(
        'Veuillez sélectionner un fichier image valide (PNG, JPG, WebP, SVG).',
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
      className="flex h-full bg-white border-r border-slate-200 shrink-0 z-10 select-none"
    >
      {/* Rail de navigation par onglets */}
      <nav
        aria-label="Outils de création"
        className="w-[74px] bg-slate-50/80 border-r border-slate-200 py-3 px-1.5 flex flex-col items-center gap-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.9} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Contenu contextuel de l'onglet actif */}
      <div className="w-[292px] h-full flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 m-0">
            {activeTab === 'templates' && 'Galerie de Modèles'}
            {activeTab === 'text' && 'Typographie'}
            {activeTab === 'shapes' && 'Formes géométriques'}
            {activeTab === 'uploads' && 'Importer un média'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {activeTab === 'templates' &&
              'Présentations PPT, Posts & Stories Insta, Logos et Affiches.'}
            {activeTab === 'text' &&
              'Insérez un bloc texte puis double-cliquez pour éditer.'}
            {activeTab === 'shapes' &&
              'Cliquez sur une forme pour l’ajouter au plan de travail.'}
            {activeTab === 'uploads' &&
              'Importez vos images locales (PNG, JPG, SVG, WebP).'}
          </p>

          {/* Filtres de catégories dans l'onglet Modèles */}
          {activeTab === 'templates' && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {TEMPLATE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    id={`cat-filter-${cat.id}`}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-4 space-y-3">
          {/* ONGLET MODÈLES */}
          {activeTab === 'templates' && (
            <div className="space-y-3">
              {filteredTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  id={`template-${tpl.id}`}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="w-full text-left rounded-xl border border-slate-200 overflow-hidden bg-white hover:border-blue-500 hover:shadow-sm transition-all cursor-pointer group"
                >
                  <TemplatePreviewArtwork tpl={tpl} />
                  <div className="p-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                        {tpl.name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {tpl.subtitle}
                      </div>
                    </div>
                    <span className="shrink-0 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {tpl.width}×{tpl.height}
                    </span>
                  </div>
                </button>
              ))}

              <button
                id="clear-canvas-btn"
                type="button"
                onClick={clearCanvas}
                className="w-full py-2.5 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Vider le plan de travail</span>
              </button>
            </div>
          )}

          {/* ONGLET TEXTE */}
          {activeTab === 'text' && (
            <div className="space-y-2.5">
              <button
                id="add-heading-btn"
                type="button"
                onClick={() => addText('heading')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-300 transition-all cursor-pointer group"
              >
                <span className="block text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-blue-700">
                  Ajouter un titre
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  Plus Jakarta Sans • Titre principal
                </span>
              </button>

              <button
                id="add-subheading-btn"
                type="button"
                onClick={() => addText('subheading')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-300 transition-all cursor-pointer group"
              >
                <span className="block text-base font-bold text-slate-800 group-hover:text-blue-700">
                  Ajouter un sous-titre
                </span>
                <span className="block text-[11px] text-slate-500 mt-0.5">
                  Plus Jakarta Sans • Sous-titre
                </span>
              </button>

              <button
                id="add-body-btn"
                type="button"
                onClick={() => addText('body')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-300 transition-all cursor-pointer group"
              >
                <span className="block text-sm font-normal text-slate-700 group-hover:text-blue-700 leading-snug">
                  Ajouter un paragraphe de corps de texte
                </span>
                <span className="block text-[11px] text-slate-500 mt-1">
                  Inter • Corps de texte
                </span>
              </button>

              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-800 block mb-0.5">
                  Astuce d’édition rapide
                </strong>
                Double-cliquez directement sur n’importe quel texte du canevas ou modifiez-le dans le panneau de droite.
              </div>
            </div>
          )}

          {/* ONGLET FORMES */}
          {activeTab === 'shapes' && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                id="add-rect-btn"
                type="button"
                onClick={() => addShape('rect')}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/60 hover:border-blue-300 flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 bg-blue-600 group-hover:scale-105 transition-transform shadow-xs" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700 flex items-center gap-1">
                  <Square className="w-3.5 h-3.5" />
                  Rectangle
                </span>
              </button>

              <button
                id="add-rounded-rect-btn"
                type="button"
                onClick={() => addShape('rounded-rect')}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/60 hover:border-blue-300 flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
              >
                <div className="w-14 h-10 rounded-xl bg-blue-500 group-hover:scale-105 transition-transform shadow-xs" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700 text-center">
                  Coins arrondis
                </span>
              </button>

              <button
                id="add-circle-btn"
                type="button"
                onClick={() => addShape('circle')}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-teal-50/60 hover:border-teal-300 flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-full bg-teal-600 group-hover:scale-105 transition-transform shadow-xs" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-teal-700 flex items-center gap-1">
                  <Circle className="w-3.5 h-3.5" />
                  Cercle
                </span>
              </button>

              <button
                id="add-pill-btn"
                type="button"
                onClick={() => addShape('pill')}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-orange-50/60 hover:border-orange-300 flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer group"
              >
                <div className="w-16 h-7 rounded-full bg-orange-600 group-hover:scale-105 transition-transform shadow-xs" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-orange-700 flex items-center gap-1">
                  <RectangleHorizontal className="w-3.5 h-3.5" />
                  Pastille
                </span>
              </button>
            </div>
          )}

          {/* ONGLET IMPORTER UNE IMAGE */}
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
                className={`p-5 rounded-xl border-2 border-dashed text-center transition-all ${
                  isDraggingFile
                    ? 'border-blue-500 bg-blue-50/70'
                    : 'border-slate-300 bg-slate-50/60 hover:border-blue-400'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-2.5">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-800 mb-1">
                  Glissez-déposez une image ici
                </p>
                <p className="text-[11px] text-slate-500 mb-3">
                  PNG, JPG, WebP ou SVG depuis votre ordinateur
                </p>
                <button
                  id="upload-image-btn"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                >
                  Parcourir les fichiers
                </button>
              </div>

              {uploadError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {uploadError}
                </div>
              )}

              {uploadedAssets.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Images importées ({uploadedAssets.length})
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {uploadedAssets.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => insertUploadedAsset(asset)}
                        title={`Insérer ${asset.name}`}
                        className="group relative aspect-square rounded-lg border border-slate-200 overflow-hidden bg-slate-100 hover:border-blue-500 transition-all cursor-pointer"
                      >
                        <img
                          src={asset.src}
                          alt={asset.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 text-white text-[10px] px-1.5 py-0.5 truncate">
                          {asset.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
