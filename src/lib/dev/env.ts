import { err, ok, type Result } from './result'

export interface EnvEntry {
  key: string
  value: string
  line: number
  raw: string
  exported: boolean
  quoted: '"' | "'" | null
}

export interface EnvIssue {
  line: number
  kind: 'duplicate' | 'format' | 'invalid-key' | 'unquoted-space' | 'spaces-around-equals'
  message: string
}

export interface ParsedEnv {
  entries: EnvEntry[]
  issues: EnvIssue[]
  comments: { line: number; text: string }[]
}

export interface EnvDiff {
  missingInLeft: string[]
  missingInRight: string[]
  shared: string[]
  duplicateLeft: string[]
  duplicateRight: string[]
}

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

function unquote(value: string): { value: string; quoted: '"' | "'" | null; issue?: string } {
  const trimmed = value.trim()
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    const quote = trimmed[0] as '"' | "'"
    if (trimmed.length < 2 || !trimmed.endsWith(quote)) {
      return { value: trimmed, quoted: quote, issue: 'Niedomknięty cudzysłów.' }
    }
    const inner = trimmed.slice(1, -1)
    const decoded = quote === '"' ? inner.replaceAll('\\n', '\n').replaceAll('\\"', '"').replaceAll('\\\\', '\\') : inner
    return { value: decoded, quoted: quote }
  }
  return { value: trimmed, quoted: null }
}

export function parseEnv(source: string): ParsedEnv {
  const entries: EnvEntry[] = []
  const issues: EnvIssue[] = []
  const comments: { line: number; text: string }[] = []
  const seen = new Map<string, number>()
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/)

  lines.forEach((raw, index) => {
    const line = index + 1
    const trimmed = raw.trim()
    if (trimmed === '') return
    if (trimmed.startsWith('#')) {
      comments.push({ line, text: raw })
      return
    }

    let body = trimmed
    let exported = false
    if (body.startsWith('export ')) {
      exported = true
      body = body.slice(7).trim()
    }

    const eq = body.indexOf('=')
    if (eq === -1) {
      issues.push({ line, kind: 'format', message: `Wiersz ${line}: brak znaku =.` })
      return
    }

    const key = body.slice(0, eq).trim()
    const rawValue = body.slice(eq + 1)
    if (body.slice(0, eq) !== key || rawValue.startsWith(' ') || body[eq - 1] === ' ') {
      issues.push({
        line,
        kind: 'spaces-around-equals',
        message: `Wiersz ${line}: spacje wokół = przy kluczu ${key || '(pusty)'}.`,
      })
    }
    if (!KEY_PATTERN.test(key)) {
      issues.push({ line, kind: 'invalid-key', message: `Wiersz ${line}: niepoprawna nazwa klucza „${key}”.` })
    }

    const parsed = unquote(rawValue)
    if (parsed.issue) {
      issues.push({ line, kind: 'format', message: `Wiersz ${line}: ${parsed.issue}` })
    }
    if (parsed.quoted === null && /\s/.test(parsed.value) && parsed.value !== '') {
      issues.push({
        line,
        kind: 'unquoted-space',
        message: `Wiersz ${line}: wartość klucza ${key} zawiera spację bez cudzysłowu.`,
      })
    }

    const previous = seen.get(key)
    if (previous !== undefined) {
      issues.push({
        line,
        kind: 'duplicate',
        message: `Wiersz ${line}: zduplikowany klucz ${key} (wcześniej wiersz ${previous}).`,
      })
    } else {
      seen.set(key, line)
    }

    entries.push({
      key,
      value: parsed.value,
      line,
      raw,
      exported,
      quoted: parsed.quoted,
    })
  })

  return { entries, issues, comments }
}

export function envToExample(source: string): Result<string> {
  const parsed = parseEnv(source)
  if (parsed.entries.length === 0 && source.trim() !== '' && parsed.issues.length > 0) {
    return err(parsed.issues[0]?.message ?? 'Nie udało się odczytać pliku .env.')
  }
  const lines: string[] = []
  const sourceLines = source.replace(/^\uFEFF/, '').split(/\r?\n/)
  const byLine = new Map(parsed.entries.map((entry) => [entry.line, entry]))
  sourceLines.forEach((raw, index) => {
    const line = index + 1
    const entry = byLine.get(line)
    if (!entry) {
      lines.push(raw)
      return
    }
    const prefix = entry.exported ? 'export ' : ''
    lines.push(`${prefix}${entry.key}=`)
  })
  const text = lines.join('\n')
  return ok(text.endsWith('\n') || text === '' ? text : `${text}\n`)
}

export function uniqueKeys(parsed: ParsedEnv): string[] {
  const keys: string[] = []
  const seen = new Set<string>()
  for (const entry of parsed.entries) {
    if (seen.has(entry.key)) continue
    seen.add(entry.key)
    keys.push(entry.key)
  }
  return keys
}

export function duplicateKeys(parsed: ParsedEnv): string[] {
  const counts = new Map<string, number>()
  for (const entry of parsed.entries) {
    counts.set(entry.key, (counts.get(entry.key) ?? 0) + 1)
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key)
}

export function diffEnv(leftSource: string, rightSource: string): EnvDiff {
  const left = parseEnv(leftSource)
  const right = parseEnv(rightSource)
  const leftKeys = new Set(uniqueKeys(left))
  const rightKeys = new Set(uniqueKeys(right))
  const missingInRight = [...leftKeys].filter((key) => !rightKeys.has(key)).sort()
  const missingInLeft = [...rightKeys].filter((key) => !leftKeys.has(key)).sort()
  const shared = [...leftKeys].filter((key) => rightKeys.has(key)).sort()
  return {
    missingInLeft,
    missingInRight,
    shared,
    duplicateLeft: duplicateKeys(left),
    duplicateRight: duplicateKeys(right),
  }
}
