import { describe, expect, it } from 'vitest'
import { tools } from '../../registry'
import { qaTools } from './index'

const expected = [
  'generator-wartosci-brzegowych',
  'generator-pairwise',
  'analizator-har',
  'generator-zgloszen-bledow',
  'tester-selektorow',
  'kalkulator-kontrastu-wcag',
]

describe('qaTools', () => {
  it('registers the six Stage D tools without colliding with earlier slugs', () => {
    expect(qaTools.map((tool) => tool.slug)).toEqual(expected)
    const slugs = tools.map((tool) => tool.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of expected) {
      expect(slugs).toContain(slug)
    }
  })

  it('loads a Vue module for every QA tool', async () => {
    for (const tool of qaTools) {
      const loaded = (await tool.component()) as { default?: unknown }
      expect(loaded.default, tool.slug).toBeTruthy()
    }
  })
})
