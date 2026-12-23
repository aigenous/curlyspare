import { describe, expect, it } from 'vitest'
import {
  BOUNDARY_CATEGORIES,
  SECURITY_NOTICE,
  boundaryCatalogue,
  exportBoundary,
  itemsInCategory,
  previewValue,
  visibleValue,
} from './boundary'

describe('boundary generator', () => {
  const catalogue = boundaryCatalogue()

  it('covers every required category with unique ids', () => {
    const ids = catalogue.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const category of BOUNDARY_CATEGORIES) {
      expect(itemsInCategory(category, catalogue).length, category).toBeGreaterThan(0)
    }
  })

  it('includes integer limits, zero, minus one and float precision', () => {
    const values = itemsInCategory('liczby', catalogue).map((item) => item.value)
    expect(values).toEqual(expect.arrayContaining(['-128', '127', '-32768', '32767', '-2147483648', '2147483647']))
    expect(values).toEqual(expect.arrayContaining(['-9223372036854775808', '9223372036854775807', '0', '-1']))
    expect(values.some((value) => value.startsWith('0.30000000000000004'))).toBe(true)
  })

  it('builds copy-ready strings of the requested lengths', () => {
    const lengths = itemsInCategory('dlugosci', catalogue)
    expect(lengths.map((item) => item.value.length)).toEqual([0, 1, 255, 256, 1024, 65535])
  })

  it('includes Polish, German, CJK, RTL, emoji ZWJ and zero-width fixtures', () => {
    expect(itemsInCategory('unicode', catalogue).some((item) => item.value.includes('zażółć'))).toBe(true)
    expect(itemsInCategory('unicode', catalogue).some((item) => item.value.includes('ß'))).toBe(true)
    expect(itemsInCategory('unicode', catalogue).some((item) => item.value.includes('漢字'))).toBe(true)
    expect(itemsInCategory('rtl', catalogue).some((item) => item.value.includes('\u202E'))).toBe(true)
    expect(itemsInCategory('emoji', catalogue).some((item) => item.value.includes('\u200D'))).toBe(true)
    expect(itemsInCategory('biale-znaki', catalogue).some((item) => item.value.includes('\u200B'))).toBe(true)
  })

  it('marks XSS, SQLi and path traversal strings as authorized QA only', () => {
    const security = itemsInCategory('bezpieczne-ciagi', catalogue)
    expect(security.length).toBeGreaterThanOrEqual(6)
    expect(security.every((item) => item.sensitive)).toBe(true)
    expect(security.every((item) => item.note === SECURITY_NOTICE)).toBe(true)
    expect(security.some((item) => item.value.includes('<script>'))).toBe(true)
    expect(security.some((item) => item.value.includes("' OR '1'='1"))).toBe(true)
    expect(security.some((item) => item.value.includes('../'))).toBe(true)
  })

  it('exports JSON, CSV and TXT for a selected set', () => {
    const selected = catalogue.filter((item) => item.id === 'zero' || item.id === 'len-0')
    expect(JSON.parse(exportBoundary(selected, 'json'))).toHaveLength(2)
    expect(exportBoundary(selected, 'csv')).toContain('id,category,label,value,note')
    expect(exportBoundary(selected, 'txt')).toContain('Zero')
    expect(visibleValue('')).toBe('∅')
    expect(previewValue('a'.repeat(100)).includes('100 znaków')).toBe(true)
  })
})
