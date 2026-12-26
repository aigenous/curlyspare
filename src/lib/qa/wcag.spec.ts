import { describe, expect, it } from 'vitest'
import {
  WCAG_AA_LARGE,
  WCAG_AA_NORMAL,
  WCAG_AAA_NORMAL,
  contrastRatio,
  evaluateContrast,
  formatRatio,
  suggestPassingShades,
} from './wcag'

describe('WCAG 2.2 contrast', () => {
  it('gives 21:1 for black on white and 1:1 for identical colours', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5)
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5)
    expect(formatRatio(21)).toBe('21.00:1')
  })

  it('marks AA/AAA badges for a passing and a failing pair', () => {
    const passing = evaluateContrast('#0F172A', '#FFFFFF')
    expect(passing).not.toBeNull()
    expect(passing?.checks.find((check) => check.id === 'aa-normal')?.pass).toBe(true)
    expect(passing?.checks.find((check) => check.id === 'aaa-normal')?.pass).toBe(true)
    expect(passing!.ratio).toBeGreaterThan(WCAG_AAA_NORMAL)

    const failing = evaluateContrast('#94A3B8', '#FFFFFF')
    expect(failing?.checks.find((check) => check.id === 'aa-normal')?.pass).toBe(false)
    expect(failing!.ratio).toBeLessThan(WCAG_AA_NORMAL)
    expect(failing?.checks.find((check) => check.id === 'ui')?.required).toBe(WCAG_AA_LARGE)
  })

  it('rejects invalid HEX', () => {
    expect(contrastRatio('red', '#FFFFFF')).toBeNull()
    expect(evaluateContrast('#GGG', '#000')).toBeNull()
  })

  it('suggests a nearby passing shade when AA fails', () => {
    const suggestions = suggestPassingShades('#94A3B8', '#FFFFFF')
    expect(suggestions.length).toBeGreaterThan(0)
    for (const suggestion of suggestions) {
      expect(suggestion.ratio).toBeGreaterThanOrEqual(WCAG_AA_NORMAL)
    }
    expect(suggestPassingShades('#000000', '#FFFFFF')).toEqual([])
  })
})
