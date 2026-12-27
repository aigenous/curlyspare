import { describe, expect, it } from 'vitest'
import { generateSchemas } from './schema-from-json'

const sample = JSON.stringify({
  id: 1,
  name: 'Ala',
  tags: ['a'],
  address: { city: 'Kraków' },
})

describe('generateSchemas', () => {
  it('builds TypeScript, Zod and JSON Schema from a sample object', () => {
    const result = generateSchemas(sample, {
      rootName: 'User',
      strict: true,
      optional: false,
      draft: '2020-12',
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.typescript).toContain('export interface User')
    expect(result.value.typescript).toContain('id: number')
    expect(result.value.typescript).toContain('city: string')
    expect(result.value.zod).toContain("import { z } from 'zod'")
    expect(result.value.zod).toContain('UserSchema = z.object')
    expect(result.value.zod).toContain('.strict()')
    expect(result.value.jsonSchema).toContain('https://json-schema.org/draft/2020-12/schema')
    expect(result.value.jsonSchema).toContain('"$defs"')
    expect(result.value.jsonSchema).toContain('"additionalProperties": false')
  })

  it('marks missing keys optional when requested and can emit draft-07', () => {
    const result = generateSchemas(
      JSON.stringify([
        { id: 1, name: 'Ala' },
        { id: 2 },
      ]),
      { rootName: 'Row', strict: false, optional: true, draft: 'draft-07' },
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value.typescript).toContain('name?: string')
    expect(result.value.zod).toContain('name: z.string().optional()')
    expect(result.value.jsonSchema).toContain('http://json-schema.org/draft-07/schema#')
    expect(result.value.jsonSchema).toContain('"definitions"')
  })

  it('rejects invalid JSON', () => {
    const result = generateSchemas('{', {
      rootName: 'Root',
      strict: true,
      optional: false,
      draft: 'draft-07',
    })
    expect(result.ok).toBe(false)
  })
})
