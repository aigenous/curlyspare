import { describe, expect, it } from 'vitest'
import { crc32, createZip } from './zip'

describe('createZip', () => {
  it('writes a store-only archive with a local header and EOCD', () => {
    const zip = createZip(
      [
        { path: 'package.json', content: '{"name":"demo"}\n' },
        { path: '.github/workflows/ci.yml', content: 'name: CI\n' },
      ],
      new Date('2026-01-02T03:04:06Z'),
    )
    expect(zip[0]).toBe(0x50)
    expect(zip[1]).toBe(0x4b)
    expect(zip[2]).toBe(0x03)
    expect(zip[3]).toBe(0x04)
    const text = new TextDecoder().decode(zip)
    expect(text).toContain('package.json')
    expect(text).toContain('.github/workflows/ci.yml')
    expect(text).toContain('{"name":"demo"}')
    expect(zip.at(-22)).toBe(0x50)
    expect(zip.at(-21)).toBe(0x4b)
    expect(zip.at(-20)).toBe(0x05)
    expect(zip.at(-19)).toBe(0x06)
  })

  it('computes a known CRC-32 for ASCII', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })
})
