# Plume Studio — Éditeur Graphique Web (MVP)

Éditeur graphique web modulaire inspiré de Canva, conçu avec **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand** et **react-konva (Konva.js)**.

## Fonctionnalités

- **Plan de travail 1080 × 1080 px** centré avec contrôle du zoom (`-`, `%`, `+`, taille réelle `100%`) et couleur de fond personnalisable.
- **Typographie** : Ajout de titres, sous-titres et paragraphes ; édition en double-clic directement sur le canevas ou via le panneau latéral droit (police Google Fonts, taille, gras, italique, alignement, couleur, opacité).
- **Formes géométriques** : Rectangles (avec rayon d'arrondi des coins configurable), cercles et pastilles.
- **Import d'images locales** : Glisser-déposer ou sélection de fichiers (`PNG`, `JPG`, `WebP`, `SVG`) via `FileReader`.
- **Manipulation directe (`Konva.Transformer`)** : Sélection au clic, déplacement, redimensionnement normalisé, rotation, désélection au clic sur le fond vide et suppression via `Suppr` / `Backspace`.
- **Gestion des calques & Historique** : Réorganisation avant-plan / arrière-plan (monter, descendre, dupliquer, centrer, supprimer) et **Annuler / Rétablir** (`Ctrl+Z` / `Ctrl+Y`).
- **Modèles prêts à l'emploi** : Compositions multi-éléments 1080×1080 immédiatement personnalisables.
- **Export PNG Haute Qualité** : Export strict de la zone du plan de travail en **2160 × 2160 px** (`pixelRatio: 2`), sans poignées de sélection ni ombre externe.

## Architecture du projet

```text
src/
├── types/
│   └── editor.ts                  # Modèles TypeScript (éléments, historique, store)
├── constants/
│   └── templates.ts               # Modèles 1080×1080, polices et nuancier
├── store/
│   └── useEditorStore.ts          # Store Zustand + pile Undo/Redo + calques
├── components/
│   ├── layout/
│   │   ├── TopBar.tsx             # Titre du projet, Undo/Redo, zoom, export PNG
│   │   ├── LeftSidebar.tsx        # Onglets Texte, Formes, Importer, Modèles
│   │   └── RightSidebar.tsx       # Propriétés contextuelles & liste des calques
│   └── canvas/
│       ├── EditorCanvas.tsx       # Stage/Layer Konva, Transformer, export PNG 2x
│       └── CanvasImageNode.tsx    # Chargement et rendu d'images Konva
├── App.tsx                        # Mise en page principale & raccourcis clavier
├── index.css                      # Tailwind CSS v4 & styles studio
└── main.tsx                       # Point d'entrée React
```

## Démarrage rapide en local

Assurez-vous d'avoir **Node.js 20+** installé sur votre machine :

```bash
npm install
npm run dev
```

Puis ouvrez l'adresse locale affichée dans le terminal (par défaut `http://localhost:5173`).
