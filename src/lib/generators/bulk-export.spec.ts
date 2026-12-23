import { describe, expect, it } from 'vitest'
import {
  exportRecords,
  identifierRecords,
  recordsToCsv,
  recordsToNdjson,
  recordsToSql,
  sanitizeTableName,
} from './bulk-export'

const records = identifierRecords('pesel', ['44051401359', '00222900009'])

describe('bulk exporters', () => {
  it('writes CSV, NDJSON and SQL INSERT statements', () => {
    expect(recordsToCsv(records)).toContain('pesel,dane_testowe')
    expect(recordsToNdjson(records).split('\n')).toHaveLength(2)
    expect(recordsToSql(records, 'osoby')).toContain('INSERT INTO osoby')
    expect(sanitizeTableName('drop table', 'dane_testowe')).toBe('dane_testowe')
  })

  it('builds a downloadable JSON export', () => {
    const exported = exportRecords(records, { format: 'json', filenameStem: 'pesel' })
    expect(exported.filename).toBe('pesel.json')
    expect(JSON.parse(exported.content)).toHaveLength(2)
  })
})
