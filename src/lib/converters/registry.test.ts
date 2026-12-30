import { describe, expect, it } from 'vitest'
import { JWT_NOTICE } from './jwt'
import { JWT_SIGN_NOTICE } from './jwt-sign'
import { SHA1_NOTICE } from './hash'
import { converterTools } from '../../tools/converters'

const slugs = [
  'formatowanie-html',
  'formatowanie-json',
  'kodowanie-base64',
  'dekoder-jwt',
  'generator-uuid',
  'walidator-uuid',
  'kodowanie-url',
  'generator-sha256',
  'unix-timestamp',
  'json-na-yaml',
  'json-na-csv',
  'generator-hmac',
  'kodowanie-base32',
  'hex-na-tekst',
  'escape-unicode',
  'formatowanie-xml',
  'parser-url',
  'formatowanie-sql',
  'walidator-json-schema',
  'xml-na-json',
  'json-na-typescript',
  'tester-jsonpath',
  'toml-na-json',
  'curl-na-fetch',
  'generator-jwt',
  'kompresja-gzip',
  'csv-na-markdown',
]

describe('converterTools', () => {
  it('registers the Polish converter slugs', () => {
    expect(converterTools.map((tool) => tool.slug)).toEqual(slugs)
    for (const tool of converterTools) {
      expect(tool.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      expect(tool.title.length).toBeGreaterThan(0)
      expect(tool.description.length).toBeGreaterThan(0)
      expect(tool.keywords.length).toBeGreaterThan(0)
      expect(['walidatory', 'generatory', 'konwertery', 'kalkulatory', 'formatery', 'kodowanie']).toContain(
        tool.category,
      )
      expect(typeof tool.component).toBe('function')
    }
  })

  it('states that a JWT signature is not verified and that SHA-1 is obsolete', () => {
    expect(converterTools.find((tool) => tool.slug === 'dekoder-jwt')?.disclaimer).toBe(JWT_NOTICE)
    expect(JWT_NOTICE.toLowerCase()).toContain('nie został zweryfikowany')
    expect(converterTools.find((tool) => tool.slug === 'generator-sha256')?.disclaimer).toBe(SHA1_NOTICE)
    expect(converterTools.find((tool) => tool.slug === 'generator-jwt')?.disclaimer).toBe(JWT_SIGN_NOTICE)
    expect(JWT_SIGN_NOTICE.toLowerCase()).toContain('sekret zostaje w przeglądarce')
  })
})
