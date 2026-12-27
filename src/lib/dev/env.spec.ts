import { describe, expect, it } from 'vitest'
import { diffEnv, envToExample, parseEnv } from './env'

describe('parseEnv', () => {
  it('reads keys, export prefixes and quoted values', () => {
    const parsed = parseEnv(`# baza
export API_URL="https://example.com"
TOKEN=abc
EMPTY=
`)
    expect(parsed.entries.map((entry) => [entry.key, entry.value, entry.exported])).toEqual([
      ['API_URL', 'https://example.com', true],
      ['TOKEN', 'abc', false],
      ['EMPTY', '', false],
    ])
    expect(parsed.issues).toEqual([])
  })

  it('detects duplicates, invalid keys and formatting issues', () => {
    const parsed = parseEnv(`FOO=1
FOO=2
1BAD=x
BAR = 3
BAZ=hello world
BROKEN
`)
    expect(parsed.issues.map((issue) => issue.kind)).toEqual([
      'duplicate',
      'invalid-key',
      'spaces-around-equals',
      'unquoted-space',
      'format',
    ])
  })
})

describe('envToExample', () => {
  it('strips values and keeps comments and keys', () => {
    const result = envToExample(`# sekrety
API_KEY=super-secret
export TOKEN="abc 123"
`)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value).toBe(`# sekrety
API_KEY=
export TOKEN=
`)
    }
  })
})

describe('diffEnv', () => {
  it('reports missing and extra keys', () => {
    const diff = diffEnv('A=1\nB=2\nC=3\n', 'B=9\nC=8\nD=7\n')
    expect(diff.missingInRight).toEqual(['A'])
    expect(diff.missingInLeft).toEqual(['D'])
    expect(diff.shared).toEqual(['B', 'C'])
  })
})
