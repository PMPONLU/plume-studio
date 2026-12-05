import { describe, expect, it } from 'vitest'
import {
  DESIGN_TEMPLATES,
  FORMAT_PRESETS,
  TEMPLATE_CATEGORIES,
} from './templates'

describe('modèles et formats', () => {
  it('chaque format a une catégorie de modèles correspondante', () => {
    const categories = new Set(TEMPLATE_CATEGORIES.map((c) => c.id))
    FORMAT_PRESETS.forEach((f) => expect(categories.has(f.category)).toBe(true))
  })

  it('chaque catégorie possède au moins un modèle', () => {
    FORMAT_PRESETS.forEach((f) => {
      expect(DESIGN_TEMPLATES.some((t) => t.category === f.category)).toBe(true)
    })
  })

  it('les identifiants de modèles sont uniques', () => {
    const ids = DESIGN_TEMPLATES.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('chaque modèle utilise les dimensions de son format', () => {
    DESIGN_TEMPLATES.forEach((t) => {
      const format = FORMAT_PRESETS.find((f) => f.category === t.category)!
      expect([t.id, t.width, t.height]).toEqual([t.id, format.width, format.height])
    })
  })

  it('les éléments d’un modèle ont des identifiants uniques', () => {
    DESIGN_TEMPLATES.forEach((t) => {
      const ids = t.elements.map((el) => el.id)
      expect(new Set(ids).size, t.id).toBe(ids.length)
    })
  })
})
