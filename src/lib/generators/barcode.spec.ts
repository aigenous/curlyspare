import { describe, expect, it } from 'vitest'
import { barcodeToSvg, encodeBarcode } from './barcode'

describe('barcode rendering', () => {
  it('encodes a published EAN-13 into dark modules and SVG', () => {
    const symbol = encodeBarcode('EAN-13', '5901234123457')
    expect(symbol.modules.length).toBe(95)
    expect(symbol.modules[0]).toBe(true)
    const svg = barcodeToSvg(symbol)
    expect(svg).toContain('<svg')
    expect(svg).toContain('5901234123457')
  })

  it('encodes EAN-8, UPC-A and Code 128', () => {
    expect(encodeBarcode('EAN-8', '96385074').modules.length).toBe(67)
    expect(encodeBarcode('UPC-A', '036000291452').kind).toBe('UPC-A')
    expect(encodeBarcode('CODE-128', 'TEST-123').modules.length).toBeGreaterThan(20)
  })

  it('rejects a damaged EAN-13 checksum', () => {
    expect(() => encodeBarcode('EAN-13', '5901234123458')).toThrow(/cyfrą kontrolną/)
  })
})
