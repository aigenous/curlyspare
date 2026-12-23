import { describe, expect, it } from 'vitest'
import {
  PAIRWISE_PRESET,
  cartesianCount,
  exportPairwise,
  generatePairwise,
  requiredPairCount,
  uncoveredPairs,
} from './pairwise'

describe('pairwise generator', () => {
  it('covers every pair for two binary parameters with four rows', () => {
    const result = generatePairwise([
      { name: 'A', values: ['1', '2'] },
      { name: 'B', values: ['x', 'y'] },
    ])
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.rows).toHaveLength(4)
    expect(uncoveredPairs(result.parameters, result.rows)).toEqual([])
  })

  it('reduces three binary parameters below the cartesian product and still covers all pairs', () => {
    const parameters = [
      { name: 'A', values: ['1', '2'] },
      { name: 'B', values: ['x', 'y'] },
      { name: 'C', values: ['p', 'q'] },
    ]
    const result = generatePairwise(parameters)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.cartesian).toBe(8)
    expect(result.pairwise).toBeLessThan(8)
    expect(result.pairwise).toBeGreaterThanOrEqual(4)
    expect(uncoveredPairs(result.parameters, result.rows)).toEqual([])
    expect(result.reductionLabel).toBe(`${result.pairwise} zamiast 8 kombinacji`)
  })

  it('covers the browser × OS × role × payment preset', () => {
    const result = generatePairwise(PAIRWISE_PRESET)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.cartesian).toBe(144)
    expect(result.pairwise).toBeLessThan(48)
    expect(result.reductionLabel).toContain('zamiast 144 kombinacji')
    expect(uncoveredPairs(result.parameters, result.rows)).toEqual([])
    expect(requiredPairCount(result.parameters)).toBeGreaterThan(0)
    expect(cartesianCount(PAIRWISE_PRESET)).toBe(144)
  })

  it('rejects empty, duplicate and nameless parameters', () => {
    expect(generatePairwise([]).ok).toBe(false)
    expect(generatePairwise([{ name: 'A', values: [] }]).ok).toBe(false)
    expect(generatePairwise([{ name: '', values: ['1'] }]).ok).toBe(false)
    expect(
      generatePairwise([
        { name: 'A', values: ['1'] },
        { name: 'A', values: ['2'] },
      ]).ok,
    ).toBe(false)
  })

  it('exports CSV, Markdown and JSON', () => {
    const result = generatePairwise(PAIRWISE_PRESET)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(exportPairwise(result, 'csv').split('\n')[0]).toContain('przeglądarka')
    expect(exportPairwise(result, 'markdown')).toContain('| przeglądarka |')
    expect(JSON.parse(exportPairwise(result, 'json')).rows).toHaveLength(result.pairwise)
  })
})
