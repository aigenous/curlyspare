import { describe, expect, it } from 'vitest'
import { tools } from '.'
import { categories } from './index'
import { legacyAnchorRedirect, primaryGroupFor, relatedInGroup } from './catalogue'

describe('landing catalogue', () => {
  it('maps every registered tool onto a Linia category', () => {
    expect(categories).toEqual([
      'walidatory',
      'generatory',
      'konwertery',
      'kalkulatory',
      'formatery',
      'kodowanie',
    ])
    expect(tools).toHaveLength(65)
    for (const tool of tools) {
      expect(categories).toContain(tool.category)
      expect(primaryGroupFor(tool.slug).anchor).toBe(tool.category)
    }
  })

  it('lists related tools from the same category', () => {
    const related = relatedInGroup('generator-pesel', tools)
    expect(related.length).toBeGreaterThan(0)
    expect(related.every((item) => item.slug !== 'generator-pesel')).toBe(true)
    expect(related.every((item) => tools.find((tool) => tool.slug === item.slug)?.category === 'generatory')).toBe(
      true,
    )
  })

  it('redirects retired catalogue anchors to the category section', () => {
    expect(legacyAnchorRedirect('#polskie-identyfikatory')).toBe('kategorie')
    expect(legacyAnchorRedirect('#identyfikatory')).toBe('kategorie')
    expect(legacyAnchorRedirect('#tekst')).toBeNull()
  })
})
