import { describe, expect, it } from 'vitest'
import { convertMeasure } from './measure'

describe('convertMeasure', () => {
  it('converts metres to centimetres and rejects mixed kinds', () => {
    expect(convertMeasure('1', 'm', 'cm')).toEqual({ ok: true, text: '100' })
    expect(convertMeasure('0', 'C', 'F')).toEqual({ ok: true, text: '32' })
    expect(convertMeasure('1', 'm', 'kg').ok).toBe(false)
  })
})
