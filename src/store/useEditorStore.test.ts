import { beforeEach, describe, expect, it } from 'vitest'
import { DESIGN_TEMPLATES } from '../constants/templates'
import { useEditorStore } from './useEditorStore'

const initialState = useEditorStore.getState()
const store = () => useEditorStore.getState()

beforeEach(() => {
  useEditorStore.setState(initialState, true)
})

describe('ajout d’éléments', () => {
  it('ajoute un titre centré, sélectionné, et enregistre l’historique', () => {
    const id = store().addText('heading')
    const { elements, selectedId, past } = store()

    expect(elements).toHaveLength(1)
    expect(elements[0]).toMatchObject({ id, type: 'text', name: 'Titre' })
    expect(selectedId).toBe(id)
    expect(past).toHaveLength(1)

    const el = elements[0]
    expect(el.x + el.width / 2).toBeCloseTo(store().canvasWidth / 2, 0)
  })

  it('ajoute chaque forme prédéfinie', () => {
    const presets = ['rect', 'rounded-rect', 'circle', 'pill', 'line', 'frame'] as const
    presets.forEach((p) => store().addShape(p))
    const types = store().elements.map((el) => el.type)
    expect(types).toEqual(['rect', 'rect', 'circle', 'rect', 'rect', 'rect'])
  })

  it('ajoute deux textes pour une association typographique', () => {
    store().addTextPairing('editorial')
    expect(store().elements).toHaveLength(2)
    expect(store().past).toHaveLength(1)
  })

  it('redimensionne une image importée pour tenir dans le plan de travail', () => {
    store().addImageFromDataUrl('data:image/png;base64,xx', 'photo.png', 4000, 2000)
    const img = store().elements[0]
    const maxDim = Math.round(Math.min(store().canvasWidth, store().canvasHeight) * 0.64)
    expect(img.type).toBe('image')
    expect(Math.max(img.width, img.height)).toBeLessThanOrEqual(maxDim)
    expect(img.width / img.height).toBeCloseTo(2, 1)
    expect(store().uploadedAssets).toHaveLength(1)
  })
})

describe('annuler / rétablir', () => {
  it('annule puis rétablit un ajout', () => {
    const id = store().addShape('circle')
    store().undo()
    expect(store().elements).toHaveLength(0)
    expect(store().selectedId).toBeNull()

    store().redo()
    expect(store().elements.map((el) => el.id)).toEqual([id])
    expect(store().selectedId).toBe(id)
  })

  it('une nouvelle action vide la pile « rétablir »', () => {
    store().addShape('rect')
    store().undo()
    expect(store().future).toHaveLength(1)
    store().addShape('circle')
    expect(store().future).toHaveLength(0)
  })

  it('fusionne les modifications rapides partageant une clé', () => {
    const id = store().addShape('rect')
    const before = store().past.length
    store().updateElement(id, { opacity: 0.9 }, { coalesceKey: 'opacity' })
    store().updateElement(id, { opacity: 0.8 }, { coalesceKey: 'opacity' })
    store().updateElement(id, { opacity: 0.7 }, { coalesceKey: 'opacity' })
    expect(store().past.length).toBe(before + 1)

    store().undo()
    expect(store().elements[0].opacity).toBe(1)
  })

  it('n’enregistre pas d’historique si recordHistory vaut false', () => {
    const id = store().addShape('rect')
    const before = store().past.length
    store().updateElement(id, { x: 10 }, { recordHistory: false })
    expect(store().past.length).toBe(before)
    expect(store().elements[0].x).toBe(10)
  })

  it('limite l’historique à 50 étapes', () => {
    for (let i = 0; i < 60; i++) store().addShape('rect')
    expect(store().past).toHaveLength(50)
  })

  it('annule un changement de format', () => {
    store().setCanvasSize(1920, 1080)
    expect(store().canvasWidth).toBe(1920)
    store().undo()
    expect(store().canvasWidth).toBe(1080)
    expect(store().canvasHeight).toBe(1080)
  })
})

describe('calques et manipulation', () => {
  it('monte et descend un calque', () => {
    const a = store().addShape('rect')
    const b = store().addShape('circle')
    store().moveLayerDown(b)
    expect(store().elements.map((el) => el.id)).toEqual([b, a])
    store().moveLayerUp(b)
    expect(store().elements.map((el) => el.id)).toEqual([a, b])
  })

  it('ignore les déplacements hors limites', () => {
    const a = store().addShape('rect')
    const before = store().past.length
    store().moveLayerUp(a)
    store().moveLayerDown(a)
    expect(store().past.length).toBe(before)
  })

  it('duplique un élément avec un décalage', () => {
    const id = store().addShape('rect')
    store().duplicateElement(id)
    const [src, copy] = store().elements
    expect(copy.id).not.toBe(src.id)
    expect(copy.name).toBe(`${src.name} (copie)`)
    expect(copy.x).toBe(src.x + 28)
    expect(store().selectedId).toBe(copy.id)
  })

  it('centre un rectangle et un cercle', () => {
    const r = store().addShape('rect')
    const c = store().addShape('circle')
    store().updateElement(r, { x: 0, y: 0 })
    store().updateElement(c, { x: 0, y: 0 })
    store().centerElement(r)
    store().centerElement(c)
    const [rect, circle] = store().elements
    const { canvasWidth: w, canvasHeight: h } = store()
    expect(rect.x).toBe(Math.round((w - rect.width) / 2))
    expect(rect.y).toBe(Math.round((h - rect.height) / 2))
    expect(circle.x).toBe(w / 2)
    expect(circle.y).toBe(h / 2)
  })

  it('supprime l’élément sélectionné', () => {
    store().addShape('rect')
    store().deleteSelected()
    expect(store().elements).toHaveLength(0)
    expect(store().selectedId).toBeNull()
  })
})

describe('plan de travail', () => {
  it('borne la taille entre 200 et 4000 px', () => {
    store().setCanvasSize(50, 9999)
    expect(store().canvasWidth).toBe(200)
    expect(store().canvasHeight).toBe(4000)
  })

  it('borne le zoom entre 15 % et 250 %', () => {
    store().setZoom(10)
    expect(store().zoom).toBe(2.5)
    store().setZoom(0)
    expect(store().zoom).toBe(0.15)
  })

  it('applique un modèle avec son format et de nouveaux identifiants', () => {
    const template = DESIGN_TEMPLATES.find((t) => t.category === 'insta-story')!
    store().applyTemplate(template)
    const s = store()
    expect(s.canvasWidth).toBe(template.width)
    expect(s.canvasHeight).toBe(template.height)
    expect(s.canvasBackground).toBe(template.canvasBackground)
    expect(s.projectTitle).toBe(template.name)
    expect(s.elements).toHaveLength(template.elements.length)
    const templateIds = new Set(template.elements.map((el) => el.id))
    expect(s.elements.some((el) => templateIds.has(el.id))).toBe(false)
  })

  it('vide le plan de travail de façon annulable', () => {
    store().addShape('rect')
    store().setCanvasBackground('#000000')
    store().clearCanvas()
    expect(store().elements).toHaveLength(0)
    expect(store().canvasBackground).toBe('#FFFFFF')
    store().undo()
    expect(store().elements).toHaveLength(1)
  })
})
