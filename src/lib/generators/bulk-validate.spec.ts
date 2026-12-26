import { describe, expect, it } from 'vitest'
import { bulkResultsToRecords, splitBulkValues, validateBulk } from './bulk-validate'

describe('bulk validators', () => {
  it('reads lines, skips a header and ignores blank rows', () => {
    expect(splitBulkValues('pesel\n44051401359\n\n44051401358')).toEqual(['44051401359', '44051401358'])
  })

  it('counts valid and invalid PESEL rows and exports reasons', () => {
    const result = validateBulk('pesel', '44051401359\n44051401358\n123')
    expect(result.validCount).toBe(1)
    expect(result.invalidCount).toBe(2)
    expect(result.rows[1]?.reason).toContain('suma kontrolna')
    expect(bulkResultsToRecords(result)[0]).toMatchObject({ poprawny: true })
  })

  it('validates NIP, REGON and IBAN lists', () => {
    expect(validateBulk('nip', '5260250274\n1234563219').validCount).toBe(1)
    expect(validateBulk('regon', '000002217').validCount).toBe(1)
    expect(validateBulk('iban', 'PL61109010140000071219812874').validCount).toBe(1)
  })
})
