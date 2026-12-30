import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  generatorDisclaimer,
  gtinDisclaimer,
  idDocumentDisclaimer,
  isbnValidatorDisclaimer,
  personTestDisclaimer,
  vatValidatorDisclaimer,
  vinValidatorDisclaimer,
} from '../../brand'
import { generatorTools } from './index'

const sharedDisclaimer = new Set([
  'generator-pesel',
  'generator-nip',
  'generator-regon',
  'generator-krs',
  'generator-iban',
])

describe('generator registry', () => {
  it('registers each identifier tool with its disclaimer', () => {
    const slugs = generatorTools.map((tool) => tool.slug)
    expect(slugs).toEqual([
      'generator-pesel',
      'walidator-pesel',
      'generator-nip',
      'walidator-nip',
      'generator-regon',
      'walidator-regon',
      'numer-dowodu-osobistego',
      'generator-numeru-dowodu',
      'numer-paszportu',
      'generator-numeru-paszportu',
      'generator-krs',
      'walidator-krs',
      'generator-ean',
      'walidator-ean',
      'walidator-vat-ue',
      'walidator-vin',
      'konwerter-isbn',
      'generator-danych-testowych',
      'generator-iban',
      'walidator-iban',
    ])
    const own: Record<string, string> = {
      'numer-dowodu-osobistego': idDocumentDisclaimer,
      'generator-numeru-dowodu': idDocumentDisclaimer,
      'numer-paszportu': idDocumentDisclaimer,
      'generator-numeru-paszportu': idDocumentDisclaimer,
      'generator-ean': gtinDisclaimer,
      'walidator-ean': gtinDisclaimer,
      'walidator-vat-ue': vatValidatorDisclaimer,
      'walidator-vin': vinValidatorDisclaimer,
      'konwerter-isbn': isbnValidatorDisclaimer,
      'generator-danych-testowych': personTestDisclaimer,
    }
    for (const tool of generatorTools) {
      expect(['generatory', 'walidatory']).toContain(tool.category)
      expect(tool.title.trim().length).toBeGreaterThan(0)
      expect(tool.description.trim().length).toBeGreaterThan(0)
      expect(tool.keywords.length).toBeGreaterThan(0)
      if (
        tool.slug === 'walidator-pesel' ||
        tool.slug === 'walidator-nip' ||
        tool.slug === 'walidator-regon' ||
        tool.slug === 'walidator-krs' ||
        tool.slug === 'walidator-iban'
      ) {
        expect(tool.disclaimer).toBeUndefined()
        continue
      }
      if (sharedDisclaimer.has(tool.slug)) {
        expect(tool.disclaimer, tool.slug).toBe(generatorDisclaimer)
        continue
      }
      expect(tool.disclaimer, tool.slug).toBe(own[tool.slug])
      expect(tool.disclaimer, tool.slug).not.toBe(generatorDisclaimer)
    }
  })

  it('keeps the test-person page off fake-identity and registration wording', () => {
    const tool = generatorTools.find((item) => item.slug === 'generator-danych-testowych')
    expect(tool).toBeDefined()
    if (!tool) return
    const here = dirname(fileURLToPath(import.meta.url))
    const screen = readFileSync(join(here, 'test-person-generator/TestPersonGenerator.vue'), 'utf8')
    const copy = [tool.title, tool.description, tool.disclaimer ?? '', ...tool.keywords, screen]
      .join('\n')
      .toLowerCase()
    for (const phrase of ['fake', 'fałszywy', 'falszywy', 'do rejestracji', 'for registration', 'do weryfikacji']) {
      expect(copy.includes(phrase), phrase).toBe(false)
    }
    expect(tool.disclaimer).toContain('rekord jej nie dotyczy')
    expect(tool.disclaimer).toContain('wyłącznie do testowania oprogramowania')
  })
})
