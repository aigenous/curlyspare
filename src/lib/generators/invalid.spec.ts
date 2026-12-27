import { describe, expect, it } from 'vitest'
import { validateIbanPl } from './iban'
import {
  generateInvalidIbans,
  generateInvalidNips,
  generateInvalidPesels,
  generateInvalidRegons,
} from './invalid'
import { validateNip } from './nip'
import { validatePesel } from './pesel'
import { validateRegon } from './regon'

describe('invalid QA fixtures', () => {
  it('creates PESEL values that fail checksum, length or date checks', () => {
    for (const kind of ['checksum', 'length', 'date'] as const) {
      const values = generateInvalidPesels(5, kind)
      expect(values).toHaveLength(5)
      for (const value of values) {
        expect(validatePesel(value).valid).toBe(false)
      }
    }
  })

  it('creates invalid NIP, REGON and IBAN fixtures', () => {
    for (const value of generateInvalidNips(4, 'checksum')) {
      expect(validateNip(value).valid).toBe(false)
    }
    for (const value of generateInvalidRegons(4, 'length', 9)) {
      expect(validateRegon(value).valid).toBe(false)
    }
    for (const value of generateInvalidIbans(4, 'checksum')) {
      expect(validateIbanPl(value).valid).toBe(false)
    }
  })
})
