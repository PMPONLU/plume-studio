import {
  ArrowRight,
  Camera,
  Copy,
  Feather,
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
import type { TemplateCategory } from '../../types/editor'

function FormatIcon({ category }: { category: Exclude<TemplateCategory, 'all'> }) {
  if (category === 'ppt') return <Presentation className="w-5 h-5" />
  if (category === 'insta-post') return <Camera className="w-5 h-5" />
  if (category === 'insta-story') return <Smartphone className="w-5 h-5" />
  if (category === 'logo') return <Sparkles className="w-5 h-5" />
  if (category === 'youtube') return <Video className="w-5 h-5" />
  return <MonitorPlay className="w-5 h-5" />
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

  const [navSection, setNavSection] = useState<'discover' | 'projects' | 'templates'>('discover')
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

      {/* BARRE LATÉRALE GAUCHE DU HUB (Inspiration Canva × Apple) */}
      <aside className="w-[244px] bg-white/90 backdrop-blur-xl border-r border-black/[0.06] p-4 hidden md:flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          {/* Logo Plume */}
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

          {/* Bouton principal + Créer un design */}
          <button
            id="home-create-design-btn"
            type="button"
            onClick={() => createBlankProject(1080, 1080, 'Nouveau Design')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-semibold flex items-center justify-center gap-2 shadow-[0_2px_8px_rgba(0,113,227,0.28)] transition-all cursor-pointer active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
            <span>Créer un design</span>
          </button>

          {/* Liens de navigation */}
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

        {/* Importer un fichier projet .plume.json */}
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
        {/* Barre supérieure avec Recherche et accès rapide Studio */}
        <div className="sticky top-0 z-20 bg-[#F5F5F7]/85 backdrop-blur-xl px-6 sm:px-10 py-4 flex items-center justify-between gap-4 border-b border-black/[0.04]">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="home-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un modèle (Pitch deck, Instagram, Logo, Story...)"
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
          {/* BANNIÈRE HERO ÉPURÉE + ICÔNES DE FORMATS CIRCULAIRES (Inspiration Canva × Apple) */}
          {navSection === 'discover' && (
            <section className="rounded-3xl bg-white border border-black/[0.05] shadow-[0_8px_30px_rgba(0,0,0,0.03)] p-7 sm:p-9 text-center">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F] m-0">
                Que souhaitez-vous créer aujourd’hui ?
              </h2>
              <p className="text-[13.5px] text-[#86868B] mt-2 max-w-lg mx-auto">
                Présentations, visuels sociaux, logos et affiches — avec la fluidité d’un studio créatif et la simplicité d’Apple.
              </p>

              {/* Rangée d'icônes circulaires de formats */}
              <div className="mt-7 flex flex-wrap items-start justify-center gap-4 sm:gap-7">
                {FORMAT_PRESETS.map((fmt) => (
                  <button
                    key={fmt.id}
                    id={`quick-format-${fmt.id}`}
                    type="button"
                    onClick={() =>
                      createBlankProject(fmt.width, fmt.height, fmt.label)
                    }
                    className="group flex flex-col items-center gap-2 w-[88px] cursor-pointer"
                  >
                    <div
                      className="w-13 h-13 rounded-full flex items-center justify-center text-white shadow-sm group-hover:scale-110 group-hover:shadow-md transition-all duration-200"
                      style={{ backgroundColor: fmt.accent }}
                    >
                      <FormatIcon category={fmt.category} />
                    </div>
                    <div className="text-center">
                      <div className="text-[12px] font-semibold text-[#1D1D1F] leading-tight">
                        {fmt.shortLabel}
                      </div>
                      <div className="text-[10.5px] text-[#86868B] mt-0.5">
                        {fmt.width}×{fmt.height}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* SECTION PROJETS RÉCENTS (Sauvegarde automatique localStorage) */}
          {(navSection === 'discover' || navSection === 'projects') &&
            filteredProjects.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[17px] font-bold tracking-tight text-[#1D1D1F] m-0">
                     Créations récentes
                  </h3>
                  <span className="text-[12px] text-[#86868B]">
                    Sauvegardé automatiquement dans votre navigateur
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredProjects.map((proj) => (
                    <div
                      key={proj.id}
                      onClick={() => openSavedProject(proj.id)}
                      className="group rounded-2xl bg-white border border-black/[0.06] overflow-hidden hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] transition-all cursor-pointer flex flex-col"
                    >
                      <div className="h-36 bg-[#EFEFF4] p-4 flex items-center justify-center relative">
                        <div
                          className="w-28 h-24 rounded-xl shadow-sm ring-1 ring-black/[0.06] flex flex-col justify-between p-2.5 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: proj.previewBackground }}
                        >
                          <div
                            className="w-6 h-6 rounded-full self-end opacity-85"
                            style={{ backgroundColor: proj.previewAccent }}
                          />
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/70 text-white w-fit">
                            {proj.pages.length}{' '}
                            {proj.pages.length > 1 ? 'pages' : 'page'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[#1D1D1F] truncate group-hover:text-[#0071E3] transition-colors">
                            {proj.title}
                          </div>
                          <div className="text-[11px] text-[#86868B] mt-0.5">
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
                  ))}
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

          {/* GALERIE DE MODÈLES PRÊTS À L'EMPLOI */}
          {(navSection === 'discover' || navSection === 'templates') && (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h3 className="text-[17px] font-bold tracking-tight text-[#1D1D1F] m-0">
                  Modèles prêts à personnaliser
                </h3>

                {/* Filtres par catégorie */}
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
                {filteredTemplates.map((tpl) => {
                  const isLight =
                    tpl.canvasBackground.toUpperCase() === '#FFFFFF' ||
                    tpl.canvasBackground.toUpperCase().startsWith('#F') ||
                    tpl.canvasBackground.toUpperCase().startsWith('#E')

                  return (
                    <button
                      key={tpl.id}
                      id={`home-tpl-${tpl.id}`}
                      type="button"
                      onClick={() => startProjectFromTemplate(tpl)}
                      className="group text-left rounded-2xl bg-white border border-black/[0.06] overflow-hidden hover:shadow-[0_12px_32px_rgba(0,0,0,0.07)] transition-all duration-200 cursor-pointer flex flex-col"
                    >
                      <div className="h-44 bg-[#EFEFF4] p-4 flex items-center justify-center relative overflow-hidden">
                        <div
                          className="w-full max-w-[230px] h-full rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.09)] ring-1 ring-black/[0.05] p-3.5 flex flex-col justify-between relative overflow-hidden group-hover:scale-[1.03] transition-transform duration-300"
                          style={{
                            background: tpl.canvasGradient?.enabled
                              ? `linear-gradient(${tpl.canvasGradient.angle}deg, ${tpl.canvasGradient.from}, ${tpl.canvasGradient.to})`
                              : tpl.canvasBackground,
                          }}
                        >
                          <div
                            className="w-12 h-12 rounded-full absolute -right-3 -top-3 opacity-85"
                            style={{ backgroundColor: tpl.accentColor }}
                          />
                          <span
                            className="text-[9.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full text-white w-fit relative z-10"
                            style={{ backgroundColor: tpl.accentColor }}
                          >
                            {tpl.categoryLabel}
                          </span>
                          <div
                            className={`text-[14px] font-extrabold tracking-tight relative z-10 truncate ${
                              isLight ? 'text-[#1D1D1F]' : 'text-white'
                            }`}
                          >
                            {tpl.previewHeadline}
                          </div>
                        </div>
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
                        <span className="text-[11px] font-mono text-[#86868B] bg-[#F5F5F7] px-2 py-0.5 rounded-md shrink-0">
                          {tpl.width}×{tpl.height}
                        </span>
                      </div>
                    </button>
                  )
                })}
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
