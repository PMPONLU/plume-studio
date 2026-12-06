import type {
  CanvasElement,
  CanvasPage,
  CircleElement,
  DesignTemplate,
  FontStyle,
  FontWeight,
  ImageElement,
  LineElement,
  PathElement,
  PolygonElement,
  PolygonKind,
  RectElement,
  TextAlign,
  TextElement,
} from '../types/editor'

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`
}

/**
 * Génère un portrait illustré vectoriel 100 % original (aucune photo réelle).
 */
function createAvatarSvg(opts: {
  bg: string
  skin: string
  hair: string
  outfit: string
  collar?: string
  glasses?: boolean
  longHair?: boolean
  circleMask?: boolean
}): string {
  const {
    bg,
    skin,
    hair,
    outfit,
    collar = '#FFFFFF',
    glasses = false,
    longHair = false,
    circleMask = true,
  } = opts

  const clipDef = circleMask
    ? `<defs><clipPath id="c"><circle cx="120" cy="120" r="118"/></clipPath></defs>`
    : `<defs><clipPath id="c"><rect x="0" y="0" width="240" height="280" rx="8"/></clipPath></defs>`

  const h = circleMask ? 240 : 280
  const backHair = longHair
    ? `<path d="M64 95 C58 145 62 195 72 222 L168 222 C178 195 182 145 176 95 Z" fill="${hair}"/>`
    : ''
  const topHair = longHair
    ? `<path d="M68 102 C68 54 172 54 172 102 C156 80 132 76 116 82 C96 88 80 92 68 102 Z" fill="${hair}"/>`
    : `<path d="M74 98 C72 56 168 54 166 98 C154 78 102 74 74 98 Z" fill="${hair}"/>`
  const specs = glasses
    ? `<g stroke="#1E293B" stroke-width="3.2" fill="none">
         <rect x="88" y="102" width="26" height="19" rx="6"/>
         <rect x="126" y="102" width="26" height="19" rx="6"/>
         <line x1="114" y1="110" x2="126" y2="110"/>
       </g>`
    : ''

  return svgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 ${h}">
      ${clipDef}
      <g clip-path="url(#c)">
        <rect width="240" height="${h}" fill="${bg}"/>
        ${backHair}
        <path d="M36 ${h} C44 178 78 166 120 166 C162 166 196 178 204 ${h} Z" fill="${outfit}"/>
        <path d="M96 168 L120 198 L144 168 Z" fill="${collar}"/>
        <rect x="106" y="142" width="28" height="34" rx="12" fill="${skin}"/>
        <ellipse cx="120" cy="112" rx="44" ry="50" fill="${skin}"/>
        ${topHair}
        <circle cx="103" cy="112" r="4" fill="#1E293B"/>
        <circle cx="137" cy="112" r="4" fill="#1E293B"/>
        <path d="M107 134 Q120 143 133 134" stroke="#7C2D12" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        ${specs}
      </g>
    </svg>
  `)
}

const ORGANIC_CORNER_TL = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 640">
    <defs>
      <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#10B981"/>
        <stop offset="52%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="#4F46E5"/>
      </linearGradient>
      <linearGradient id="g2" x1="0%" y1="100%" x2="90%" y2="0%">
        <stop offset="0%" stop-color="#34D399"/>
        <stop offset="100%" stop-color="#0EA5E9"/>
      </linearGradient>
    </defs>
    <path d="M0 0 L720 0 C610 115 470 135 395 255 C320 375 265 510 0 615 Z" fill="url(#g1)"/>
    <path d="M0 0 L430 0 C370 115 320 185 215 245 C110 305 55 395 0 475 Z" fill="url(#g2)" opacity="0.88"/>
  </svg>
`)

const ORGANIC_CORNER_BR = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 640">
    <defs>
      <linearGradient id="gb1" x1="100%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stop-color="#10B981"/>
        <stop offset="55%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="#4F46E5"/>
      </linearGradient>
      <linearGradient id="gb2" x1="100%" y1="0%" x2="10%" y2="100%">
        <stop offset="0%" stop-color="#34D399"/>
        <stop offset="100%" stop-color="#14B8A6"/>
      </linearGradient>
    </defs>
    <path d="M760 640 L40 640 C150 525 290 505 365 385 C440 265 495 130 760 25 Z" fill="url(#gb1)"/>
    <path d="M760 640 L330 640 C390 525 440 455 545 395 C650 335 705 245 760 165 Z" fill="url(#gb2)" opacity="0.88"/>
  </svg>
`)

const ORGANIC_PEBBLE_BADGE = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 540">
    <defs>
      <linearGradient id="pb" x1="15%" y1="5%" x2="85%" y2="95%">
        <stop offset="0%" stop-color="#6366F1"/>
        <stop offset="52%" stop-color="#0EA5E9"/>
        <stop offset="100%" stop-color="#34D399"/>
      </linearGradient>
    </defs>
    <path d="M295 26 C425 32 528 168 516 312 C504 456 364 522 226 512 C88 502 24 388 34 248 C44 108 165 20 295 26 Z" fill="url(#pb)"/>
  </svg>
`)

const AUDITORIUM_SCENE_SVG = svgDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 1080">
    <defs>
      <linearGradient id="wall" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F6F1E7"/>
        <stop offset="100%" stop-color="#E6DEC8"/>
      </linearGradient>
    </defs>
    <rect width="840" height="1080" fill="url(#wall)"/>
    <rect x="0" y="540" width="840" height="540" fill="#D5CCB8"/>
    <circle cx="670" cy="240" r="118" fill="#27272A"/>
    <circle cx="670" cy="240" r="96" fill="none" stroke="#F59E0B" stroke-width="3" opacity="0.7"/>
    <text x="670" y="232" text-anchor="middle" fill="#FAF7F2" font-family="sans-serif" font-size="24" font-weight="bold">FORUM</text>
    <text x="670" y="264" text-anchor="middle" fill="#FDE68A" font-family="sans-serif" font-size="18">BORÉAL</text>
    <rect x="110" y="340" width="260" height="165" rx="10" fill="#1E293B"/>
    <rect x="126" y="356" width="228" height="133" rx="6" fill="#38BDF8" opacity="0.32"/>
    <ellipse cx="445" cy="485" rx="54" ry="26" fill="#64748B"/>
    <path d="M430 465 C410 380 420 310 445 270 C460 320 472 390 460 465 Z" fill="#15803D"/>
    <path d="M445 465 C465 395 495 340 520 315 C505 375 480 425 458 465 Z" fill="#16A34A"/>
    <g fill="#334155">
      <circle cx="180" cy="700" r="42"/><rect x="122" y="750" width="116" height="130" rx="28"/>
      <circle cx="420" cy="690" r="44"/><rect x="360" y="742" width="120" height="135" rx="28" fill="#7C2D12"/>
      <circle cx="655" cy="705" r="42"/><rect x="598" y="755" width="116" height="130" rx="28" fill="#1E1B4B"/>
      <circle cx="290" cy="905" r="52" fill="#1F2937"/><rect x="215" y="965" width="150" height="130" rx="34" fill="#111827"/>
      <circle cx="555" cy="915" r="52" fill="#292524"/><rect x="480" y="975" width="150" height="130" rx="34" fill="#3F3F46"/>
    </g>
  </svg>
`)

function r(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  opts: Partial<Omit<RectElement, 'id' | 'type' | 'name' | 'x' | 'y' | 'width' | 'height' | 'fill'>> = {},
): RectElement {
  return {
    id,
    type: 'rect',
    name,
    x,
    y,
    width,
    height,
    fill,
    cornerRadius: opts.cornerRadius ?? 0,
    rotation: opts.rotation ?? 0,
    opacity: opts.opacity ?? 1,
    stroke: opts.stroke,
    strokeWidth: opts.strokeWidth,
    shadowEnabled: opts.shadowEnabled,
    shadowColor: opts.shadowColor,
    shadowBlur: opts.shadowBlur,
    shadowOffsetY: opts.shadowOffsetY,
  }
}

function c(
  id: string,
  name: string,
  x: number,
  y: number,
  radius: number,
  fill: string,
  opts: Partial<Omit<CircleElement, 'id' | 'type' | 'name' | 'x' | 'y' | 'radius' | 'width' | 'height' | 'fill'>> = {},
): CircleElement {
  return {
    id,
    type: 'circle',
    name,
    x,
    y,
    radius,
    width: radius * 2,
    height: radius * 2,
    fill,
    rotation: opts.rotation ?? 0,
    opacity: opts.opacity ?? 1,
    stroke: opts.stroke,
    strokeWidth: opts.strokeWidth,
  }
}

function t(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  text: string,
  fontSize: number,
  fill: string,
  opts: {
    fontFamily?: string
    fontWeight?: FontWeight
    fontStyle?: FontStyle
    align?: TextAlign
    lineHeight?: number
    opacity?: number
  } = {},
): TextElement {
  return {
    id,
    type: 'text',
    name,
    x,
    y,
    width,
    height,
    text,
    fontSize,
    fill,
    fontFamily: opts.fontFamily ?? 'Plus Jakarta Sans',
    fontWeight: opts.fontWeight ?? 'bold',
    fontStyle: opts.fontStyle ?? 'normal',
    align: opts.align ?? 'left',
    lineHeight: opts.lineHeight ?? 1.25,
    opacity: opts.opacity ?? 1,
    rotation: 0,
  }
}

function img(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  src: string,
  cornerRadius = 0,
): ImageElement {
  return {
    id,
    type: 'image',
    name,
    x,
    y,
    width,
    height,
    src,
    cornerRadius,
    rotation: 0,
    opacity: 1,
    fill: '#FFFFFF',
  }
}

function poly(
  id: string,
  name: string,
  polygonKind: PolygonKind,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  cornerRadius = 0,
): PolygonElement {
  return {
    id,
    type: 'polygon',
    name,
    polygonKind,
    x,
    y,
    width,
    height,
    fill,
    cornerRadius,
    rotation: 0,
    opacity: 1,
  }
}

function ln(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  opts: Partial<Pick<LineElement, 'lineThickness' | 'curve' | 'arrowStart' | 'arrowEnd' | 'arrowSize' | 'dashStyle' | 'rotation'>> = {},
): LineElement {
  return {
    id,
    type: 'line',
    name,
    x,
    y,
    width,
    height,
    fill,
    rotation: opts.rotation ?? 0,
    opacity: 1,
    lineThickness: opts.lineThickness ?? 4,
    curve: opts.curve ?? 0,
    arrowStart: opts.arrowStart ?? false,
    arrowEnd: opts.arrowEnd ?? false,
    arrowSize: opts.arrowSize ?? 22,
    dashStyle: opts.dashStyle ?? 'solid',
  }
}

function pth(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  data: string,
  fill: string,
  viewBoxSize = 100,
): PathElement {
  return {
    id,
    type: 'path',
    name,
    x,
    y,
    width,
    height,
    data,
    viewBoxSize,
    fill,
    rotation: 0,
    opacity: 1,
  }
}

function extraSlide(
  title: string,
  canvasBackground: string,
  elements: CanvasElement[],
  canvasGradient?: CanvasPage['canvasGradient'],
): Omit<CanvasPage, 'id'> {
  return { title, canvasBackground, canvasGradient, elements }
}

// 10 profils fictifs illustrés pour la slide Équipe
const TEAM_PROFILES = [
  { name: 'Léo Vallon', role: 'Coordination', bg: '#647D8C', skin: '#F4C7AB', hair: '#3B2314', outfit: '#1E3A8A' },
  { name: 'Yanis Morel', role: 'Études terrain', bg: '#647D8C', skin: '#EAB696', hair: '#5C3A21', outfit: '#475569' },
  { name: 'Sami Benali', role: 'Partenariats', bg: '#647D8C', skin: '#D99B78', hair: '#1C1917', outfit: '#0F766E' },
  { name: 'Hugo Delmas', role: 'Budget & KPI', bg: '#647D8C', skin: '#F5CBA7', hair: '#4A3728', outfit: '#10B981' },
  { name: 'Malo Garnier', role: 'Contenus', bg: '#647D8C', skin: '#E6B08E', hair: '#1E293B', outfit: '#334155' },
  { name: 'Inès Diallo', role: 'Stratégie', bg: '#647D8C', skin: '#A96E4B', hair: '#18181B', outfit: '#4F46E5', longHair: true },
  { name: 'Clara Aubert', role: 'Design UX', bg: '#647D8C', skin: '#F4C7AB', hair: '#27272A', outfit: '#7C2D12', longHair: true, glasses: true },
  { name: 'Nora Lemaire', role: 'Communication', bg: '#647D8C', skin: '#ECC09E', hair: '#1F2937', outfit: '#1E1B4B', longHair: true },
  { name: 'Éva Marchand', role: 'Événementiel', bg: '#647D8C', skin: '#E8B896', hair: '#3F2A1D', outfit: '#065F46', longHair: true },
  { name: 'Lucas Perrin', role: 'Médias sociaux', bg: '#647D8C', skin: '#D79E7B', hair: '#111827', outfit: '#1E293B' },
]

function buildTeamSlideElements(): CanvasElement[] {
  const els: CanvasElement[] = [
    // Cadre extérieur dégradé simulé par fond + carte intérieure blanche nette
    r('org2-card', 'Intérieur blanc encadré', 38, 38, 1844, 1004, '#FFFFFF', { cornerRadius: 8 }),
    t('org2-title', 'Titre équipe', 360, 112, 1200, 110, 'COLLECTIF BORÉAL', 88, '#4F46E5', {
      fontFamily: 'Plus Jakarta Sans',
      align: 'center',
      lineHeight: 1.05,
    }),
  ]

  TEAM_PROFILES.forEach((member, idx) => {
    const row = Math.floor(idx / 5)
    const col = idx % 5
    const x = 128 + col * 344
    const y = 278 + row * 355
    els.push(
      img(
        `org2-av-${idx}`,
        `Portrait ${member.name}`,
        x,
        y,
        260,
        260,
        createAvatarSvg({
          bg: member.bg,
          skin: member.skin,
          hair: member.hair,
          outfit: member.outfit,
          longHair: member.longHair,
          glasses: member.glasses,
        }),
        130,
      ),
      t(`org2-nm-${idx}`, `Nom ${member.name}`, x - 10, y + 270, 280, 32, member.name, 22, '#1E293B', {
        fontFamily: 'Plus Jakarta Sans',
        align: 'center',
      }),
      t(`org2-rl-${idx}`, `Rôle ${member.name}`, x - 10, y + 298, 280, 28, member.role, 17, '#64748B', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'center',
      }),
    )
  })

  return els
}

// ═══════════════════════════════════════════════════════════════════════════
// NOUVEAU DECK PRÉSENTATION 16:9 : STRATÉGIE, SWOT & PERSONAS (5 SLIDES)
// ═══════════════════════════════════════════════════════════════════════════

export const ORGANIC_STRATEGY_DECK: DesignTemplate = {
  id: 'deck-strategie-organique',
  name: 'Stratégie & SWOT — Organique',
  subtitle: 'Deck 5 slides • Équipe, matrice SWOT, personas B2B/B2C & plan',
  category: 'presentation',
  categoryLabel: 'Slide 16:9',
  width: 1920,
  height: 1080,
  canvasBackground: '#FFFFFF',
  accentColor: '#4F46E5',
  secondaryColor: '#10B981',
  previewHeadline: 'STRATÉGIE',
  elements: [
    img('org1-wave-tl', 'Vague organique haut-gauche', 0, 0, 740, 620, ORGANIC_CORNER_TL),
    img('org1-wave-br', 'Vague organique bas-droite', 1180, 460, 740, 620, ORGANIC_CORNER_BR),
    t('org1-title', 'Titre principal', 460, 485, 760, 110, 'SEMAINE INNOVATION', 74, '#27272A', {
      fontFamily: 'Space Grotesk',
      align: 'right',
      lineHeight: 1.05,
    }),
    t('org1-group', 'Sous-titre atelier', 1245, 524, 340, 56, 'ATELIER 04', 36, '#3F3F46', {
      fontFamily: 'Inter',
      fontWeight: 'normal',
      align: 'left',
    }),
    ln('org1-arc', 'Arc décoratif subtil', 690, 620, 540, 80, '#10B981', {
      curve: -42,
      lineThickness: 4,
      arrowEnd: true,
      arrowSize: 20,
    }),
  ],
  additionalPages: [
    // Slide 2 : Équipe illustrée (10 profils fictifs)
    extraSlide('Équipe Projet', '#4F46E5', buildTeamSlideElements(), {
      enabled: true,
      from: '#7C3AED',
      to: '#10B981',
      angle: 0,
    }),

    // Slide 3 : Matrice SWOT (cas fictif L'Arche Boréale à Nantes)
    extraSlide('Diagnostic SWOT', '#311B56', [
      img('org3-badge', 'Galet organique SWOT', 835, 36, 250, 115, ORGANIC_PEBBLE_BADGE),
      t('org3-swot-tag', 'Badge SWOT', 835, 68, 250, 52, 'DIAGNOSTIC SWOT', 24, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      // Croix centrale blanche
      r('org3-vline', 'Axe vertical SWOT', 958, 185, 4, 815, '#FFFFFF', { opacity: 0.9 }),
      r('org3-hline', 'Axe horizontal SWOT', 260, 575, 1400, 4, '#FFFFFF', { opacity: 0.9 }),

      // Quadrant 1 : FORCES
      t('org3-f-h', 'Titre Forces', 200, 175, 680, 44, 'FORCES', 32, '#34D399', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      t(
        'org3-f-b',
        'Liste Forces',
        155,
        240,
        750,
        300,
        '• Architecture éco-conçue emblématique au cœur de Nantes\n• Réseau actif d’entreprises partenaires et d’écoles créatives\n• Offre de restauration locale intégrée lors des séminaires\n• Modularité complète des espaces de conférence (20 à 350 places)\n• Accompagnement sur mesure des équipes organisatrices',
        26,
        '#FFFFFF',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),

      // Quadrant 2 : FAIBLESSES
      t('org3-w-h', 'Titre Faiblesses', 1040, 175, 680, 44, 'FAIBLESSES', 32, '#FBBF24', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      t(
        'org3-w-b',
        'Liste Faiblesses',
        1015,
        240,
        760,
        300,
        '• Positionnement tarifaire élevé pour les jeunes collectifs et étudiants\n• Parcours de réservation en ligne encore trop complexe\n• Stationnement limité aux abords immédiats en heure de pointe\n• Visibilité moindre de l’offre événementielle face à l’espace coworking',
        26,
        '#FFFFFF',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),

      // Quadrant 3 : OPPORTUNITÉS
      t('org3-o-h', 'Titre Opportunités', 200, 610, 680, 44, 'OPPORTUNITÉS', 32, '#38BDF8', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      t(
        'org3-o-b',
        'Liste Opportunités',
        155,
        675,
        750,
        290,
        '• Nouveaux partenariats avec les acteurs économiques régionaux\n• Essor marqué de l’entrepreneuriat responsable et hybride\n• Demande croissante pour des formats bien-être et ateliers créatifs en équipe',
        26,
        '#FFFFFF',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),

      // Quadrant 4 : MENACES
      t('org3-t-h', 'Titre Menaces', 1040, 610, 680, 44, 'MENACES', 32, '#FB7185', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      t(
        'org3-t-b',
        'Liste Menaces',
        1015,
        675,
        760,
        290,
        '• Ouverture de nouveaux tiers-lieux concurrents en périphérie\n• Arbitrages budgétaires plus stricts sur les événements annuels\n• Évolution rapide des attentes techniques (hybride, captation live)',
        26,
        '#FFFFFF',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),
    ]),

    // Slide 4 : Cibles & Personas B2B / B2C (profils 100 % fictifs & illustrés)
    extraSlide('Personas B2B & B2C', '#311B56', [
      // Formes organiques vert menthe en bas à gauche et à droite
      pth(
        'org4-wave-l',
        'Arche menthe B2B',
        0,
        670,
        820,
        410,
        'M0 0 L480 0 C670 30 790 190 820 410 L0 410 Z',
        '#6EE7B7',
        820,
      ),
      pth(
        'org4-wave-r',
        'Arche menthe B2C',
        1100,
        670,
        820,
        410,
        'M340 0 L820 0 L820 410 L0 410 C30 190 150 30 340 0 Z',
        '#6EE7B7',
        820,
      ),
      t('org4-b2b-lbl', 'En-tête B2B', 160, 72, 420, 64, 'B2B', 58, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      t('org4-b2c-lbl', 'En-tête B2C', 1340, 72, 420, 64, 'B2C', 58, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),

      // Médaillon B2B
      c('org4-ring-l', 'Anneau crème B2B', 370, 445, 275, '#F6F5DF'),
      img(
        'org4-av-l',
        'Portrait Claire (B2B)',
        130,
        205,
        480,
        480,
        createAvatarSvg({
          bg: '#E2E8F0',
          skin: '#F4C7AB',
          hair: '#B45309',
          outfit: '#64748B',
          longHair: true,
        }),
        240,
      ),

      // Médaillon B2C
      c('org4-ring-r', 'Anneau crème B2C', 1550, 445, 275, '#F6F5DF'),
      img(
        'org4-av-r',
        'Portrait Romain (B2C)',
        1310,
        205,
        480,
        480,
        createAvatarSvg({
          bg: '#DBEAFE',
          skin: '#ECC09E',
          hair: '#292524',
          outfit: '#2563EB',
          glasses: true,
        }),
        240,
      ),

      // Flèche courbe reliant l'écosystème B2B ↔ B2C
      ln('org4-bridge', 'Lien écosystème B2B-B2C', 740, 410, 440, 100, '#34D399', {
        curve: 55,
        lineThickness: 4,
        arrowStart: true,
        arrowEnd: true,
        arrowSize: 22,
        dashStyle: 'dashed',
      }),

      // Infos Persona B2B (fictif)
      t('org4-p1-n', 'Nom Persona B2B', 64, 780, 680, 56, 'CLAIRE, 44 ANS', 48, '#111827', {
        fontFamily: 'Space Grotesk',
      }),
      t('org4-p1-r', 'Rôle Persona B2B', 66, 842, 680, 36, 'DIRECTRICE RH CHEZ GROUPE ALTIUS', 24, '#1E293B', {
        fontFamily: 'Inter',
      }),
      r('org4-t1-a', 'Tag 1 B2B', 140, 922, 185, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t1-at', 'Texte Tag 1 B2B', 140, 938, 185, 30, 'STRUCTURÉE', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),
      r('org4-t1-b', 'Tag 2 B2B', 340, 922, 200, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t1-bt', 'Texte Tag 2 B2B', 340, 938, 200, 30, 'BIENVEILLANTE', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),
      r('org4-t1-c', 'Tag 3 B2B', 555, 922, 175, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t1-ct', 'Texte Tag 3 B2B', 555, 938, 175, 30, 'CRÉATIVE', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),

      // Infos Persona B2C (fictif)
      t('org4-p2-n', 'Nom Persona B2C', 1290, 780, 580, 56, 'ROMAIN, 27 ANS', 48, '#111827', {
        fontFamily: 'Space Grotesk',
      }),
      t('org4-p2-r', 'Rôle Persona B2C', 1292, 842, 580, 36, 'FONDATEUR INDÉPENDANT À NANTES', 24, '#1E293B', {
        fontFamily: 'Inter',
      }),
      r('org4-t2-a', 'Tag 1 B2C', 1190, 922, 185, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t2-at', 'Texte Tag 1 B2C', 1190, 938, 185, 30, 'AUDACIEUX', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),
      r('org4-t2-b', 'Tag 2 B2C', 1390, 922, 185, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t2-bt', 'Texte Tag 2 B2C', 1390, 938, 185, 30, 'INNOVANT', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),
      r('org4-t2-c', 'Tag 3 B2C', 1590, 922, 175, 58, '#FFFFFF', { cornerRadius: 24 }),
      t('org4-t2-ct', 'Texte Tag 3 B2C', 1590, 938, 175, 30, 'CURIEUX', 20, '#311B56', { fontFamily: 'Space Grotesk', align: 'center' }),
    ]),

    // Slide 5 : Plan d'action 01–04 avec scène illustrée
    extraSlide('Plan d’Action 01–04', '#311B56', [
      img('org5-scene', 'Illustration conférence Forum Boréal', 0, 0, 840, 1080, AUDITORIUM_SCENE_SVG),
      t('org5-n1', '01', 900, 210, 90, 56, '01', 46, '#34D399', { fontFamily: 'Space Grotesk' }),
      t('org5-t1', 'Axe 01', 1030, 212, 800, 56, 'PILOTAGE & OPTIMISATION CONTINUE', 40, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('org5-n2', '02', 900, 425, 90, 56, '02', 46, '#34D399', { fontFamily: 'Space Grotesk' }),
      t('org5-t2', 'Axe 02', 1030, 427, 800, 56, 'ANIMATION DE LA COMMUNAUTÉ', 40, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('org5-n3', '03', 900, 640, 90, 56, '03', 46, '#34D399', { fontFamily: 'Space Grotesk' }),
      t('org5-t3', 'Axe 03', 1030, 642, 800, 56, 'CAMPAGNES D’ACQUISITION CIBLÉES', 40, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('org5-n4', '04', 900, 855, 90, 56, '04', 46, '#34D399', { fontFamily: 'Space Grotesk' }),
      t('org5-t4', 'Axe 04', 1030, 857, 800, 56, 'MESURE D’IMPACT & AUDIENCE', 40, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      poly('org5-star', 'Étoile accent', 'star-4', 1780, 76, 68, 68, '#34D399', 8),
    ]),
  ],
}

// ═══════════════════════════════════════════════════════════════════════════
// MODÈLES DE CV OPTIMISÉS ATS (FORMAT PORTRAIT A4 : 1240 × 1754 PX)
// 100 % FICTIFS — ZÉRO DONNÉE PERSONNELLE RÉELLE NI MARQUE TIERCE
// ═══════════════════════════════════════════════════════════════════════════

export const ATS_CV_TEMPLATES: DesignTemplate[] = [
  // 1. CV ATS CLASSIQUE ÉDITORIAL (Sérif + Sans-sérif haute lisibilité ATS)
  {
    id: 'cv-ats-marketing',
    name: 'CV ATS — Stratégie & Marketing',
    subtitle: 'Format A4 • Structure mono-colonne haute lisibilité ATS',
    category: 'cv-document',
    categoryLabel: 'CV / A4',
    width: 1240,
    height: 1754,
    canvasBackground: '#FFFFFF',
    accentColor: '#1D1D1F',
    secondaryColor: '#4B5563',
    previewHeadline: 'CV ATS',
    elements: [
      // Portrait illustré studio (remplaçable en 1 clic)
      img(
        'cv1-photo',
        'Portrait studio illustré',
        96,
        74,
        146,
        178,
        createAvatarSvg({
          bg: '#E5E7EB',
          skin: '#F3C6A8',
          hair: '#3B2314',
          outfit: '#1E293B',
          longHair: true,
          circleMask: false,
        }),
        4,
      ),
      t('cv1-name', 'Nom & Prénom', 284, 76, 860, 78, 'Camille Laurent', 64, '#111827', {
        fontFamily: 'Georgia',
        lineHeight: 1.05,
      }),
      t('cv1-role', 'Intitulé du poste visé', 286, 166, 860, 32, 'ÉTUDIANTE EN MASTER STRATÉGIE & MARKETING', 20, '#1F2937', {
        fontFamily: 'Space Grotesk',
      }),
      t(
        'cv1-contact',
        'Coordonnées',
        286,
        206,
        860,
        56,
        'camille.laurent@courriel-pro.fr  ·  +33 6 48 21 90 15\n69006 Lyon, France  ·  Permis B  ·  portfolio-camille.fr',
        18,
        '#4B5563',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),
      r('cv1-top-rule', 'Filet séparateur en-tête', 96, 286, 1048, 2, '#1F2937'),

      // SECTION PROFIL
      t('cv1-s1-h', 'Titre Profil', 96, 314, 400, 38, 'Profil', 30, '#111827', {
        fontFamily: 'Georgia',
      }),
      t(
        'cv1-s1-p',
        'Paragraphe Profil',
        96,
        360,
        1048,
        108,
        'Étudiante en stratégie marketing au profil analytique et orienté résultats, passionnée par le lancement d’offres innovantes dans les secteurs du numérique, de la culture et des services. Rigoureuse et fédératrice, je recherche un stage de fin d’études de 6 mois à partir de janvier 2027 à Lyon, Genève ou Bruxelles.',
        19,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.46 },
      ),

      // SECTION EXPÉRIENCE
      t('cv1-s2-h', 'Titre Expérience', 96, 488, 500, 38, 'Expérience professionnelle', 30, '#111827', {
        fontFamily: 'Georgia',
      }),

      // Expérience 1
      t('cv1-e1-t', 'Poste 1', 96, 538, 740, 28, 'Cheffe de projet junior — Projet étudiant NovaPulse', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-e1-d', 'Dates 1', 840, 538, 304, 28, 'Sept. 2025 – Juin 2026', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-e1-o', 'Organisation 1', 96, 566, 740, 24, 'Institut Supérieur de Management, Lyon', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),
      t(
        'cv1-e1-b',
        'Missions 1',
        110,
        598,
        1034,
        122,
        '• Coordination d’une équipe pluridisciplinaire de 6 étudiants autour d’un dispositif connecté de prévention santé.\n• Réalisation d’une étude de marché complète (documentaire, entretiens qualitatifs et enquête quantitative sur 420 répondants).\n• Création du territoire de marque, de la charte éditoriale et obtention du Prix Coup de Cœur du Jury 2026.',
        18,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),

      // Expérience 2
      t('cv1-e2-t', 'Poste 2', 96, 738, 740, 28, 'Stagiaire chargée d’études & acquisition digitale', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-e2-d', 'Dates 2', 840, 738, 304, 28, 'Janv. – Mars 2026', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-e2-o', 'Organisation 2', 96, 766, 740, 24, 'Agence Méridien Conseil, Nantes', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),
      t(
        'cv1-e2-b',
        'Missions 2',
        110,
        798,
        1034,
        104,
        '• Audits de visibilité organique (SEO) et optimisation des contenus pour les moteurs génératifs (GEO).\n• Analyse comparative de 18 acteurs européens et élaboration de recommandations éditoriales chiffrées.\n• Conception de tableaux de bord mensuels de suivi d’audience et de taux de conversion.',
        18,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),

      // Expérience 3
      t('cv1-e3-t', 'Poste 3', 96, 916, 740, 28, 'Chargée d’accueil & logistique événementielle (emploi saisonnier)', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-e3-d', 'Dates 3', 840, 916, 304, 28, 'Juil. – Août 2024', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-e3-o', 'Organisation 3', 96, 944, 740, 24, 'Festival des Quais, Villeurbanne', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),
      t(
        'cv1-e3-b',
        'Missions 3',
        110,
        974,
        1034,
        62,
        '• Orientation de plus de 1 500 visiteurs par jour, gestion des accréditations intervenants et coordination terrain.',
        18,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),

      // SECTION FORMATION
      t('cv1-s3-h', 'Titre Formation', 96, 1054, 500, 38, 'Formation', 30, '#111827', {
        fontFamily: 'Georgia',
      }),
      t('cv1-f1-t', 'Diplôme 1', 96, 1104, 760, 26, 'Semestre d’échange international — Brand & Digital Strategy', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-f1-d', 'Date Diplôme 1', 860, 1104, 284, 26, 'Sept. 2026 – Janv. 2027', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-f1-o', 'École 1', 96, 1131, 760, 24, 'Université des Sciences Appliquées d’Utrecht, Pays-Bas', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),

      t('cv1-f2-t', 'Diplôme 2', 96, 1170, 760, 26, 'Bachelor en Marketing & Développement Commercial', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-f2-d', 'Date Diplôme 2', 860, 1170, 284, 26, '2023 – 2026', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-f2-o', 'École 2', 96, 1197, 760, 24, 'Institut Supérieur de Management, Lyon (Mention Bien)', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),

      t('cv1-f3-t', 'Diplôme 3', 96, 1236, 760, 26, 'Baccalauréat Général — Spécialités Mathématiques & SES', 20, '#111827', {
        fontFamily: 'Inter',
      }),
      t('cv1-f3-d', 'Date Diplôme 3', 860, 1236, 284, 26, '2020 – 2023', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv1-f3-o', 'École 3', 96, 1263, 760, 24, 'Lycée du Parc Chabrières, Oullins', 18, '#4B5563', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),

      // SECTION COMPÉTENCES
      t('cv1-s4-h', 'Titre Compétences', 96, 1312, 500, 38, 'Compétences', 30, '#111827', {
        fontFamily: 'Georgia',
      }),
      t(
        'cv1-s4-b',
        'Détail Compétences',
        96,
        1360,
        1048,
        155,
        'Stratégie & Études : études qualitatives et quantitatives, référencement SEO/GEO, positionnement de marque, gestion de projet agile.\nAnalyse & Création : tableurs avancés (tableaux croisés, modélisation), visualisation BI, suites de présentation et création vectorielle.\nIA & Automatisation : assistants génératifs, conception d’agents métiers, automatisation de flux documentaires et veille sectorielle.\nLangues : Français (langue maternelle), Anglais (C1 — courant professionnel), Néerlandais (B1 — intermédiaire).',
        18.5,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),

      // SECTION CENTRES D'INTÉRÊT
      t('cv1-s5-h', 'Titre Centres d’intérêt', 96, 1540, 500, 38, 'Centres d’intérêt', 30, '#111827', {
        fontFamily: 'Georgia',
      }),
      t(
        'cv1-s5-b',
        'Détail Intérêts',
        96,
        1588,
        1048,
        85,
        'Sport : course de fond (semi-marathon de Lyon 2025), aviron en club universitaire (depuis 2022), natation.\nCulture & Voyages : photographie argentique, randonnée alpine — Italie, Écosse, Portugal.',
        18.5,
        '#1F2937',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.5 },
      ),
    ],
  },

  // 2. CV ATS MODERNE — INGÉNIERIE PRODUIT & TECH
  {
    id: 'cv-ats-produit-tech',
    name: 'CV ATS — Produit & Tech',
    subtitle: 'Format A4 • Hiérarchie moderne sans-sérif compatible ATS',
    category: 'cv-document',
    categoryLabel: 'CV / A4',
    width: 1240,
    height: 1754,
    canvasBackground: '#FFFFFF',
    accentColor: '#0071E3',
    secondaryColor: '#0F172A',
    previewHeadline: 'CV PRODUIT',
    elements: [
      r('cv2-top-bar', 'Bandeau supérieur bleu', 0, 0, 1240, 18, '#0071E3'),
      t('cv2-name', 'Nom & Prénom', 96, 84, 780, 68, 'Thomas Mercier', 58, '#0F172A', {
        fontFamily: 'Plus Jakarta Sans',
        lineHeight: 1.05,
      }),
      t('cv2-role', 'Titre du poste', 96, 158, 780, 34, 'PRODUCT DESIGNER & DÉVELOPPEUR FRONT-END', 22, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t(
        'cv2-contact',
        'Coordonnées',
        96,
        202,
        820,
        52,
        'thomas.mercier@atelier-web.fr  •  +33 6 74 12 38 90  •  Bordeaux, France  •  mercier-design.fr',
        18,
        '#475569',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.4 },
      ),
      img(
        'cv2-photo',
        'Portrait Thomas illustré',
        994,
        70,
        150,
        175,
        createAvatarSvg({
          bg: '#DBEAFE',
          skin: '#ECC09E',
          hair: '#1E293B',
          outfit: '#0F172A',
          glasses: true,
          circleMask: false,
        }),
        14,
      ),
      r('cv2-div1', 'Ligne section 1', 96, 278, 1048, 2, '#E2E8F0'),

      t('cv2-s1-h', 'Section Synthèse', 96, 306, 420, 30, 'SYNTHÈSE PROFESSIONNELLE', 20, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t(
        'cv2-s1-p',
        'Texte Synthèse',
        96,
        346,
        1048,
        96,
        'Concepteur d’interfaces numériques avec 4 ans d’expérience dans la création d’applications SaaS B2B et de systèmes de design accessibles. Habitué à collaborer étroitement avec les équipes produit et ingénierie, de la recherche utilisateur jusqu’à l’intégration TypeScript.',
        19,
        '#1E293B',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.48 },
      ),

      t('cv2-s2-h', 'Section Expérience', 96, 472, 460, 30, 'EXPÉRIENCE PROFESSIONNELLE', 20, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t('cv2-e1-t', 'Exp 1 Titre', 96, 518, 760, 28, 'Product Designer Senior — Kinetix Cloud, Bordeaux', 21, '#0F172A', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('cv2-e1-d', 'Exp 1 Dates', 860, 518, 284, 28, '2024 – Aujourd’hui', 18, '#64748B', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t(
        'cv2-e1-b',
        'Exp 1 Détails',
        110,
        556,
        1034,
        130,
        '• Refonte complète de l’éditeur collaboratif temps réel (+34 % d’adoption hebdomadaire sur 18 000 utilisateurs actifs).\n• Création et documentation d’une bibliothèque de 65 composants accessibles (conformité WCAG AA).\n• Mise en place de tests d’utilisabilité bimensuels réduisant de 40 % les tickets de support liés à la prise en main.',
        18.5,
        '#334155',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.5 },
      ),

      t('cv2-e2-t', 'Exp 2 Titre', 96, 712, 760, 28, 'UI/UX Designer & Intégrateur — Studio Verrière, Toulouse', 21, '#0F172A', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('cv2-e2-d', 'Exp 2 Dates', 860, 712, 284, 28, '2022 – 2024', 18, '#64748B', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t(
        'cv2-e2-b',
        'Exp 2 Détails',
        110,
        750,
        1034,
        110,
        '• Conception de 14 plateformes web et tableaux de bord analytiques pour des PME industrielles et culturelles.\n• Prototypage interactif haute fidélité et développement de composants front-end modulaires en React & TypeScript.',
        18.5,
        '#334155',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.5 },
      ),

      r('cv2-div2', 'Ligne section Formation', 96, 895, 1048, 2, '#E2E8F0'),
      t('cv2-s3-h', 'Section Formation', 96, 925, 420, 30, 'FORMATION ACADÉMIQUE', 20, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t('cv2-f1-t', 'Diplôme 1', 96, 970, 780, 28, 'Master Design d’Interaction & Ingénierie Numérique', 20, '#0F172A', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('cv2-f1-d', 'Date 1', 880, 970, 264, 28, '2020 – 2022', 18, '#64748B', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv2-f1-o', 'École 1', 96, 1000, 780, 24, 'École Supérieure du Numérique, Bordeaux', 18, '#475569', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),

      t('cv2-f2-t', 'Diplôme 2', 96, 1045, 780, 28, 'Licence Informatique & Multimédia', 20, '#0F172A', {
        fontFamily: 'Plus Jakarta Sans',
      }),
      t('cv2-f2-d', 'Date 2', 880, 1045, 264, 28, '2017 – 2020', 18, '#64748B', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'right',
      }),
      t('cv2-f2-o', 'École 2', 96, 1075, 780, 24, 'Université de La Rochelle', 18, '#475569', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
      }),

      r('cv2-div3', 'Ligne section Compétences', 96, 1135, 1048, 2, '#E2E8F0'),
      t('cv2-s4-h', 'Section Compétences', 96, 1165, 460, 30, 'COMPÉTENCES CLÉS & LANGUES', 20, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t(
        'cv2-s4-b',
        'Texte Compétences',
        96,
        1210,
        1048,
        180,
        'Design Produit : recherche utilisateur, architecture de l’information, design systems, prototypage interactif, accessibilité RGAA/WCAG.\nDéveloppement : TypeScript, React, HTML5/CSS moderne, SVG/Canvas 2D, gestion d’état, tests automatisés et contrôle de version Git.\nMéthodologie : ateliers de co-conception, discovery continue, suivi d’indicateurs produit (rétention, activation, NPS).\nLangues : Français (natif), Anglais (C1 — courant en équipe internationale), Espagnol (B2).',
        18.5,
        '#334155',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.55 },
      ),

      r('cv2-div4', 'Ligne section Projets', 96, 1435, 1048, 2, '#E2E8F0'),
      t('cv2-s5-h', 'Section Engagements', 96, 1465, 480, 30, 'PROJETS OPEN SOURCE & INTÉRÊTS', 20, '#0071E3', {
        fontFamily: 'Space Grotesk',
      }),
      t(
        'cv2-s5-b',
        'Texte Engagements',
        96,
        1510,
        1048,
        120,
        '• Contributeur open source sur des bibliothèques d’icônes vectorielles et d’accessibilité clavier.\n• Mentor bénévole auprès d’étudiants en reconversion vers les métiers du design numérique.\n• Escalade de bloc, cyclisme longue distance et reliure artisanale.',
        18.5,
        '#334155',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.52 },
      ),
    ],
  },
]
