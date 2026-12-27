import { validateIbanPl } from './iban'
import { validateNip } from './nip'
import { validateNrb } from './nrb'
import { validatePesel } from './pesel'
import { validateRegon } from './regon'
import type { ValidationErrorCode } from './validation'

export type BulkValidatorKind = 'pesel' | 'nip' | 'regon' | 'iban'

export interface BulkValidationRow {
  line: number
  value: string
  valid: boolean
  reason: string
}

export interface BulkValidationResult {
  rows: BulkValidationRow[]
  validCount: number
  invalidCount: number
}

const REASONS: Record<ValidationErrorCode, string> = {
  empty: 'Pusty wiersz.',
  'invalid-characters': 'Niedozwolone znaki.',
  'invalid-length': 'Niepoprawna długość.',
  'invalid-format': 'Niepoprawny format.',
  'invalid-checksum': 'Niepoprawna suma kontrolna.',
  'invalid-date': 'Nieistniejąca data.',
  'unsupported-country': 'Ten kraj nie jest obsługiwany.',
}

export function splitBulkValues(text: string): string[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const values: string[] = []
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim()
    if (!line) continue
    if (index === 0 && looksLikeHeader(line)) continue
    values.push(firstCsvCell(line))
  }
  return values
}

export function validateBulk(kind: BulkValidatorKind, text: string): BulkValidationResult {
  const values = splitBulkValues(text)
  const rows = values.map((value, index) => validateOne(kind, value, index + 1))
  return {
    rows,
    validCount: rows.filter((row) => row.valid).length,
    invalidCount: rows.filter((row) => !row.valid).length,
  }
}

export function bulkResultsToRecords(result: BulkValidationResult): Record<string, unknown>[] {
  return result.rows.map((row) => ({
    wiersz: row.line,
    wartosc: row.value,
    poprawny: row.valid,
    powod: row.reason,
  }))
}

function validateOne(kind: BulkValidatorKind, value: string, line: number): BulkValidationRow {
  const cleaned = value.replace(/^\[TEST\]\s*/i, '').trim()
  switch (kind) {
    case 'pesel':
      return fromResult(line, cleaned, validatePesel(cleaned))
    case 'nip':
      return fromResult(line, cleaned, validateNip(cleaned))
    case 'regon':
      return fromResult(line, cleaned, validateRegon(cleaned))
    case 'iban': {
      const compact = cleaned.replace(/[\s-]/g, '').toUpperCase()
      if (/^[A-Z]{2}/.test(compact)) {
        const iban = validateIbanPl(cleaned)
        if (!iban.valid) return fromResult(line, cleaned, iban)
        return fromResult(line, cleaned, validateNrb(cleaned))
      }
      return fromResult(line, cleaned, validateNrb(cleaned))
    }
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

function fromResult(
  line: number,
  value: string,
  result: { valid: true } | { valid: false; error: ValidationErrorCode },
): BulkValidationRow {
  if (result.valid) {
    return { line, value, valid: true, reason: 'Poprawny format i suma kontrolna.' }
  }
  return { line, value, valid: false, reason: REASONS[result.error] }
}

function looksLikeHeader(line: string): boolean {
  return /^(pesel|nip|regon|iban|nrb|wartosc|value|numer)\b/i.test(firstCsvCell(line))
}

function firstCsvCell(line: string): string {
  if (!line.includes(',') && !line.includes(';') && !line.includes('\t')) {
    return line
  }
  const separator = line.includes(';') && !line.includes(',') ? ';' : line.includes('\t') ? '\t' : ','
  if (line.startsWith('"')) {
    const match = /^"((?:[^"]|"")*)"/.exec(line)
    return (match?.[1] ?? line).replaceAll('""', '"').trim()
  }
  return (line.split(separator)[0] ?? line).trim()
}
