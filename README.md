# Plume Studio — Éditeur Graphique Web

Éditeur graphique web modulaire inspiré de Canva et d'Adobe Express, conçu avec **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand** et **react-konva (Konva.js)**.

🌐 **Démo en ligne :** https://pmponlu.github.io/plume-studio/

## Fonctionnalités

- **Formats multiples** : choix du format depuis la barre supérieure, le panneau de gauche ou le panneau de droite, avec dimensions personnalisables (200 à 4000 px).

  | Format | Dimensions |
  | --- | --- |
  | Présentation PPT (16:9) | 1920 × 1080 |
  | Publication Instagram (1:1) | 1080 × 1080 |
  | Story / Reel Instagram (9:16) | 1080 × 1920 |
  | Logo & Icône (1:1) | 800 × 800 |
  | Affiche / Portrait (4:5) | 1080 × 1350 |

- **Modèles prêts à l'emploi** (13), filtrables par catégorie : pitch deck, bilan chiffré, présentation créative, annonce produit, carrousel, citation, story événement, story promo, logos (tech, maison éditoriale, studio créatif), affiche d'exposition… Appliquer un modèle bascule automatiquement le plan de travail au bon format.
- **Typographie** : titres, sous-titres, paragraphes et *duos typographiques* (éditorial, keynote, minimal). Édition en double-clic sur le canevas, via la barre d'outils flottante ou le panneau de droite (police Google Fonts, taille, gras, italique, alignement, couleur, opacité).
- **Formes** : carré, rectangle arrondi, cercle, capsule, ligne séparatrice et carte encadrée ; rayon d'arrondi réglable.
- **Import d'images locales** : glisser-déposer ou sélection de fichiers (`PNG`, `JPG`, `WebP`, `SVG`), redimensionnées automatiquement pour tenir dans le plan de travail.
- **Manipulation directe (`Konva.Transformer`)** : sélection, déplacement, redimensionnement, rotation, désélection au clic sur le fond, suppression via `Suppr` / `Backspace`.
- **Barre d'outils flottante contextuelle** au-dessus de l'élément sélectionné (style Canva / Adobe Express).
- **Calques** : monter / descendre, dupliquer, centrer sur la page, supprimer.
- **Historique** : Annuler / Rétablir (`Ctrl+Z` / `Ctrl+Y`, ou `⌘` sur macOS), 50 étapes, avec regroupement des modifications continues (curseurs, couleurs).
- **Zoom** : zoom avant / arrière (15 % à 250 %) et ajustement automatique à l'écran.
- **Export PNG haute qualité** : export de la zone du plan de travail en **2× sa résolution** (ex. 3840 × 2160 pour une slide 16:9), sans poignées de sélection. Fichier nommé `<titre-du-projet>-<largeur>x<hauteur>.png`.

## Architecture du projet

```text
src/
├── types/
│   └── editor.ts                  # Modèles TypeScript (éléments, formats, historique, store)
├── constants/
│   ├── templates.ts               # Formats, modèles, polices et nuancier
│   └── templates.test.ts          # Tests de cohérence formats / modèles
├── store/
│   ├── useEditorStore.ts          # Store Zustand + pile Undo/Redo + calques
│   └── useEditorStore.test.ts     # Tests unitaires du store
├── components/
│   ├── layout/
│   │   ├── TopBar.tsx             # Titre, sélecteur de format, Undo/Redo, export
│   │   ├── LeftSidebar.tsx        # Onglets Modèles, Texte, Formes, Importer
│   │   └── RightSidebar.tsx       # Format, propriétés contextuelles & calques
│   └── canvas/
│       ├── EditorCanvas.tsx       # Stage Konva, Transformer, barre flottante, zoom, export PNG
│       └── CanvasImageNode.tsx    # Chargement et rendu d'images Konva
├── App.tsx                        # Mise en page principale & raccourcis clavier
├── index.css                      # Tailwind CSS v4 & styles studio
└── main.tsx                       # Point d'entrée React
```

## Démarrage rapide en local

Prérequis : **Node.js 20+**.

```bash
npm install
npm run dev
```

Puis ouvrez l'adresse locale affichée dans le terminal (par défaut `http://localhost:5173`).

## Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build de production |
| `npm run lint` | Analyse statique avec oxlint |
| `npm test` | Tests unitaires (Vitest) |
| `npm run test:watch` | Tests en mode surveillance |
| `npm run deploy` | Build puis publication de `dist/` sur la branche `gh-pages` |

## Déploiement

Le site est servi par **GitHub Pages** depuis la branche `gh-pages`. Le build utilise un chemin de base relatif (`base: './'`), il fonctionne donc sous n'importe quel sous-chemin.

```bash
npm run deploy
```

Le bundle est découpé en chunks (`react-vendor`, `konva-vendor`, `vendor`, code applicatif) pour un meilleur cache navigateur entre deux déploiements.
