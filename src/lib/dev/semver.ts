import { err, ok, type Result } from './result'

export interface SemVer {
  major: number
  minor: number
  patch: number
  prerelease: string[]
  build: string[]
  raw: string
}

const VERSION =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/

export function parseSemVer(input: string): Result<SemVer> {
  const raw = input.trim().replace(/^v/i, '')
  const match = VERSION.exec(raw)
  if (!match) return err(`Niepoprawna wersja SemVer: ${input.trim() || '(pusta)'}.`)
  return ok({
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
    build: match[5] ? match[5].split('.') : [],
    raw,
  })
}

export function formatSemVer(version: SemVer): string {
  const core = `${version.major}.${version.minor}.${version.patch}`
  const pre = version.prerelease.length > 0 ? `-${version.prerelease.join('.')}` : ''
  const build = version.build.length > 0 ? `+${version.build.join('.')}` : ''
  return `${core}${pre}${build}`
}

function compareIdentifiers(left: string, right: string): number {
  const leftNum = /^\d+$/.test(left)
  const rightNum = /^\d+$/.test(right)
  if (leftNum && rightNum) return Number(left) - Number(right)
  if (leftNum) return -1
  if (rightNum) return 1
  return left < right ? -1 : left > right ? 1 : 0
}

export function compareSemVer(left: SemVer, right: SemVer): number {
  if (left.major !== right.major) return left.major - right.major
  if (left.minor !== right.minor) return left.minor - right.minor
  if (left.patch !== right.patch) return left.patch - right.patch
  if (left.prerelease.length === 0 && right.prerelease.length === 0) return 0
  if (left.prerelease.length === 0) return 1
  if (right.prerelease.length === 0) return -1
  const length = Math.max(left.prerelease.length, right.prerelease.length)
  for (let index = 0; index < length; index += 1) {
    const a = left.prerelease[index]
    const b = right.prerelease[index]
    if (a === undefined) return -1
    if (b === undefined) return 1
    const compared = compareIdentifiers(a, b)
    if (compared !== 0) return compared
  }
  return 0
}

export type BumpKind = 'major' | 'minor' | 'patch' | 'prerelease'

export function bumpSemVer(input: string, kind: BumpKind, identifier = '0'): Result<string> {
  const parsed = parseSemVer(input)
  if (!parsed.ok) return parsed
  const version = parsed.value
  switch (kind) {
    case 'major':
      return ok(`${version.major + 1}.0.0`)
    case 'minor':
      return ok(`${version.major}.${version.minor + 1}.0`)
    case 'patch':
      return ok(`${version.major}.${version.minor}.${version.patch + 1}`)
    case 'prerelease': {
      if (version.prerelease.length === 0) {
        return ok(`${version.major}.${version.minor}.${version.patch + 1}-${identifier}.0`)
      }
      const last = version.prerelease[version.prerelease.length - 1] ?? '0'
      const next = [...version.prerelease]
      if (/^\d+$/.test(last)) next[next.length - 1] = String(Number(last) + 1)
      else next.push('0')
      return ok(`${version.major}.${version.minor}.${version.patch}-${next.join('.')}`)
    }
    default: {
      const unreachable: never = kind
      return unreachable
    }
  }
}

interface Comparator {
  op: '=' | '>' | '>=' | '<' | '<='
  version: SemVer
}

function parsePartial(input: string): Result<{ parts: Array<number | 'x'>; prerelease: string[] }> {
  const raw = input.trim().replace(/^v/i, '')
  if (raw === '*' || raw === 'x' || raw === 'X' || raw === '') {
    return ok({ parts: ['x', 'x', 'x'], prerelease: [] })
  }
  const [core, pre] = raw.split('-', 2)
  const bits = (core ?? '').split('.')
  if (bits.length === 0 || bits.length > 3) return err(`Niepoprawny zakres: ${input}.`)
  const parts: Array<number | 'x'> = []
  for (const bit of bits) {
    if (bit === 'x' || bit === 'X' || bit === '*') parts.push('x')
    else if (/^(0|[1-9]\d*)$/.test(bit)) parts.push(Number(bit))
    else return err(`Niepoprawny zakres: ${input}.`)
  }
  while (parts.length < 3) parts.push('x')
  return ok({ parts, prerelease: pre ? pre.split('.') : [] })
}

function lowerBound(parts: Array<number | 'x'>, prerelease: string[]): SemVer {
  return {
    major: parts[0] === 'x' ? 0 : (parts[0] ?? 0),
    minor: parts[1] === 'x' ? 0 : (parts[1] ?? 0),
    patch: parts[2] === 'x' ? 0 : (parts[2] ?? 0),
    prerelease,
    build: [],
    raw: '',
  }
}

function expandCaret(parts: Array<number | 'x'>, prerelease: string[]): Comparator[] {
  const lower = lowerBound(parts, prerelease)
  let upper: SemVer
  if (parts[0] === 'x') {
    return [{ op: '>=', version: lowerBound(['x', 'x', 'x'], []) }]
  }
  if (lower.major > 0 || parts[1] === 'x') {
    upper = { major: lower.major + 1, minor: 0, patch: 0, prerelease: [], build: [], raw: '' }
  } else if (lower.minor > 0 || parts[2] === 'x') {
    upper = { major: 0, minor: lower.minor + 1, patch: 0, prerelease: [], build: [], raw: '' }
  } else {
    upper = { major: 0, minor: 0, patch: lower.patch + 1, prerelease: [], build: [], raw: '' }
  }
  return [
    { op: '>=', version: lower },
    { op: '<', version: upper },
  ]
}

function expandTilde(parts: Array<number | 'x'>, prerelease: string[]): Comparator[] {
  const lower = lowerBound(parts, prerelease)
  const upper: SemVer =
    parts[1] === 'x'
      ? { major: lower.major + 1, minor: 0, patch: 0, prerelease: [], build: [], raw: '' }
      : { major: lower.major, minor: lower.minor + 1, patch: 0, prerelease: [], build: [], raw: '' }
  return [
    { op: '>=', version: lower },
    { op: '<', version: upper },
  ]
}

function expandX(parts: Array<number | 'x'>): Comparator[] {
  if (parts[0] === 'x') return [{ op: '>=', version: lowerBound(['x', 'x', 'x'], []) }]
  const lower = lowerBound(parts, [])
  if (parts[1] === 'x') {
    return [
      { op: '>=', version: lower },
      { op: '<', version: { major: lower.major + 1, minor: 0, patch: 0, prerelease: [], build: [], raw: '' } },
    ]
  }
  if (parts[2] === 'x') {
    return [
      { op: '>=', version: lower },
      { op: '<', version: { major: lower.major, minor: lower.minor + 1, patch: 0, prerelease: [], build: [], raw: '' } },
    ]
  }
  return [{ op: '=', version: lower }]
}

function parseComparator(token: string): Result<Comparator[]> {
  const trimmed = token.trim()
  if (trimmed === '') return err('Pusty fragment zakresu.')
  if (trimmed.startsWith('^')) {
    const partial = parsePartial(trimmed.slice(1))
    if (!partial.ok) return partial
    return ok(expandCaret(partial.value.parts, partial.value.prerelease))
  }
  if (trimmed.startsWith('~')) {
    const partial = parsePartial(trimmed.slice(1))
    if (!partial.ok) return partial
    return ok(expandTilde(partial.value.parts, partial.value.prerelease))
  }
  const opMatch = /^(>=|<=|>|<|=)?\s*(.+)$/.exec(trimmed)
  if (!opMatch) return err(`Niepoprawny zakres: ${token}.`)
  const op = (opMatch[1] ?? '=') as Comparator['op']
  const partial = parsePartial(opMatch[2] ?? '')
  if (!partial.ok) return partial
  if (partial.value.parts.includes('x')) {
    if (op !== '=') return err(`Zakres z x wymaga dokładnego porównania: ${token}.`)
    return ok(expandX(partial.value.parts))
  }
  const version = lowerBound(partial.value.parts, partial.value.prerelease)
  return ok([{ op, version }])
}

function parseAndRange(range: string): Result<Comparator[]> {
  const hyphen = /^(\S+)\s+-\s+(\S+)$/.exec(range.trim())
  if (hyphen) {
    const left = parsePartial(hyphen[1] ?? '')
    const right = parsePartial(hyphen[2] ?? '')
    if (!left.ok) return left
    if (!right.ok) return right
    return ok([
      { op: '>=', version: lowerBound(left.value.parts, left.value.prerelease) },
      { op: '<=', version: lowerBound(right.value.parts, right.value.prerelease) },
    ])
  }
  const tokens = range.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return err('Pusty zakres SemVer.')
  const comparators: Comparator[] = []
  for (const token of tokens) {
    const parsed = parseComparator(token)
    if (!parsed.ok) return parsed
    comparators.push(...parsed.value)
  }
  return ok(comparators)
}

function matchesComparator(version: SemVer, comparator: Comparator): boolean {
  const compared = compareSemVer(version, comparator.version)
  switch (comparator.op) {
    case '=':
      return compared === 0
    case '>':
      return compared > 0
    case '>=':
      return compared >= 0
    case '<':
      return compared < 0
    case '<=':
      return compared <= 0
    default: {
      const unreachable: never = comparator.op
      return unreachable
    }
  }
}

export function satisfiesSemVer(versionInput: string, rangeInput: string): Result<boolean> {
  const version = parseSemVer(versionInput)
  if (!version.ok) return version
  const unions = rangeInput.split('||')
  if (unions.length === 0) return err('Pusty zakres SemVer.')
  for (const union of unions) {
    const parsed = parseAndRange(union)
    if (!parsed.ok) return parsed
    if (parsed.value.every((comparator) => matchesComparator(version.value, comparator))) return ok(true)
  }
  return ok(false)
}

export function compareSemVerStrings(left: string, right: string): Result<number> {
  const a = parseSemVer(left)
  if (!a.ok) return a
  const b = parseSemVer(right)
  if (!b.ok) return b
  return ok(compareSemVer(a.value, b.value))
}
