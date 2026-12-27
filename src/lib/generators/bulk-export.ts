export type BulkExportFormat = 'csv' | 'json' | 'ndjson' | 'sql'

export interface BulkExportOptions {
  format: BulkExportFormat
  tableName?: string
  filenameStem: string
}

const TABLE_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/

export function sanitizeTableName(value: string, fallback = 'dane_testowe'): string {
  const trimmed = value.trim()
  return TABLE_NAME.test(trimmed) ? trimmed : fallback
}

export function recordsToCsv(records: readonly Record<string, unknown>[]): string {
  if (records.length === 0) return ''
  const headers = Object.keys(records[0] ?? {})
  const lines = [headers.map(csvField).join(',')]
  for (const record of records) {
    lines.push(headers.map((header) => csvField(stringifyCell(record[header]))).join(','))
  }
  return lines.join('\n')
}

export function recordsToJson(records: readonly Record<string, unknown>[]): string {
  return JSON.stringify(records, null, 2)
}

export function recordsToNdjson(records: readonly Record<string, unknown>[]): string {
  return records.map((record) => JSON.stringify(record)).join('\n')
}

export function recordsToSql(
  records: readonly Record<string, unknown>[],
  tableName: string,
): string {
  const table = sanitizeTableName(tableName)
  if (records.length === 0) {
    return `-- brak rekordów\n`
  }
  const headers = Object.keys(records[0] ?? {})
  const columns = headers.map(sqlIdent).join(', ')
  return records
    .map((record) => {
      const values = headers.map((header) => sqlLiteral(record[header])).join(', ')
      return `INSERT INTO ${table} (${columns}) VALUES (${values});`
    })
    .join('\n')
}

export function exportRecords(
  records: readonly Record<string, unknown>[],
  options: BulkExportOptions,
): { filename: string; mimeType: string; content: string } {
  switch (options.format) {
    case 'csv':
      return {
        filename: `${options.filenameStem}.csv`,
        mimeType: 'text/csv;charset=utf-8',
        content: `\uFEFF${recordsToCsv(records)}`,
      }
    case 'json':
      return {
        filename: `${options.filenameStem}.json`,
        mimeType: 'application/json;charset=utf-8',
        content: recordsToJson(records),
      }
    case 'ndjson':
      return {
        filename: `${options.filenameStem}.ndjson`,
        mimeType: 'application/x-ndjson;charset=utf-8',
        content: recordsToNdjson(records),
      }
    case 'sql':
      return {
        filename: `${options.filenameStem}.sql`,
        mimeType: 'application/sql;charset=utf-8',
        content: recordsToSql(records, options.tableName ?? 'dane_testowe'),
      }
    default: {
      const unexpected: never = options.format
      throw new RangeError(String(unexpected))
    }
  }
}

export function identifierRecords(
  field: string,
  values: readonly string[],
  extra: Record<string, unknown> = {},
): Record<string, unknown>[] {
  return values.map((value) => ({
    [field]: value,
    dane_testowe: true,
    ...extra,
  }))
}

function csvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`
  }
  return value
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}

function sqlIdent(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  return `'${String(value).replaceAll("'", "''")}'`
}
