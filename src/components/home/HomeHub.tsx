import {
  ArrowRight,
  Camera,
  Copy,
  Feather,
  FileText,
  FileUp,
  FolderKanban,
  Home,
  LayoutGrid,
  MonitorPlay,
  Plus,
  Presentation,
  Search,
  Smartphone,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react'
import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  DESIGN_TEMPLATES,
  FORMAT_PRESETS,
  TEMPLATE_CATEGORIES,
} from '../../constants/templates'
import { useEditorStore } from '../../store/useEditorStore'
import type { FormatPreset, TemplateCategory } from '../../types/editor'
import { ArtboardPreview } from '../common/ArtboardPreview'

function FormatIcon({
  category,
}: {
  category: Exclude<TemplateCategory, 'all'>
}) {
  if (category === 'presentation') return <Presentation className="w-4 h-4" />
  if (category === 'cv-document') return <FileText className="w-4 h-4" />
  if (category === 'social-square') return <Camera className="w-4 h-4" />
  if (category === 'story-vertical') return <Smartphone className="w-4 h-4" />
  if (category === 'logo') return <Sparkles className="w-3.5 h-3.5" />
  if (category === 'video-cover') return <Video className="w-4 h-4" />
  return <MonitorPlay className="w-4 h-4" />
}

/** Silhouette proportionnelle fidèle au ratio et à l'échelle de chaque format */
function FormatShapePreview({ fmt }: { fmt: FormatPreset }) {
  const maxBox = fmt.width <= 850 && fmt.height <= 850 ? 40 : 56
  const scale = Math.min(maxBox / fmt.width, maxBox / fmt.height)
  const w = Math.max(26, Math.round(fmt.width * scale))
  const h = Math.max(26, Math.round(fmt.height * scale))

  return (
    <div className="w-16 h-16 rounded-2xl bg-[#F5F5F7] group-hover:bg-[#EBEBF0] flex items-center justify-center transition-colors">
      <div
        style={{
          width: `${w}px`,
          height: `${h}px`,
          backgroundColor: fmt.accent,
        }}
        className="rounded-[8px] text-white flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-200"
      >
        <FormatIcon category={fmt.category} />
      </div>
    </div>
  )
}

export function HomeHub() {
  const savedProjects = useEditorStore((s) => s.savedProjects)
  const createBlankProject = useEditorStore((s) => s.createBlankProject)
  const startProjectFromTemplate = useEditorStore(
    (s) => s.startProjectFromTemplate,
  )
  const openSavedProject = useEditorStore((s) => s.openSavedProject)
  const deleteSavedProject = useEditorStore((s) => s.deleteSavedProject)
  const duplicateSavedProject = useEditorStore((s) => s.duplicateSavedProject)
  const importProjectJson = useEditorStore((s) => s.importProjectJson)
  const setAppView = useEditorStore((s) => s.setAppView)

  const [navSection, setNavSection] = useState<
    'discover' | 'projects' | 'templates'
  >('discover')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>('all')
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [customW, setCustomW] = useState(1080)
  const [customH, setCustomH] = useState(1080)

  const jsonInputRef = useRef<HTMLInputElement | null>(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredTemplates = useMemo(() => {
    return DESIGN_TEMPLATES.filter((t) => {
      const matchesCat =
        activeCategory === 'all' || t.category === activeCategory
      const matchesQuery =
        !normalizedQuery ||
        t.name.toLowerCase().includes(normalizedQuery) ||
        t.subtitle.toLowerCase().includes(normalizedQuery) ||
        t.categoryLabel.toLowerCase().includes(normalizedQuery)
      return matchesCat && matchesQuery
    })
  }, [activeCategory, normalizedQuery])

  const filteredProjects = useMemo(() => {
    if (!normalizedQuery) return savedProjects
    return savedProjects.filter((p) =>
      p.title.toLowerCase().includes(normalizedQuery),
    )
  }, [savedProjects, normalizedQuery])

  const handleImportJsonFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importProjectJson(reader.result)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div
      id="plume-home-hub"
      className="h-screen w-screen flex overflow-hidden bg-[#F5F5F7] text-[#1D1D1F] select-none"
    >
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportJsonFile}
        className="hidden"
      />

      {/* BARRE LATÉRALE GAUCHE DU HUB */}
      <aside className="w-[244px] bg-white/90 backdrop-blur-xl border-r border-black/[0.06] p-4 hidden md:flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <div className="w-8 h-8 rounded-[10px] bg-[#1D1D1F] text-white flex items-center justify-center shadow-xs">
              <Feather className="w-4 h-4" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="text-[15px] font-bold tracking-tight text-[#1D1D1F] m-0 leading-none">
                Plume
              </h1>
              <span className="text-[11px] text-[#86868B]">Studio Créatif</span>
            </div>
          </div>

          <button
            id="home-create-design-btn"
            type="button"
            onClick={() => createBlankProject(1080, 1080, 'Nouveau Design')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(0,113,227,0.28)] transition-all cursor-pointer active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Créer un design</span>
          </button>

          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => setNavSection('discover')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-[13px] font-medium transition-colors cursor-pointer ${
                navSection === 'discover'
                  ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                  : 'text-[#86868B] hover:bg-[#F5F5F7]/60 hover:text-[#1D1D1F]'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Accueil</span>
            </button>

            <button
              type="button"
              onClick={() => setNavSection('projects')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-[13px] font-medium transition-colors cursor-pointer ${
                navSection === 'projects'
                  ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                  : 'text-[#86868B] hover:bg-[#F5F5F7]/60 hover:text-[#1D1D1F]'
              }`}
            >
              <span className="flex items-center gap-3">
                <FolderKanban className="w-4 h-4" />
                <span>Mes projets</span>
              </span>
              {savedProjects.length > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-black/[0.06] text-[#1D1D1F] tabular-nums">
                  {savedProjects.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNavSection('templates')}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-[13px] font-medium transition-colors cursor-pointer ${
                navSection === 'templates'
                  ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                  : 'text-[#86868B] hover:bg-[#F5F5F7]/60 hover:text-[#1D1D1F]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Modèles</span>
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-black/[0.06] space-y-2">
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="w-full px-3 py-2 rounded-xl text-[12px] font-medium text-[#86868B] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] flex items-center gap-2.5 transition-colors cursor-pointer"
          >
            <FileUp className="w-4 h-4" />
            <span>Importer un projet (.json)</span>
          </button>
        </div>
      </aside>

      {/* CONTENU CENTRAL DU HUB */}
      <main className="flex-1 h-full overflow-y-auto studio-scroll">
        <div className="sticky top-0 z-20 bg-[#F5F5F7]/85 backdrop-blur-xl px-6 sm:px-10 py-4 flex items-center justify-between gap-4 border-b border-black/[0.04]">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="home-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un modèle (Pitch deck, Publication carrée, Logo, Story, Affiche...)"
              className="w-full bg-white border border-black/[0.06] focus:border-[#0071E3] rounded-full pl-10 pr-4 py-2 text-[13px] text-[#1D1D1F] placeholder:text-[#86868B] shadow-[0_2px_10px_rgba(0,0,0,0.02)] outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-black/[0.03] border border-black/[0.07] text-[12.5px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <span>Dimensions sur mesure</span>
            </button>

            <button
              id="open-studio-btn"
              type="button"
              onClick={() => setAppView('editor')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1D1D1F] hover:bg-[#333336] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              <span>Ouvrir l’éditeur</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-8 space-y-10">
          {/* HERO AVEC SILHOUETTES PROPORTIONNELLES PAR FORMAT */}
          {navSection === 'discover' && (
            <section className="rounded-3xl bg-white border border-black/[0.05] shadow-[0_8px_30px_rgba(0,0,0,0.03)] p-7 sm:p-9 text-center">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] m-0">
                Que souhaitez-vous créer aujourd’hui ?
              </h2>
              <p className="text-[13.5px] text-[#86868B] mt-2 max-w-lg mx-auto">
                Chaque format s’adapte exactement à ses vraies proportions : rectangle 16:9 pour les diapositives, carré 1:1 pour les publications, badge compact pour les logos et vertical 9:16 pour les stories.
              </p>

              <div className="mt-7 flex flex-wrap items-start justify-center gap-4 sm:gap-6">
                {FORMAT_PRESETS.map((fmt) => (
                  <button
                    key={fmt.id}
                    id={`quick-format-${fmt.id}`}
                    type="button"
                    onClick={() =>
                      createBlankProject(fmt.width, fmt.height, fmt.label)
                    }
                    className="group flex flex-col items-center gap-2 w-[96px] cursor-pointer"
                  >
                    <FormatShapePreview fmt={fmt} />
                    <div className="text-center">
                      <div className="text-[12px] font-semibold text-[#1D1D1F] leading-tight">
                        {fmt.shortLabel}
                      </div>
                      <div className="text-[10.5px] text-[#86868B] mt-0.5 tabular-nums">
                        {fmt.width}×{fmt.height}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* CRÉATIONS RÉCENTES À L'ÉCHELLE RÉELLE */}
          {(navSection === 'discover' || navSection === 'projects') &&
            filteredProjects.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[17px] font-bold tracking-tight text-[#1D1D1F] m-0">
                    Créations récentes
                  </h3>
                  <span className="text-[12px] text-[#86868B]">
                    Sauvegardé automatiquement
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredProjects.map((proj) => {
                    const firstPage = proj.pages[0]
                    return (
                      <div
                        key={proj.id}
                        onClick={() => openSavedProject(proj.id)}
                        className="group rounded-2xl bg-white border border-black/[0.06] overflow-hidden hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] transition-all cursor-pointer flex flex-col"
                      >
                        <div className="h-40 bg-[#EFEFF4] p-4 flex items-center justify-center relative overflow-hidden">
                          {firstPage && (
                            <ArtboardPreview
                              width={proj.canvasWidth}
                              height={proj.canvasHeight}
                              background={firstPage.canvasBackground}
                              gradient={firstPage.canvasGradient}
                              elements={firstPage.elements}
                              maxWidth={210}
                              maxHeight={126}
                              className="rounded-lg shadow-[0_4px_14px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] group-hover:scale-[1.04] transition-transform duration-300"
                            />
                          )}
                          <span className="absolute bottom-2.5 right-2.5 text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-black/65 text-white backdrop-blur-xs">
                            {proj.pages.length}{' '}
                            {proj.pages.length > 1 ? 'pages' : 'page'}
                          </span>
                        </div>

                        <div className="p-3.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[13px] font-semibold text-[#1D1D1F] truncate group-hover:text-[#0071E3] transition-colors">
                              {proj.title}
                            </div>
                            <div className="text-[11px] text-[#86868B] mt-0.5 tabular-nums">
                              {proj.canvasWidth} × {proj.canvasHeight} px
                            </div>
                          </div>

                          <div
                            className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => duplicateSavedProject(proj.id)}
                              title="Dupliquer le projet"
                              className="p-1.5 rounded-full text-[#86868B] hover:text-[#1D1D1F] hover:bg-[#F5F5F7] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteSavedProject(proj.id)}
                              title="Supprimer le projet"
                              className="p-1.5 rounded-full text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )}

          {navSection === 'projects' && filteredProjects.length === 0 && (
            <div className="rounded-3xl bg-white border border-black/[0.05] p-12 text-center">
              <p className="text-[14px] font-semibold text-[#1D1D1F]">
                Aucun projet enregistré pour le moment
              </p>
              <p className="text-[12.5px] text-[#86868B] mt-1 mb-5">
                Lancez-vous à partir d’un modèle ou d’un format vierge : vos créations apparaîtront automatiquement ici.
              </p>
              <button
                type="button"
                onClick={() => createBlankProject(1080, 1080, 'Nouveau Design')}
                className="px-5 py-2.5 rounded-full bg-[#0071E3] text-white text-[13px] font-medium cursor-pointer"
              >
                Créer mon premier design
              </button>
            </div>
          )}

          {/* GALERIE DE MODÈLES AVEC VRAIES PROPORTIONS (16:9, 1:1, Logo compact, 4:5, 9:16) */}
          {(navSection === 'discover' || navSection === 'templates') && (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h3 className="text-[17px] font-bold tracking-tight text-[#1D1D1F] m-0">
                  Modèles prêts à personnaliser
                </h3>

                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_CATEGORIES.map((cat) => {
                    const active = activeCategory === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1D1D1F] text-white'
                            : 'bg-white text-[#86868B] hover:text-[#1D1D1F] border border-black/[0.06]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    id={`home-tpl-${tpl.id}`}
                    type="button"
                    onClick={() => startProjectFromTemplate(tpl)}
                    className="group text-left rounded-2xl bg-white border border-black/[0.06] overflow-hidden hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] transition-all duration-200 cursor-pointer flex flex-col"
                  >
                    <div className="h-52 bg-[#EFEFF4] p-4 flex items-center justify-center relative overflow-hidden">
                      <ArtboardPreview
                        width={tpl.width}
                        height={tpl.height}
                        background={tpl.canvasBackground}
                        gradient={tpl.canvasGradient}
                        elements={tpl.elements}
                        maxWidth={268}
                        maxHeight={172}
                        className="rounded-lg shadow-[0_6px_20px_rgba(0,0,0,0.1)] ring-1 ring-black/[0.06] group-hover:scale-[1.04] transition-transform duration-300"
                      />
                      <span
                        className="absolute top-3 left-3 text-[9.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full text-white shadow-2xs"
                        style={{ backgroundColor: tpl.accentColor }}
                      >
                        {tpl.categoryLabel}
                      </span>
                      {tpl.additionalPages && tpl.additionalPages.length > 0 && (
                        <span className="absolute top-3 right-3 text-[9.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1D1D1F]/80 text-white backdrop-blur-xs">
                          {1 + tpl.additionalPages.length} slides
                        </span>
                      )}
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors truncate">
                          {tpl.name}
                        </div>
                        <div className="text-[11.5px] text-[#86868B] truncate mt-0.5">
                          {tpl.subtitle}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-[#86868B] bg-[#F5F5F7] px-2 py-0.5 rounded-md shrink-0 tabular-nums">
                        {tpl.width}×{tpl.height}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* MODALE DIMENSIONS SUR MESURE */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-black/[0.08] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[16px] font-bold text-[#1D1D1F] m-0">
              Dimensions sur mesure
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11.5px] font-medium text-[#86868B] block mb-1">
                  Largeur (px)
                </span>
                <input
                  type="number"
                  min={200}
                  max={4000}
                  value={customW}
                  onChange={(e) => setCustomW(Number(e.target.value) || 1080)}
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-[13px] font-semibold text-[#1D1D1F] outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </label>
              <label className="block">
                <span className="text-[11.5px] font-medium text-[#86868B] block mb-1">
                  Hauteur (px)
                </span>
                <input
                  type="number"
                  min={200}
                  max={4000}
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value) || 1080)}
                  className="w-full rounded-xl bg-[#F5F5F7] px-3 py-2 text-[13px] font-semibold text-[#1D1D1F] outline-none focus:ring-2 focus:ring-[#0071E3]"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 rounded-full text-[12.5px] font-medium text-[#86868B] hover:bg-[#F5F5F7] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCustomModal(false)
                  createBlankProject(customW, customH, 'Format Personnalisé')
                }}
                className="px-5 py-2 rounded-full bg-[#0071E3] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Créer le design
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
