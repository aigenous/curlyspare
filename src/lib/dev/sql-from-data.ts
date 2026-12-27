import { parseCsv, type CsvDelimiter } from '../converters/csv'
import { assertNever, err, ok, type Result } from './result'

export type SqlDialect = 'postgresql' | 'mysql' | 'sqlite'
export type SqlSourceKind = 'json' | 'csv'

export interface SqlGenerateOptions {
  dialect: SqlDialect
  tableName: string
  sourceKind: SqlSourceKind
  delimiter?: CsvDelimiter
}

type InferredType = 'integer' | 'numeric' | 'boolean' | 'timestamp' | 'text'

interface Column {
  name: string
  type: InferredType
  nullable: boolean
}

const TABLE_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/
const INTEGER = /^-?(0|[1-9]\d*)$/
const NUMERIC = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/
const TIMESTAMP = /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function quoteIdent(name: string, dialect: SqlDialect): string {
  switch (dialect) {
    case 'postgresql':
    case 'sqlite':
      return `"${name.replaceAll('"', '""')}"`
    case 'mysql':
      return `\`${name.replaceAll('`', '``')}\``
    default:
      return assertNever(dialect)
  }
}

function sqlType(type: InferredType, dialect: SqlDialect): string {
  switch (dialect) {
    case 'postgresql':
      switch (type) {
        case 'integer':
          return 'BIGINT'
        case 'numeric':
          return 'NUMERIC'
        case 'boolean':
          return 'BOOLEAN'
        case 'timestamp':
          return 'TIMESTAMPTZ'
        case 'text':
          return 'TEXT'
        default:
          return assertNever(type)
      }
    case 'mysql':
      switch (type) {
        case 'integer':
          return 'BIGINT'
        case 'numeric':
          return 'DECIMAL(20,6)'
        case 'boolean':
          return 'TINYINT(1)'
        case 'timestamp':
          return 'DATETIME'
        case 'text':
          return 'TEXT'
        default:
          return assertNever(type)
      }
    case 'sqlite':
      switch (type) {
        case 'integer':
          return 'INTEGER'
        case 'numeric':
          return 'REAL'
        case 'boolean':
          return 'INTEGER'
        case 'timestamp':
          return 'TEXT'
        case 'text':
          return 'TEXT'
        default:
          return assertNever(type)
      }
    default:
      return assertNever(dialect)
  }
}

function classify(value: unknown): InferredType | 'null' {
  if (value === null || value === undefined || value === '') return 'null'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'numeric'
  const text = String(value).trim()
  if (text === 'true' || text === 'false') return 'boolean'
  if (INTEGER.test(text)) return 'integer'
  if (NUMERIC.test(text)) return 'numeric'
  if (TIMESTAMP.test(text)) return 'timestamp'
  return 'text'
}

function mergeType(current: InferredType | null, next: InferredType | 'null'): InferredType | null {
  if (next === 'null') return current
  if (current === null) return next
  if (current === next) return current
  if ((current === 'integer' && next === 'numeric') || (current === 'numeric' && next === 'integer')) return 'numeric'
  return 'text'
}

function sanitizeTableName(value: string): Result<string> {
  const trimmed = value.trim()
  if (!TABLE_NAME.test(trimmed)) return err('Nazwa tabeli może zawierać litery, cyfry i podkreślenie.')
  return ok(trimmed)
}

function recordsFromJson(input: string): Result<Record<string, unknown>[]> {
  let parsed: unknown
  try {
    parsed = JSON.parse(input) as unknown
  } catch {
    return err('Niepoprawny JSON.')
  }
  if (isRecord(parsed)) return ok([parsed])
  if (!Array.isArray(parsed)) return err('Oczekiwano obiektu JSON albo tablicy obiektów.')
  if (parsed.length === 0) return err('Pusta tablica nie zawiera wierszy.')
  if (!parsed.every((item) => isRecord(item))) return err('Tablica JSON musi zawierać obiekty.')
  return ok(parsed)
}

function recordsFromCsv(input: string, delimiter: CsvDelimiter): Result<Record<string, unknown>[]> {
  const parsed = parseCsv(input, delimiter)
  if (!parsed.ok) return parsed
  const rows = parsed.value.filter((row, index) => !(index === parsed.value.length - 1 && row.length === 1 && row[0] === ''))
  if (rows.length < 2) return err('CSV wymaga nagłówka i co najmniej jednego wiersza.')
  const headers = rows[0] ?? []
  if (headers.length === 0 || headers.some((header) => header.trim() === '')) return err('CSV: pusty nagłówek.')
  const seen = new Set<string>()
  for (const header of headers) {
    if (seen.has(header)) return err(`CSV: powtórzony nagłówek „${header}”.`)
    seen.add(header)
  }
  return ok(
    rows.slice(1).map((row) => {
      const record: Record<string, unknown> = {}
      headers.forEach((header, index) => {
        record[header] = row[index] ?? ''
      })
      return record
    }),
  )
}

function inferColumns(records: readonly Record<string, unknown>[]): Column[] {
  const names: string[] = []
  const seen = new Set<string>()
  for (const record of records) {
    for (const key of Object.keys(record)) {
      if (seen.has(key)) continue
      seen.add(key)
      names.push(key)
    }
  }
  return names.map((name) => {
    let type: InferredType | null = null
    let nullable = false
    for (const record of records) {
      if (!(name in record) || record[name] === null || record[name] === undefined || record[name] === '') {
        nullable = true
        continue
      }
      type = mergeType(type, classify(record[name]))
    }
    return { name, type: type ?? 'text', nullable }
  })
}

function literal(value: unknown, type: InferredType, dialect: SqlDialect): string {
  if (value === null || value === undefined || value === '') return 'NULL'
  switch (type) {
    case 'integer':
    case 'numeric':
      return String(value).trim()
    case 'boolean': {
      const truthy = value === true || String(value).trim() === 'true'
      if (dialect === 'postgresql') return truthy ? 'TRUE' : 'FALSE'
      return truthy ? '1' : '0'
    }
    case 'timestamp':
    case 'text':
      return `'${String(value).replaceAll("'", "''")}'`
    default:
      return assertNever(type)
  }
}

export function generateSql(source: string, options: SqlGenerateOptions): Result<string> {
  const table = sanitizeTableName(options.tableName)
  if (!table.ok) return table
  const records =
    options.sourceKind === 'json'
      ? recordsFromJson(source)
      : recordsFromCsv(source, options.delimiter ?? ',')
  if (!records.ok) return records
  const columns = inferColumns(records.value)
  if (columns.length === 0) return err('Brak kolumn do utworzenia tabeli.')

  const ident = (name: string) => quoteIdent(name, options.dialect)
  const tableSql = ident(table.value)
  const columnSql = columns
    .map((column) => `  ${ident(column.name)} ${sqlType(column.type, options.dialect)}${column.nullable ? '' : ' NOT NULL'}`)
    .join(',\n')
  const create = `CREATE TABLE ${tableSql} (\n${columnSql}\n);`
  const inserts = records.value.map((record) => {
    const names = columns.map((column) => ident(column.name)).join(', ')
    const values = columns.map((column) => literal(record[column.name], column.type, options.dialect)).join(', ')
    return `INSERT INTO ${tableSql} (${names}) VALUES (${values});`
  })
  return ok(`${create}\n\n${inserts.join('\n')}\n`)
}
