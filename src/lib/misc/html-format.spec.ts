import { describe, expect, it } from 'vitest'
import { formatHtml } from './html-format'

describe('formatHtml', () => {
  it('indents nested tags and rejects empty input', () => {
    const result = formatHtml('<div><p>CurlySpare</p></div>')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.html).toContain('<div>')
    expect(result.html).toContain('  <p>')
    expect(result.html).toContain('    CurlySpare')
    expect(formatHtml('').ok).toBe(false)
  })
})
