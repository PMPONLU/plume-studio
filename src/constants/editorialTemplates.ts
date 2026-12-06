import type {
  CanvasElement,
  CanvasPage,
  CircleElement,
  DesignTemplate,
  FontStyle,
  FontWeight,
  PathElement,
  RectElement,
  TextAlign,
  TextElement,
} from '../types/editor'

function rect(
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
    locked: opts.locked,
    stroke: opts.stroke,
    strokeWidth: opts.strokeWidth,
    shadowEnabled: opts.shadowEnabled,
    shadowColor: opts.shadowColor,
    shadowBlur: opts.shadowBlur,
    shadowOffsetY: opts.shadowOffsetY,
  }
}

function circle(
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
    locked: opts.locked,
    stroke: opts.stroke,
    strokeWidth: opts.strokeWidth,
    shadowEnabled: opts.shadowEnabled,
    shadowColor: opts.shadowColor,
    shadowBlur: opts.shadowBlur,
    shadowOffsetY: opts.shadowOffsetY,
  }
}

function txt(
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
    rotation?: number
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
    lineHeight: opts.lineHeight ?? 1.15,
    opacity: opts.opacity ?? 1,
    rotation: opts.rotation ?? 0,
  }
}

function vpath(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  data: string,
  fill: string,
  opts: { viewBoxSize?: number; opacity?: number; rotation?: number } = {},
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
    viewBoxSize: opts.viewBoxSize ?? 100,
    fill,
    opacity: opts.opacity ?? 1,
    rotation: opts.rotation ?? 0,
  }
}

function slide(
  title: string,
  canvasBackground: string,
  elements: CanvasElement[],
  canvasGradient?: CanvasPage['canvasGradient'],
): Omit<CanvasPage, 'id'> {
  return {
    title,
    canvasBackground,
    canvasGradient,
    elements,
  }
}

const HOLLOW_SQUARE_PATH = 'M0 0 H100 V100 H0 Z M3 3 V97 H97 V3 Z'
const PULSE_WING_PATH = 'M8 62 L44 26 L56 44 L92 18 L60 68 L46 50 Z'

// ═══════════════════════════════════════════════════════════════════════════
// NOUVEAUX DECKS PRÉSENTATION 16:9 (MULTI-SLIDES, ORIGINAUX & ÉDITORIAUX)
// ═══════════════════════════════════════════════════════════════════════════

export const EDITORIAL_PRESENTATION_TEMPLATES: DesignTemplate[] = [
  // 1. DOSSIER PROPOSITION — SABLE & ENCRE (3 slides)
  {
    id: 'deck-sable-proposition',
    name: 'Dossier Proposition — Sable',
    subtitle: 'Deck 3 slides • Éditorial parchemin & anthracite',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#1C1C1E',
    accentColor: '#C8B99E',
    secondaryColor: '#E7E0D3',
    previewHeadline: 'PROPOSITION',
    elements: [
      rect('sp1-top-line', 'Filet supérieur', 120, 118, 1680, 2, '#E7E0D3', { opacity: 0.22 }),
      txt('sp1-meta-l', 'En-tête gauche', 120, 76, 520, 30, 'ATELIER PLUME  •  DIRECTION CONSEIL', 20, '#E7E0D3', {
        fontFamily: 'Space Grotesk',
        opacity: 0.72,
      }),
      txt('sp1-meta-r', 'En-tête droit', 1320, 76, 480, 30, 'ÉDITION 2027   —   CONFIDENTIEL', 20, '#E7E0D3', {
        fontFamily: 'Space Grotesk',
        align: 'right',
        opacity: 0.72,
      }),
      txt('sp1-hero-1', 'Titre monumental', 116, 250, 1220, 270, 'PROPOSITION', 248, '#E7E0D3', {
        fontFamily: 'Bebas Neue',
        lineHeight: 0.92,
      }),
      txt('sp1-hero-2', 'Sous-titre monumental', 122, 515, 920, 130, 'STRATÉGIQUE & CRÉATIVE', 104, '#C8B99E', {
        fontFamily: 'Bebas Neue',
        lineHeight: 0.98,
      }),
      rect('sp1-panel-r', 'Monolithe visuel droit', 1350, 210, 450, 660, '#27272A', {
        cornerRadius: 8,
      }),
      circle('sp1-arc-1', 'Cercle architectural', 1575, 490, 150, '#1C1C1E', {
        stroke: '#E7E0D3',
        strokeWidth: 3,
        opacity: 0.85,
      }),
      circle('sp1-arc-2', 'Pastille sable', 1575, 490, 62, '#E7E0D3'),
      txt('sp1-panel-cap', 'Légende panneau', 1390, 760, 370, 70, 'ARCHITECTURE DE MARQUE\n& SYSTÈME ÉDITORIAL', 20, '#E7E0D3', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        lineHeight: 1.35,
        opacity: 0.8,
      }),
      rect('sp1-bot-line', 'Filet inférieur', 120, 912, 1140, 2, '#E7E0D3', { opacity: 0.22 }),
      txt('sp1-foot-1', 'Pied gauche', 120, 942, 360, 44, 'WWW.PLUME-ATELIER.FR', 20, '#E7E0D3', {
        fontFamily: 'Space Grotesk',
        opacity: 0.68,
      }),
      txt('sp1-foot-2', 'Pied centre', 560, 942, 360, 44, 'PRÉPARÉ PAR : PÔLE DESIGN', 20, '#E7E0D3', {
        fontFamily: 'Space Grotesk',
        opacity: 0.68,
      }),
      txt('sp1-foot-3', 'Pied droit', 1020, 942, 240, 44, 'SLIDE 01 / 03', 20, '#C8B99E', {
        fontFamily: 'Space Grotesk',
        align: 'right',
      }),
    ],
    additionalPages: [
      slide('Synthèse & Indicateurs', '#E7E0D3', [
        txt('sp2-title', 'Titre section', 120, 120, 1100, 130, 'VISION & INDICATEURS CLÉS', 112, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          lineHeight: 0.96,
        }),
        rect('sp2-rule', 'Ligne sous titre', 120, 265, 1020, 3, '#1C1C1E', { opacity: 0.16 }),
        txt('sp2-k1-num', 'Chiffre 1', 120, 370, 380, 110, '18,4 M€', 96, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          lineHeight: 1,
        }),
        txt('sp2-k1-sub', 'Sous-titre KPI 1', 120, 488, 410, 40, 'IMPACT CONSOLIDÉ SUR 24 MOIS', 22, '#1C1C1E', {
          fontFamily: 'Space Grotesk',
        }),
        txt(
          'sp2-k1-body',
          'Texte KPI 1',
          120,
          545,
          410,
          170,
          'Déploiement progressif sur les canaux numériques et supports éditoriaux à forte visibilité.',
          25,
          '#3A3A3C',
          { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
        ),
        rect('sp2-div', 'Séparateur vertical', 590, 375, 2, 340, '#1C1C1E', { opacity: 0.22 }),
        txt('sp2-k2-num', 'Chiffre 2', 650, 370, 380, 110, '240+', 96, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          lineHeight: 1,
        }),
        txt('sp2-k2-sub', 'Sous-titre KPI 2', 650, 488, 420, 40, 'LIVRABLES & GABARITS UNIFIÉS', 22, '#1C1C1E', {
          fontFamily: 'Space Grotesk',
        }),
        txt(
          'sp2-k2-body',
          'Texte KPI 2',
          650,
          545,
          420,
          170,
          'Cohérence typographique complète entre présentations exécutives, affiches et formats mobiles.',
          25,
          '#3A3A3C',
          { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
        ),
        rect('sp2-card', 'Cadre portrait sombre', 1220, 120, 580, 840, '#1C1C1E', { cornerRadius: 8 }),
        circle('sp2-orb', 'Halo sable', 1510, 460, 175, '#C8B99E', { opacity: 0.22 }),
        circle('sp2-ring', 'Anneau central', 1510, 460, 115, '#1C1C1E', {
          stroke: '#E7E0D3',
          strokeWidth: 3,
        }),
        txt('sp2-card-lbl', 'Note carte', 1290, 770, 440, 110, '« L’équilibre entre rigueur éditoriale et clarté immédiate. »', 30, '#E7E0D3', {
          fontFamily: 'Playfair Display',
          fontStyle: 'italic',
          align: 'center',
          lineHeight: 1.35,
        }),
      ]),
      slide('Feuille de Route 01–04', '#1C1C1E', [
        txt('sp3-title', 'Titre phases', 120, 120, 1200, 130, 'ARCHITECTURE DU PROJET', 112, '#E7E0D3', {
          fontFamily: 'Bebas Neue',
          lineHeight: 0.96,
        }),
        circle('sp3-b1', 'Pastille 01', 180, 390, 56, '#E7E0D3'),
        txt('sp3-n1', 'Numéro 01', 124, 366, 112, 54, '01', 44, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          align: 'center',
        }),
        txt('sp3-t1', 'Étape 01', 275, 342, 560, 42, 'DIAGNOSTIC & POSITIONNEMENT', 28, '#E7E0D3', {
          fontFamily: 'Space Grotesk',
        }),
        txt('sp3-d1', 'Détail 01', 275, 395, 560, 110, 'Audit du territoire visuel existant, cartographie des usages et définition du socle narratif.', 24, '#C8B99E', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.42,
        }),
        circle('sp3-b2', 'Pastille 02', 180, 680, 56, '#E7E0D3'),
        txt('sp3-n2', 'Numéro 02', 124, 656, 112, 54, '02', 44, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          align: 'center',
        }),
        txt('sp3-t2', 'Étape 02', 275, 632, 560, 42, 'SYSTÈME GRAPHIQUE MODULAIRE', 28, '#E7E0D3', {
          fontFamily: 'Space Grotesk',
        }),
        txt('sp3-d2', 'Détail 02', 275, 685, 560, 110, 'Grilles proportionnelles, palettes contrastées et duo typographique haute lisibilité.', 24, '#C8B99E', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.42,
        }),
        circle('sp3-b3', 'Pastille 03', 1060, 390, 56, '#E7E0D3'),
        txt('sp3-n3', 'Numéro 03', 1004, 366, 112, 54, '03', 44, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          align: 'center',
        }),
        txt('sp3-t3', 'Étape 03', 1155, 342, 600, 42, 'PRODUCTION & DÉCLINAISONS', 28, '#E7E0D3', {
          fontFamily: 'Space Grotesk',
        }),
        txt('sp3-d3', 'Détail 03', 1155, 395, 600, 110, 'Création des présentations 16:9, publications sociales et supports événementiels.', 24, '#C8B99E', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.42,
        }),
        circle('sp3-b4', 'Pastille 04', 1060, 680, 56, '#E7E0D3'),
        txt('sp3-n4', 'Numéro 04', 1004, 656, 112, 54, '04', 44, '#1C1C1E', {
          fontFamily: 'Bebas Neue',
          align: 'center',
        }),
        txt('sp3-t4', 'Étape 04', 1155, 632, 600, 42, 'MESURE & ACCOMPAGNEMENT', 28, '#E7E0D3', {
          fontFamily: 'Space Grotesk',
        }),
        txt('sp3-d4', 'Détail 04', 1155, 685, 600, 110, 'Suivi des indicateurs de mémorisation, itérations trimestrielles et transfert aux équipes.', 24, '#C8B99E', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.42,
        }),
      ]),
    ],
  },

  // 2. MONOLITHE NOIR — STRATÉGIE PRODUIT (3 slides)
  {
    id: 'deck-monolithe-noir',
    name: 'Monolithe Noir — Stratégie',
    subtitle: 'Deck 3 slides • Minimalisme monochrome & filaire',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#0D0D10',
    accentColor: '#3A3A3C',
    secondaryColor: '#F5F5F7',
    previewHeadline: 'MONOLITHE',
    elements: [
      txt('mn1-kicker', 'Indice studio', 130, 96, 360, 32, 'STUDIO NOIR  •  ÉDITION 02', 20, '#86868B', {
        fontFamily: 'Space Grotesk',
      }),
      vpath('mn1-frame', 'Cadre géométrique décalé', 405, 340, 165, 165, HOLLOW_SQUARE_PATH, '#F5F5F7', {
        opacity: 0.78,
      }),
      txt('mn1-ghost', 'Filigrane typographique', 260, 485, 1400, 190, 'Monolithe', 186, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        align: 'center',
        opacity: 0.06,
      }),
      txt('mn1-title', 'Titre central', 260, 405, 1400, 180, 'Monolithe.', 168, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        align: 'center',
        lineHeight: 1,
      }),
      txt('mn1-sub', 'Sous-titre minimal', 520, 625, 880, 60, 'DIRECTION PRODUIT   •   DESIGN INDUSTRIEL   •   IDENTITÉ', 22, '#86868B', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('mn1-dots', 'Pagination minimaliste', 810, 745, 300, 40, '●   ○   ○   ○', 24, '#F5F5F7', {
        fontFamily: 'Inter',
        align: 'center',
        opacity: 0.75,
      }),
      vpath('mn1-corner-a', 'Repère angle A', 130, 900, 44, 44, HOLLOW_SQUARE_PATH, '#86868B', { opacity: 0.55 }),
      vpath('mn1-corner-b', 'Repère angle B', 152, 922, 44, 44, HOLLOW_SQUARE_PATH, '#F5F5F7', { opacity: 0.8 }),
    ],
    additionalPages: [
      slide('Stratégie Produit', '#0D0D10', [
        rect('mn2-vline', 'Filet vertical gauche', 120, 150, 2, 780, '#FFFFFF', { opacity: 0.16 }),
        txt('mn2-title', 'Titre stratégie', 190, 165, 680, 190, 'Stratégie\nProduit.', 86, '#FFFFFF', {
          fontFamily: 'Plus Jakarta Sans',
          lineHeight: 1.06,
        }),
        txt('mn2-01-h', 'Axe 01', 190, 430, 420, 40, '01  Besoin Marché', 26, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
        }),
        txt('mn2-01-p', 'Texte 01', 190, 480, 430, 130, 'Analyse fine des usages quotidiens et réduction radicale de la friction cognitive.', 23, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        txt('mn2-02-h', 'Axe 02', 690, 430, 420, 40, '02  Innovation Matière', 26, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
        }),
        txt('mn2-02-p', 'Texte 02', 690, 480, 430, 130, 'Contrastes mats, surfaces tactiles sombres et lisibilité instantanée sur tout écran.', 23, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        txt('mn2-03-h', 'Axe 03', 190, 695, 420, 40, '03  Système Visuel', 26, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
        }),
        txt('mn2-03-p', 'Texte 03', 190, 745, 430, 130, 'Composants modulaires conçus pour évoluer sans dette graphique.', 23, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        txt('mn2-04-h', 'Axe 04', 690, 695, 420, 40, '04  Ambition Globale', 26, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
        }),
        txt('mn2-04-p', 'Texte 04', 690, 745, 430, 130, 'Positionnement haut de gamme affirmé dès le premier point de contact.', 23, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        rect('mn2-showcase', 'Bloc visuel droit', 1240, 0, 680, 1080, '#16161B'),
        circle('mn2-ring-1', 'Anneau acoustique externe', 1580, 460, 210, '#16161B', {
          stroke: '#3A3A3C',
          strokeWidth: 4,
        }),
        circle('mn2-ring-2', 'Anneau acoustique interne', 1580, 460, 126, '#0D0D10', {
          stroke: '#86868B',
          strokeWidth: 2,
        }),
        txt('mn2-wm', 'Signature Studio', 1290, 560, 580, 130, 'Noir.', 128, '#FFFFFF', {
          fontFamily: 'Plus Jakarta Sans',
          align: 'center',
          opacity: 0.22,
        }),
      ]),
      slide('Nos Expertises', '#0D0D10', [
        txt('mn3-title', 'Titre services', 140, 130, 620, 170, 'Nos\nExpertises.', 78, '#FFFFFF', {
          fontFamily: 'Plus Jakarta Sans',
          lineHeight: 1.08,
        }),
        rect('mn3-c1', 'Bloc Service 01', 140, 360, 500, 320, '#18181E', { cornerRadius: 12 }),
        txt('mn3-c1-t', 'Titre S01', 140, 725, 500, 40, 'Direction Artistique  01', 28, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
          align: 'center',
        }),
        txt('mn3-c1-p', 'Texte S01', 165, 780, 450, 120, 'Identités sobres, chartes éditoriales et univers photographiques monochromes.', 22, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          align: 'center',
          lineHeight: 1.45,
        }),
        rect('mn3-c2', 'Bloc Service 02', 710, 360, 500, 320, '#18181E', { cornerRadius: 12 }),
        txt('mn3-c2-t', 'Titre S02', 710, 725, 500, 40, 'Interfaces & Produit  02', 28, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
          align: 'center',
        }),
        txt('mn3-c2-p', 'Texte S02', 735, 780, 450, 120, 'Expériences numériques fluides, prototypes haute fidélité et design systems.', 22, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          align: 'center',
          lineHeight: 1.45,
        }),
        rect('mn3-c3', 'Bloc Service 03', 1280, 360, 500, 320, '#18181E', { cornerRadius: 12 }),
        txt('mn3-c3-t', 'Titre S03', 1280, 725, 500, 40, 'Scénographie & Deck  03', 28, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
          align: 'center',
        }),
        txt('mn3-c3-p', 'Texte S03', 1305, 780, 450, 120, 'Présentations stratégiques percutantes pour comités et levées de fonds.', 22, '#86868B', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          align: 'center',
          lineHeight: 1.45,
        }),
        circle('mn3-ic1', 'Cercle icône 1', 390, 520, 64, '#0D0D10', { stroke: '#FFFFFF', strokeWidth: 3 }),
        vpath('mn3-ic2', 'Carré icône 2', 905, 465, 110, 110, HOLLOW_SQUARE_PATH, '#FFFFFF'),
        circle('mn3-ic3', 'Cercle icône 3', 1530, 520, 46, '#FFFFFF', { opacity: 0.9 }),
      ]),
    ],
  },

  // 3. HORIZON COBALT — VISION TECH & IA (2 slides)
  {
    id: 'deck-horizon-cobalt',
    name: 'Horizon Cobalt — Vision IA',
    subtitle: 'Deck 2 slides • Tech futuriste & bleu électrique',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#090B14',
    canvasGradient: {
      enabled: true,
      from: '#0B0E1A',
      to: '#13182B',
      angle: 135,
    },
    accentColor: '#1E3AFF',
    secondaryColor: '#38BDF8',
    previewHeadline: 'HORIZON',
    elements: [
      rect('hc1-grid-1', 'Grille verticale 1', 390, 0, 1, 1080, '#FFFFFF', { opacity: 0.07 }),
      rect('hc1-grid-2', 'Grille verticale 2', 960, 0, 1, 1080, '#FFFFFF', { opacity: 0.07 }),
      rect('hc1-grid-3', 'Grille verticale 3', 1510, 0, 1, 1080, '#FFFFFF', { opacity: 0.07 }),
      txt('hc1-brand', 'Marque haut gauche', 130, 74, 240, 36, 'N O V A . I O', 24, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
      }),
      txt('hc1-nav', 'Navigation slide', 420, 78, 760, 30, 'VISION      SYSTÈME      RECHERCHE      CONTACT', 17, '#94A3B8', {
        fontFamily: 'Space Grotesk',
      }),
      rect('hc1-cobalt-bar', 'Bloc bleu électrique', 390, 345, 92, 225, '#1E3AFF'),
      txt('hc1-kicker', 'Sur-titre', 415, 365, 560, 36, 'ICI ET DÈS DEMAIN', 26, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
      }),
      txt('hc1-hero', 'Titre futuriste', 412, 415, 960, 165, 'F U T U R', 152, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        lineHeight: 1,
      }),
      rect('hc1-quote-bar', 'Trait citation', 390, 642, 3, 56, '#FFFFFF'),
      txt(
        'hc1-desc',
        'Texte vision',
        420,
        638,
        620,
        90,
        'Concevoir des interfaces intelligentes capables d’amplifier l’intuition créative en temps réel.',
        23,
        '#94A3B8',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),
      vpath('hc1-cta-box', 'Cadre bouton', 390, 785, 250, 68, HOLLOW_SQUARE_PATH, '#334155'),
      txt('hc1-cta-txt', 'Texte bouton', 390, 807, 250, 30, 'EXPLORER →', 20, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      // Sculpture bionique abstraite côté droit
      circle('hc1-glow', 'Halo cobalt', 1380, 470, 250, '#1E3AFF', { opacity: 0.18 }),
      circle('hc1-head', 'Sphère bionique', 1360, 390, 155, '#161B2E', {
        stroke: '#475569',
        strokeWidth: 3,
      }),
      circle('hc1-visor', 'Visière optique', 1325, 375, 108, '#090B14', {
        stroke: '#38BDF8',
        strokeWidth: 2,
      }),
      rect('hc1-hud-line', 'Ligne télémétrie', 1480, 310, 95, 2, '#94A3B8', { opacity: 0.6 }),
      txt('hc1-hud-lbl', 'Tag IA', 1588, 297, 260, 30, 'INTELLIGENCE AUGMENTÉE', 16, '#E2E8F0', {
        fontFamily: 'Space Grotesk',
      }),
      rect('hc1-bottom-glass', 'Bandeau inférieur', 1080, 835, 760, 185, '#111628', {
        cornerRadius: 8,
        opacity: 0.92,
      }),
      txt('hc1-b1-h', 'Titre colonne 1', 1135, 875, 280, 30, 'TECHNOLOGIE', 19, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
      }),
      txt('hc1-b1-p', 'Texte colonne 1', 1135, 912, 290, 75, 'Moteur vectoriel basse latence et synthèse adaptative.', 19, '#94A3B8', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        lineHeight: 1.4,
      }),
      txt('hc1-b2-h', 'Titre colonne 2', 1480, 875, 280, 30, 'INNOVATION', 19, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
      }),
      txt('hc1-b2-p', 'Texte colonne 2', 1480, 912, 290, 75, 'Architecture ouverte prête pour les flux collaboratifs.', 19, '#94A3B8', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        lineHeight: 1.4,
      }),
    ],
    additionalPages: [
      slide('Architecture Temps Réel', '#090B14', [
        rect('hc2-accent', 'Barre cobalt', 120, 130, 14, 92, '#1E3AFF'),
        txt('hc2-title', 'Titre architecture', 160, 132, 1200, 100, 'SYSTÈME COGNITIF EN 3 COUCHES', 68, '#FFFFFF', {
          fontFamily: 'Space Grotesk',
        }),
        rect('hc2-c1', 'Module 01', 120, 330, 520, 580, '#111628', { cornerRadius: 16, stroke: '#1E3AFF', strokeWidth: 2 }),
        txt('hc2-c1-n', 'Indice 01', 170, 390, 180, 50, '01 // CAPTEURS', 24, '#38BDF8', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c1-v', 'Métrique 01', 170, 470, 420, 110, '0,8 ms', 96, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c1-p', 'Texte 01', 170, 620, 420, 180, 'Temps de réponse médian du pipeline d’analyse sémantique locale.', 26, '#94A3B8', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        rect('hc2-c2', 'Module 02', 700, 330, 520, 580, '#1E3AFF', { cornerRadius: 16 }),
        txt('hc2-c2-n', 'Indice 02', 750, 390, 220, 50, '02 // SYNTHÈSE', 24, '#E0F2FE', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c2-v', 'Métrique 02', 750, 470, 420, 110, '99,4 %', 96, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c2-p', 'Texte 02', 750, 620, 420, 180, 'Fiabilité structurelle sur les graphes de composants multi-formats.', 26, '#E2E8F0', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        rect('hc2-c3', 'Module 03', 1280, 330, 520, 580, '#111628', { cornerRadius: 16, stroke: '#334155', strokeWidth: 2 }),
        txt('hc2-c3-n', 'Indice 03', 1330, 390, 240, 50, '03 // DIFFUSION', 24, '#38BDF8', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c3-v', 'Métrique 03', 1330, 470, 420, 110, '4K 60i', 96, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('hc2-c3-p', 'Texte 03', 1330, 620, 420, 180, 'Rendu vectoriel net du mobile vertical jusqu’aux écrans de conférence.', 26, '#94A3B8', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
      ]),
    ],
  },

  // 4. STUDIO ACIDE — DIRECTION CRÉATIVE (3 slides)
  {
    id: 'deck-studio-acide',
    name: 'Studio Acide — Créatif',
    subtitle: 'Deck 3 slides • Split chartreuse & noir suisse',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#0E0F11',
    accentColor: '#98C918',
    secondaryColor: '#CCF63C',
    previewHeadline: 'PULSATION',
    elements: [
      rect('sa1-lime', 'Bloc chartreuse gauche', 0, 0, 920, 1080, '#CCF63C'),
      txt('sa1-idx', 'Compteur haut', 96, 86, 200, 40, '01 / 06', 28, '#0E0F11', {
        fontFamily: 'Space Grotesk',
      }),
      rect('sa1-pill', 'Bouton noir', 96, 170, 230, 52, '#0E0F11', { cornerRadius: 4 }),
      txt('sa1-pill-t', 'Texte bouton', 96, 184, 230, 28, 'STUDIO CRÉATIF', 18, '#CCF63C', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt(
        'sa1-lead',
        'Introduction',
        96,
        300,
        690,
        140,
        'Direction artistique radicale, typographie suisse et identités numériques à fort contraste.',
        30,
        '#0E0F11',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.4 },
      ),
      rect('sa1-rule', 'Ligne noire', 96, 540, 690, 4, '#0E0F11'),
      txt('sa1-title', 'Titre principal', 92, 620, 740, 260, 'Pulsation\nStudio', 124, '#0E0F11', {
        fontFamily: 'Plus Jakarta Sans',
        lineHeight: 0.98,
      }),
      txt('sa1-foot', 'Pied gauche', 96, 965, 500, 32, 'PARIS  •  LYON  •  MONTRÉAL', 20, '#0E0F11', {
        fontFamily: 'Space Grotesk',
        opacity: 0.75,
      }),
      // Composition architecturale côté noir droit
      circle('sa1-arc-1', 'Arche architecturale 1', 1440, 540, 340, '#181A1F'),
      circle('sa1-arc-2', 'Arche architecturale 2', 1500, 590, 235, '#0E0F11', {
        stroke: '#CCF63C',
        strokeWidth: 4,
      }),
      rect('sa1-badge-r', 'Pastille droite', 1560, 88, 260, 52, '#CCF63C', { cornerRadius: 4 }),
      txt('sa1-badge-rt', 'Texte pastille droite', 1560, 102, 260, 28, 'PORTFOLIO 2027', 18, '#0E0F11', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
    ],
    additionalPages: [
      slide('Notre Méthode 01–04', '#CCF63C', [
        txt('sa2-title', 'Titre méthode', 120, 120, 900, 170, 'Notre approche\ncréative', 84, '#0E0F11', {
          fontFamily: 'Plus Jakarta Sans',
          lineHeight: 1.04,
        }),
        txt('sa2-num', 'Numéro slide', 1620, 125, 180, 60, '02', 48, '#0E0F11', {
          fontFamily: 'Space Grotesk',
          align: 'right',
        }),
        rect('sa2-line', 'Ligne connexion', 240, 490, 1440, 3, '#0E0F11'),
        circle('sa2-c1', 'Étape 1', 260, 490, 74, '#0E0F11'),
        txt('sa2-c1-t', 'N°1', 186, 468, 148, 48, '01', 38, '#CCF63C', { fontFamily: 'Space Grotesk', align: 'center' }),
        txt('sa2-l1', 'Label 1', 140, 620, 340, 44, 'IMMERSION', 28, '#0E0F11', { fontFamily: 'Space Grotesk' }),
        txt('sa2-p1', 'Texte 1', 140, 675, 340, 140, 'Exploration culturelle, écoute client et cadrage des objectifs.', 23, '#1E2022', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.4,
        }),
        circle('sa2-c2', 'Étape 2', 720, 490, 74, '#0E0F11'),
        txt('sa2-c2-t', 'N°2', 646, 468, 148, 48, '02', 38, '#CCF63C', { fontFamily: 'Space Grotesk', align: 'center' }),
        txt('sa2-l2', 'Label 2', 600, 620, 340, 44, 'CONCEPT FORT', 28, '#0E0F11', { fontFamily: 'Space Grotesk' }),
        txt('sa2-p2', 'Texte 2', 600, 675, 340, 140, 'Parti-pris chromatique franc et architecture typographique.', 23, '#1E2022', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.4,
        }),
        circle('sa2-c3', 'Étape 3', 1180, 490, 74, '#0E0F11'),
        txt('sa2-c3-t', 'N°3', 1106, 468, 148, 48, '03', 38, '#CCF63C', { fontFamily: 'Space Grotesk', align: 'center' }),
        txt('sa2-l3', 'Label 3', 1060, 620, 340, 44, 'PROTOTYPAGE', 28, '#0E0F11', { fontFamily: 'Space Grotesk' }),
        txt('sa2-p3', 'Texte 3', 1060, 675, 340, 140, 'Maquettes interactives et kits éditoriaux prêts à l’emploi.', 23, '#1E2022', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.4,
        }),
        circle('sa2-c4', 'Étape 4', 1640, 490, 74, '#0E0F11'),
        txt('sa2-c4-t', 'N°4', 1566, 468, 148, 48, '04', 38, '#CCF63C', { fontFamily: 'Space Grotesk', align: 'center' }),
        txt('sa2-l4', 'Label 4', 1500, 620, 340, 44, 'DÉPLOIEMENT', 28, '#0E0F11', { fontFamily: 'Space Grotesk' }),
        txt('sa2-p4', 'Texte 4', 1500, 675, 340, 140, 'Lancement coordonné sur tous les points de contact.', 23, '#1E2022', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.4,
        }),
      ]),
      slide('Aperçu Multi-Écrans', '#0E0F11', [
        rect('sa3-right', 'Panneau chartreuse droit', 960, 0, 960, 1080, '#CCF63C'),
        txt('sa3-title', 'Titre écrans', 130, 260, 680, 260, 'Supports\nmobiles &\nécrans', 92, '#FFFFFF', {
          fontFamily: 'Plus Jakarta Sans',
          lineHeight: 1.05,
        }),
        txt('sa3-sub', 'Texte écrans', 130, 580, 640, 140, 'Chaque composition s’adapte sans perte d’impact du format panoramique 16:9 au format vertical 9:16.', 28, '#A1A1AA', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          lineHeight: 1.45,
        }),
        // Deux silhouettes mobiles épurées
        rect('sa3-ph1', 'Mobile gauche', 1090, 210, 310, 660, '#0E0F11', { cornerRadius: 42 }),
        rect('sa3-ph1-in', 'Écran gauche', 1112, 236, 266, 608, '#1B1D22', { cornerRadius: 28 }),
        circle('sa3-ph1-dot', 'Accent écran 1', 1245, 500, 68, '#CCF63C'),
        rect('sa3-ph2', 'Mobile droit', 1460, 210, 310, 660, '#0E0F11', { cornerRadius: 42 }),
        rect('sa3-ph2-in', 'Écran droit', 1482, 236, 266, 608, '#23262D', { cornerRadius: 28 }),
        txt('sa3-ph2-txt', 'Typo écran 2', 1510, 455, 210, 120, '03\nLIVE', 64, '#CCF63C', {
          fontFamily: 'Bebas Neue',
          align: 'center',
          lineHeight: 0.95,
        }),
      ]),
    ],
  },

  // 5. VÉLOCITÉ CARMIN — LANCEMENT & OFFRE (3 slides)
  {
    id: 'deck-velocite-carmin',
    name: 'Vélocité Carmin — Lancement',
    subtitle: 'Deck 3 slides • Diagonale rouge vif, ivoire & carbone',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#111115',
    accentColor: '#E5192B',
    secondaryColor: '#F5F3EE',
    previewHeadline: 'VÉLOCITÉ',
    elements: [
      rect('vc1-panel-l', 'Panneau sombre gauche', 110, 130, 820, 820, '#191920', { cornerRadius: 8 }),
      rect('vc1-ribbon', 'Ruban diagonal carmin', 1240, -120, 310, 1380, '#E5192B', { rotation: 14 }),
      circle('vc1-num-c', 'Cercle indice', 230, 480, 32, '#111115', { stroke: '#F5F3EE', strokeWidth: 2 }),
      txt('vc1-num-t', 'Texte indice', 198, 466, 64, 32, '01', 22, '#F5F3EE', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('vc1-kicker', 'Sur-titre', 310, 466, 520, 34, 'LANCEMENT OFFICIEL', 24, '#F5F3EE', {
        fontFamily: 'Space Grotesk',
      }),
      txt('vc1-echo', 'Écho rouge titre', 560, 515, 1180, 180, 'VÉLOCITÉ', 196, '#E5192B', {
        fontFamily: 'Bebas Neue',
        opacity: 0.35,
        lineHeight: 0.95,
      }),
      txt('vc1-hero', 'Titre principal blanc', 560, 565, 1200, 190, 'VÉLOCITÉ —', 196, '#FFFFFF', {
        fontFamily: 'Bebas Neue',
        lineHeight: 0.95,
      }),
      txt('vc1-top-r', 'En-tête droit', 1420, 88, 380, 32, '2027   ———   STUDIO CARMIN', 20, '#F5F3EE', {
        fontFamily: 'Space Grotesk',
        align: 'right',
      }),
      txt('vc1-bot-r', 'Signature bas droite', 1420, 955, 380, 32, 'ÉDITION HAUTE PERFORMANCE', 19, '#E5192B', {
        fontFamily: 'Space Grotesk',
        align: 'right',
      }),
    ],
    additionalPages: [
      slide('Séquence 01–04', '#111115', [
        rect('vc2-b1', 'Bandeau 01 carmin', 0, 0, 1920, 270, '#E5192B'),
        rect('vc2-b2', 'Bandeau 02 ivoire', 0, 270, 1920, 270, '#F5F3EE'),
        rect('vc2-b3', 'Bandeau 03 carmin', 0, 540, 1920, 270, '#E5192B'),
        rect('vc2-b4', 'Bandeau 04 carbone', 0, 810, 1920, 270, '#16161C'),
        rect('vc2-diag', 'Colonne diagonale ivoire', 1220, -120, 260, 1400, '#FFFFFF', { rotation: 20 }),
        txt('vc2-t1', 'Titre bande 1', 140, 74, 720, 40, 'IDENTITÉ VISUELLE', 30, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('vc2-p1', 'Texte bande 1', 140, 126, 760, 80, 'Codes graphiques immédiats, contrastes francs et mémorisation forte.', 24, '#FFE4E6', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
        }),
        txt('vc2-n1', 'N° 01', 1145, 92, 160, 90, '01', 84, '#E5192B', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc2-t2', 'Titre bande 2', 140, 344, 720, 40, 'CAMPAGNE DE LANCEMENT', 30, '#111115', { fontFamily: 'Space Grotesk' }),
        txt('vc2-p2', 'Texte bande 2', 140, 396, 720, 80, 'Déploiement synchronisé sur les formats événementiels et sociaux.', 24, '#3F3F46', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
        }),
        txt('vc2-n2', 'N° 02', 1045, 362, 160, 90, '02', 84, '#111115', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc2-t3', 'Titre bande 3', 1180, 614, 620, 40, 'EXPÉRIENCE PRODUIT', 30, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('vc2-p3', 'Texte bande 3', 1180, 666, 620, 80, 'Parcours sans couture et narration orientée résultats.', 24, '#FFE4E6', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
        }),
        txt('vc2-n3', 'N° 03', 945, 632, 160, 90, '03', 84, '#E5192B', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc2-t4', 'Titre bande 4', 1180, 884, 620, 40, 'ANALYSE D’IMPACT', 30, '#FFFFFF', { fontFamily: 'Space Grotesk' }),
        txt('vc2-p4', 'Texte bande 4', 1180, 936, 620, 80, 'Tableaux de bord hebdomadaires et optimisation continue.', 24, '#A1A1AA', {
          fontFamily: 'Inter',
          fontWeight: 'normal',
        }),
        txt('vc2-n4', 'N° 04', 845, 902, 160, 90, '04', 84, '#111115', { fontFamily: 'Bebas Neue', align: 'center' }),
      ]),
      slide('Formules & Tarifs', '#111115', [
        vpath('vc3-border', 'Cadre carmin périphérique', 48, 48, 1824, 984, HOLLOW_SQUARE_PATH, '#E5192B'),
        txt('vc3-kicker', 'Sur-titre offres', 140, 110, 400, 32, 'NOS FORMULES  ———', 22, '#E5192B', { fontFamily: 'Space Grotesk' }),
        txt('vc3-title', 'Titre grille tarifaire', 140, 152, 900, 90, 'OFFRES D’ACCOMPAGNEMENT', 74, '#FFFFFF', {
          fontFamily: 'Bebas Neue',
        }),
        rect('vc3-c1', 'Carte Essentiel', 210, 290, 440, 640, '#E5192B', { cornerRadius: 36 }),
        txt('vc3-c1-p', 'Prix 1', 210, 380, 440, 90, '490 €', 84, '#FFFFFF', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc3-c1-b', 'Détails 1', 250, 500, 360, 240, 'IDENTITÉ SOCLE\n\n• 10 gabarits clés\n• Palette & typographies\n• Export HD illimité', 24, '#FFE4E6', {
          fontFamily: 'Inter',
          align: 'center',
          lineHeight: 1.55,
        }),
        txt('vc3-c1-f', 'Pied 1', 210, 830, 440, 40, 'ESSENTIEL', 28, '#FFFFFF', { fontFamily: 'Space Grotesk', align: 'center' }),
        rect('vc3-c2', 'Carte Studio Pro', 740, 250, 440, 700, '#FFFFFF', { cornerRadius: 36 }),
        txt('vc3-c2-p', 'Prix 2', 740, 350, 440, 90, '990 €', 92, '#E5192B', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc3-c2-b', 'Détails 2', 780, 485, 360, 260, 'SYSTÈME COMPLET\n\n• Deck 25 slides sur mesure\n• Kit social 9:16 & 1:1\n• Accompagnement dédié', 24, '#111115', {
          fontFamily: 'Inter',
          align: 'center',
          lineHeight: 1.55,
        }),
        txt('vc3-c2-f', 'Pied 2', 740, 855, 440, 40, 'STUDIO PRO ★', 28, '#E5192B', { fontFamily: 'Space Grotesk', align: 'center' }),
        rect('vc3-c3', 'Carte Entreprise', 1270, 290, 440, 640, '#E5192B', { cornerRadius: 36 }),
        txt('vc3-c3-p', 'Prix 3', 1270, 380, 440, 90, '1 890 €', 84, '#FFFFFF', { fontFamily: 'Bebas Neue', align: 'center' }),
        txt('vc3-c3-b', 'Détails 3', 1310, 500, 360, 240, 'SUR MESURE\n\n• Multi-marques & équipes\n• Direction artistique dédiée\n• Support prioritaire', 24, '#FFE4E6', {
          fontFamily: 'Inter',
          align: 'center',
          lineHeight: 1.55,
        }),
        txt('vc3-c3-f', 'Pied 3', 1270, 830, 440, 40, 'ENTREPRISE', 28, '#FFFFFF', { fontFamily: 'Space Grotesk', align: 'center' }),
      ]),
    ],
  },

  // 6. BRIEFING TACTIQUE — OPÉRATIONS & TERRAIN (2 slides)
  {
    id: 'deck-briefing-tactique',
    name: 'Briefing Tactique — Ambre',
    subtitle: 'Deck 2 slides • Grille claire, bloc ocre & repères +',
    category: 'presentation',
    categoryLabel: 'Slide 16:9',
    width: 1920,
    height: 1080,
    canvasBackground: '#F7F7F4',
    accentColor: '#F5A623',
    secondaryColor: '#18181B',
    previewHeadline: 'BRIEFING +',
    elements: [
      rect('bt1-amber', 'Bloc ambre droit', 1260, 0, 660, 980, '#F5A623'),
      rect('bt1-white-card', 'Carte blanche gauche', 0, 0, 900, 980, '#FFFFFF'),
      txt('bt1-title', 'Titre condensé', 130, 235, 760, 240, 'OPÉRATION\nHORIZON NORD +', 126, '#18181B', {
        fontFamily: 'Bebas Neue',
        lineHeight: 0.96,
      }),
      txt(
        'bt1-body',
        'Texte briefing',
        130,
        520,
        650,
        160,
        'Coordination logistique, jalons de déploiement terrain et synthèse opérationnelle du trimestre en cours.',
        28,
        '#52525B',
        { fontFamily: 'Inter', fontWeight: 'normal', lineHeight: 1.45 },
      ),
      rect('bt1-cta', 'Bouton ambre', 130, 745, 290, 64, '#F5A623', { cornerRadius: 4 }),
      txt('bt1-cta-t', 'Texte bouton', 130, 763, 290, 32, 'OUVRIR LE PLAN  ▸', 22, '#18181B', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      // Cible topographique géométrique côté droit
      circle('bt1-t1', 'Cercle radar 1', 1380, 490, 290, '#18181B'),
      circle('bt1-t2', 'Cercle radar 2', 1380, 490, 200, '#27272A', { stroke: '#F5A623', strokeWidth: 4 }),
      circle('bt1-t3', 'Centre cible', 1380, 490, 76, '#F5A623'),
      txt('bt1-code', 'Indice unité', 1310, 466, 140, 52, 'A-04', 46, '#18181B', {
        fontFamily: 'Bebas Neue',
        align: 'center',
      }),
      // Barre télémétrie inférieure
      rect('bt1-bot-bar', 'Barre noire inférieure', 0, 980, 1920, 100, '#18181B'),
      rect('bt1-bot-acc', 'Indicateur ambre bas', 130, 1026, 90, 8, '#F5A623'),
      txt('bt1-bot-txt', 'Pied tactique', 250, 1016, 700, 32, 'SECTEUR ALPHA   •   BRIEFING EXÉCUTIF   •   01', 20, '#F4F4F5', {
        fontFamily: 'Space Grotesk',
      }),
    ],
    additionalPages: [
      slide('Progression & Jalons', '#FFFFFF', [
        txt('bt2-big-idx', 'Grand numéro ambre', 1350, 290, 450, 220, '002', 230, '#F5A623', {
          fontFamily: 'Bebas Neue',
          align: 'right',
          lineHeight: 0.9,
        }),
        txt('bt2-title', 'Titre jalons', 130, 140, 980, 130, 'ÉTAT D’AVANCEMENT TERRAIN +', 108, '#18181B', {
          fontFamily: 'Bebas Neue',
        }),
        txt('bt2-s1-l', 'Jalon 1', 130, 355, 620, 36, 'INFRASTRUCTURE & LOGISTIQUE', 24, '#18181B', { fontFamily: 'Space Grotesk' }),
        txt('bt2-s1-v', 'Valeur 1', 980, 355, 160, 36, '92 %', 26, '#F5A623', { fontFamily: 'Space Grotesk', align: 'right' }),
        rect('bt2-b1-bg', 'Fond jauge 1', 130, 405, 1010, 22, '#E4E4E7', { cornerRadius: 4 }),
        rect('bt2-b1-fg', 'Jauge 1', 130, 405, 930, 22, '#F5A623', { cornerRadius: 4 }),
        txt('bt2-s2-l', 'Jalon 2', 130, 515, 620, 36, 'FORMATION DES ÉQUIPES RÉGIONALES', 24, '#18181B', { fontFamily: 'Space Grotesk' }),
        txt('bt2-s2-v', 'Valeur 2', 980, 515, 160, 36, '84 %', 26, '#F5A623', { fontFamily: 'Space Grotesk', align: 'right' }),
        rect('bt2-b2-bg', 'Fond jauge 2', 130, 565, 1010, 22, '#E4E4E7', { cornerRadius: 4 }),
        rect('bt2-b2-fg', 'Jauge 2', 130, 565, 848, 22, '#18181B', { cornerRadius: 4 }),
        txt('bt2-s3-l', 'Jalon 3', 130, 675, 620, 36, 'DISPONIBILITÉ OPÉRATIONNELLE', 24, '#18181B', { fontFamily: 'Space Grotesk' }),
        txt('bt2-s3-v', 'Valeur 3', 980, 675, 160, 36, '97 %', 26, '#F5A623', { fontFamily: 'Space Grotesk', align: 'right' }),
        rect('bt2-b3-bg', 'Fond jauge 3', 130, 725, 1010, 22, '#E4E4E7', { cornerRadius: 4 }),
        rect('bt2-b3-fg', 'Jauge 3', 130, 725, 980, 22, '#F5A623', { cornerRadius: 4 }),
        rect('bt2-bot', 'Barre inférieure', 0, 980, 1920, 100, '#18181B'),
        txt('bt2-bot-t', 'Pied page 2', 130, 1016, 800, 32, 'RAPPORT DE SYNTHÈSE   •   PAGE 02', 20, '#F4F4F5', {
          fontFamily: 'Space Grotesk',
        }),
      ]),
    ],
  },
]

// ═══════════════════════════════════════════════════════════════════════════
// NOUVELLES STORIES VERTICALES 9:16 (1080 × 1920, ORIGINALES & GRAPHIQUES)
// ═══════════════════════════════════════════════════════════════════════════

export const EDITORIAL_STORY_TEMPLATES: DesignTemplate[] = [
  // 1. JOURNAL 24H — QUATRE TEMPS (4 bandes horizontales chronologiques)
  {
    id: 'story-journal-chrono',
    name: 'Journal 24H — Quatre Temps',
    subtitle: 'Story 9:16 • Découpage horaire en 4 séquences',
    category: 'story-vertical',
    categoryLabel: 'Story 9:16',
    width: 1080,
    height: 1920,
    canvasBackground: '#1C1917',
    accentColor: '#D97706',
    secondaryColor: '#F5F5F4',
    previewHeadline: '08:00 • 20:00',
    elements: [
      // Bande 1 : Matin (0..480)
      rect('jc-b1', 'Bandeau 08h00 Matin', 0, 0, 1080, 480, '#2C221C'),
      circle('jc-b1-cup', 'Halo café matinal', 540, 240, 165, '#1B1410', {
        stroke: '#785A46',
        strokeWidth: 6,
      }),
      circle('jc-b1-crema', 'Reflet ambré', 540, 240, 118, '#4A3325', { opacity: 0.65 }),
      txt('jc-t1', 'Heure 08:00', 240, 195, 600, 90, '08:00', 76, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: 'normal',
        align: 'center',
      }),
      txt('jc-s1', 'Sous-titre 08:00', 240, 285, 600, 34, 'CAFÉ & PREMIÈRES NOTES', 19, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        opacity: 0.72,
      }),

      // Bande 2 : Midi (480..960)
      rect('jc-b2', 'Bandeau 12h00 Énergie', 0, 480, 1080, 480, '#1F2328'),
      rect('jc-b2-bar1', 'Accent géométrique gauche', 180, 560, 190, 320, '#13161A', {
        cornerRadius: 28,
        rotation: -14,
      }),
      rect('jc-b2-bar2', 'Accent géométrique droit', 720, 530, 190, 320, '#13161A', {
        cornerRadius: 28,
        rotation: 14,
      }),
      txt('jc-t2', 'Heure 12:00', 240, 675, 600, 90, '12:00', 76, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: 'normal',
        align: 'center',
      }),
      txt('jc-s2', 'Sous-titre 12:00', 240, 765, 600, 34, 'MOUVEMENT & ENTRAÎNEMENT', 19, '#E2E8F0', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        opacity: 0.72,
      }),

      // Bande 3 : Après-midi (960..1440)
      rect('jc-b3', 'Bandeau 16h00 Lecture', 0, 960, 1080, 480, '#3D342B'),
      rect('jc-b3-page', 'Double page ouverte', 250, 1030, 580, 340, '#574B3E', {
        cornerRadius: 12,
        rotation: -6,
        opacity: 0.7,
      }),
      txt('jc-t3', 'Heure 16:00', 240, 1155, 600, 90, '16:00', 76, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: 'normal',
        align: 'center',
      }),
      txt('jc-s3', 'Sous-titre 16:00', 240, 1245, 600, 34, 'LECTURE & RECHERCHE', 19, '#F5F5F4', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        opacity: 0.78,
      }),

      // Bande 4 : Soir (1440..1920)
      rect('jc-b4', 'Bandeau 20h00 Crépuscule', 0, 1440, 1080, 480, '#2C2133'),
      circle('jc-b4-glow', 'Lueur couchant', 540, 1790, 340, '#D97757', { opacity: 0.48 }),
      rect('jc-b4-sil1', 'Silhouette urbaine gauche', 0, 1520, 210, 400, '#17131C'),
      rect('jc-b4-sil2', 'Ligne horizon', 0, 1840, 1080, 80, '#141118'),
      txt('jc-t4', 'Heure 20:00', 240, 1635, 600, 90, '20:00', 76, '#FFFFFF', {
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: 'normal',
        align: 'center',
      }),
      txt('jc-s4', 'Sous-titre 20:00', 240, 1725, 600, 34, 'LUMIÈRE DU SOIR', 19, '#FDE68A', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        opacity: 0.85,
      }),

      // Filets séparateurs nets
      rect('jc-div-1', 'Séparateur 1', 0, 479, 1080, 3, '#0E0D0C'),
      rect('jc-div-2', 'Séparateur 2', 0, 959, 1080, 3, '#0E0D0C'),
      rect('jc-div-3', 'Séparateur 3', 0, 1439, 1080, 3, '#0E0D0C'),
    ],
  },

  // 2. PAUSE FOCUS — TYPOGRAPHIE MONOCHROME
  {
    id: 'story-focus-monochrome',
    name: 'Pause Focus — Monochrome',
    subtitle: 'Story 9:16 • Jeu typographique sérif & clair-obscur',
    category: 'story-vertical',
    categoryLabel: 'Story 9:16',
    width: 1080,
    height: 1920,
    canvasBackground: '#17171A',
    canvasGradient: {
      enabled: true,
      from: '#26262B',
      to: '#111114',
      angle: 160,
    },
    accentColor: '#52525B',
    secondaryColor: '#F4F4F5',
    previewHeadline: 'FOCUS',
    elements: [
      circle('fm-bokeh-1', 'Clair-obscur haut', 820, 380, 320, '#3F3F46', { opacity: 0.24 }),
      circle('fm-bokeh-2', 'Clair-obscur bas', 210, 1520, 390, '#27272A', { opacity: 0.35 }),
      circle('fm-cup-rim', 'Anneau tasse bas droite', 920, 1490, 260, '#111114', {
        stroke: '#52525B',
        strokeWidth: 8,
        opacity: 0.55,
      }),
      txt('fm-top-tag', 'Note discrète haut', 140, 170, 800, 36, 'ATELIER  •  MODE CONCENTRATION', 21, '#A1A1AA', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        opacity: 0.72,
      }),
      // Lockup central sérif + icône géométrique minimale + sans-sérif fin
      txt('fm-word-l', 'Lettre gauche', 225, 805, 190, 165, 'f', 164, '#FFFFFF', {
        fontFamily: 'Georgia',
        align: 'right',
        lineHeight: 1,
      }),
      rect('fm-icon-scr', 'Icône écran minimal', 442, 845, 124, 84, '#27272A', {
        cornerRadius: 8,
        stroke: '#E4E4E7',
        strokeWidth: 4,
      }),
      rect('fm-icon-base', 'Base clavier minimale', 424, 933, 160, 14, '#D4D4D8', { cornerRadius: 6 }),
      circle('fm-icon-dot', 'Point lumineux', 504, 887, 14, '#F5F5F4'),
      txt('fm-word-r', 'Lettres droites', 598, 805, 340, 165, 'cus', 164, '#FFFFFF', {
        fontFamily: 'Georgia',
        align: 'left',
        lineHeight: 1,
      }),
      txt('fm-sub-thin', 'Sous-titre fin espacé', 240, 985, 600, 100, 'S E S S I O N', 68, '#E4E4E7', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'center',
        lineHeight: 1.1,
      }),
      txt('fm-sig', 'Signature éditoriale', 290, 1110, 500, 44, 'Studio Plume  ·  Carnet 04', 28, '#D4D4D8', {
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.85,
      }),
    ],
  },

  // 3. CHRONO ATHLÈTE — SESSION COURSE (Télémétrie sportive 100% originale)
  {
    id: 'story-chrono-athlete',
    name: 'Chrono Athlète — Course',
    subtitle: 'Story 9:16 • Chiffre monumental & grille 6 métriques',
    category: 'story-vertical',
    categoryLabel: 'Story 9:16',
    width: 1080,
    height: 1920,
    canvasBackground: '#261C16',
    canvasGradient: {
      enabled: true,
      from: '#4A3425',
      to: '#161210',
      angle: 165,
    },
    accentColor: '#EA580C',
    secondaryColor: '#FDE68A',
    previewHeadline: '12.40 KM',
    elements: [
      // Rayons chauds d'asphalte au lever du jour
      rect('ca-sunbeam-1', 'Rayon doré 1', -120, 220, 1400, 220, '#D97706', {
        rotation: 24,
        opacity: 0.14,
      }),
      rect('ca-sunbeam-2', 'Rayon doré 2', -120, 760, 1400, 180, '#F59E0B', {
        rotation: 24,
        opacity: 0.1,
      }),
      txt('ca-kicker', 'En-tête sortie', 84, 82, 420, 120, 'SORTIE\nMATINALE\nURBAINE', 30, '#F5F5F4', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        fontStyle: 'italic',
        lineHeight: 1.22,
      }),
      rect('ca-kicker-line', 'Filet sous en-tête', 84, 214, 150, 2, '#F5F5F4', { opacity: 0.65 }),
      // Emblème géométrique original (double aile dynamique — aucune marque tierce)
      vpath('ca-emblem', 'Emblème impulsion', 885, 72, 110, 90, PULSE_WING_PATH, '#FFFFFF'),

      // Distance monumentale condensée
      txt('ca-dist', 'Distance principale', 60, 320, 960, 310, '12.40 KM', 278, '#F5F2EB', {
        fontFamily: 'Bebas Neue',
        align: 'center',
        lineHeight: 0.95,
      }),

      // Grille télémétrique 3 × 2 avec filets verticaux
      txt('ca-m1-v', 'Allure valeur', 90, 700, 280, 64, "5'12\"", 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m1-l', 'Allure label', 90, 768, 280, 32, 'ALLURE MOY.', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),
      rect('ca-vdiv-1', 'Séparateur 1', 395, 708, 2, 86, '#FFFFFF', { opacity: 0.35 }),

      txt('ca-m2-v', 'Durée valeur', 400, 700, 280, 64, '1:04:28', 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m2-l', 'Durée label', 400, 768, 280, 32, 'TEMPS', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),
      rect('ca-vdiv-2', 'Séparateur 2', 685, 708, 2, 86, '#FFFFFF', { opacity: 0.35 }),

      txt('ca-m3-v', 'Énergie valeur', 710, 700, 280, 64, '740', 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m3-l', 'Énergie label', 710, 768, 280, 32, 'KCAL', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),

      // Deuxième ligne de métriques
      txt('ca-m4-v', 'Dénivelé valeur', 90, 865, 280, 64, '118 m', 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m4-l', 'Dénivelé label', 90, 933, 280, 32, 'DÉNIVELÉ +', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),
      rect('ca-vdiv-3', 'Séparateur 3', 395, 873, 2, 86, '#FFFFFF', { opacity: 0.35 }),

      txt('ca-m5-v', 'Cadence valeur', 400, 865, 280, 64, '168', 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m5-l', 'Cadence label', 400, 933, 280, 32, 'CADENCE', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),
      rect('ca-vdiv-4', 'Séparateur 4', 685, 873, 2, 86, '#FFFFFF', { opacity: 0.35 }),

      txt('ca-m6-v', 'Cardio valeur', 710, 865, 280, 64, '154 ♡', 54, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
      }),
      txt('ca-m6-l', 'Cardio label', 710, 933, 280, 32, 'FRÉQ. MOY.', 21, '#E7E5E4', {
        fontFamily: 'Space Grotesk',
        fontWeight: 'normal',
        align: 'center',
        opacity: 0.82,
      }),

      // Badge ovale incliné
      rect('ca-pill', 'Pastille allure inclinée', 720, 1140, 260, 92, '#261C16', {
        cornerRadius: 46,
        stroke: '#FFFFFF',
        strokeWidth: 2,
        rotation: -14,
        opacity: 0.9,
      }),
      txt('ca-pill-t', 'Texte pastille allure', 730, 1152, 240, 70, 'ALLURE\n5:12 /KM', 24, '#FFFFFF', {
        fontFamily: 'Space Grotesk',
        align: 'center',
        lineHeight: 1.2,
        rotation: -14,
      }),

      // Mantra vertical bas droite
      txt('ca-mantra', 'Mantra bas droite', 650, 1645, 310, 180, 'COURIR\nRESPIRER\nPROGRESSER\nRÉPÉTER', 28, '#F5F5F4', {
        fontFamily: 'Space Grotesk',
        fontStyle: 'italic',
        align: 'right',
        lineHeight: 1.32,
      }),
      rect('ca-mantra-bar', 'Filet mantra', 984, 1645, 2, 165, '#F5F5F4', { opacity: 0.75 }),
    ],
  },

  // 4. PRISME VERMILLON — MANIFESTE MONOCHROME
  {
    id: 'story-prisme-vermillon',
    name: 'Prisme Vermillon — Manifeste',
    subtitle: 'Story 9:16 • Paysage monochrome & bloc rouge translucide',
    category: 'story-vertical',
    categoryLabel: 'Story 9:16',
    width: 1080,
    height: 1920,
    canvasBackground: '#8E9196',
    canvasGradient: {
      enabled: true,
      from: '#71757B',
      to: '#232529',
      angle: 180,
    },
    accentColor: '#DC141E',
    secondaryColor: '#18181B',
    previewHeadline: 'TOUJOURS HAUT',
    elements: [
      // Nuages & reliefs monochromes stylisés en arrière-plan
      circle('pv-cloud-1', 'Brume céleste', 590, 310, 280, '#B8BBC0', { opacity: 0.25 }),
      rect('pv-hill-l', 'Relief colline gauche', -160, 960, 920, 620, '#34373D', {
        rotation: 14,
        cornerRadius: 80,
      }),
      rect('pv-ground', 'Premier plan minéral', 0, 1440, 1080, 480, '#1B1D20'),

      // Le monolithe rouge vermillon translucide iconique au centre
      rect('pv-red-block', 'Prisme vermillon translucide', 240, 660, 600, 810, '#DC141E', {
        opacity: 0.84,
      }),

      // Silhouette minimaliste épurée en contre-jour devant le prisme (aucun logo tiers)
      circle('pv-fig-head', 'Silhouette tête', 555, 1015, 48, '#141518'),
      rect('pv-fig-coat', 'Silhouette buste', 475, 1072, 165, 290, '#18191D', { cornerRadius: 28 }),
      rect('pv-fig-legs', 'Silhouette jambes claires', 492, 1350, 130, 330, '#E4E4E7', { cornerRadius: 16 }),

      // Citation minimaliste en bas-de-casse soulignée dans l'angle supérieur droit du prisme
      txt('pv-line-1', 'Ligne manifeste 1', 540, 735, 260, 48, 'jamais céder', 38, '#FFFFFF', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'left',
        lineHeight: 1.15,
      }),
      rect('pv-u1', 'Soulignement 1', 540, 783, 224, 2, '#FFFFFF', { opacity: 0.9 }),
      txt('pv-line-2', 'Ligne manifeste 2', 540, 796, 280, 48, 'toujours monter', 38, '#FFFFFF', {
        fontFamily: 'Inter',
        fontWeight: 'normal',
        align: 'left',
        lineHeight: 1.15,
      }),
      rect('pv-u2', 'Soulignement 2', 540, 844, 272, 2, '#FFFFFF', { opacity: 0.9 }),
    ],
  },
]
