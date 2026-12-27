import { toCsv } from './csv'

export interface PairwiseParameter {
  name: string
  values: string[]
}

export type PairwiseRow = Record<string, string>

export interface PairwiseResult {
  ok: true
  parameters: PairwiseParameter[]
  rows: PairwiseRow[]
  cartesian: number
  pairwise: number
  reductionLabel: string
}

export interface PairwiseError {
  ok: false
  error: string
}

export const PAIRWISE_PRESET: PairwiseParameter[] = [
  { name: 'przeglądarka', values: ['Chrome', 'Firefox', 'Safari', 'Edge'] },
  { name: 'system', values: ['Windows', 'macOS', 'Linux', 'Android'] },
  { name: 'rola', values: ['gość', 'użytkownik', 'admin'] },
  { name: 'płatność', values: ['karta', 'BLIK', 'przelew'] },
]

function pairKey(leftName: string, leftValue: string, rightName: string, rightValue: string): string {
  return `${leftName}\u0000${leftValue}\u0000${rightName}\u0000${rightValue}`
}

export function normalizeParameters(parameters: readonly PairwiseParameter[]): PairwiseParameter[] | PairwiseError {
  const cleaned: PairwiseParameter[] = []
  const names = new Set<string>()
  for (const parameter of parameters) {
    const name = parameter.name.trim()
    const values = [...new Set(parameter.values.map((value) => value.trim()).filter((value) => value.length > 0))]
    if (!name && values.length === 0) continue
    if (!name) return { ok: false, error: 'Każdy parametr musi mieć nazwę.' }
    if (values.length === 0) return { ok: false, error: `Parametr „${name}” nie ma żadnej wartości.` }
    if (names.has(name)) return { ok: false, error: `Nazwa parametru „${name}” się powtarza.` }
    names.add(name)
    cleaned.push({ name, values })
  }
  if (cleaned.length === 0) return { ok: false, error: 'Dodaj co najmniej jeden parametr z wartościami.' }
  return cleaned
}

export function cartesianCount(parameters: readonly PairwiseParameter[]): number {
  return parameters.reduce((count, parameter) => count * parameter.values.length, 1)
}

export function requiredPairCount(parameters: readonly PairwiseParameter[]): number {
  let count = 0
  for (let i = 0; i < parameters.length; i += 1) {
    for (let j = i + 1; j < parameters.length; j += 1) {
      count += parameters[i]!.values.length * parameters[j]!.values.length
    }
  }
  return count
}

export function uncoveredPairs(parameters: readonly PairwiseParameter[], rows: readonly PairwiseRow[]): string[] {
  const missing: string[] = []
  for (let i = 0; i < parameters.length; i += 1) {
    for (let j = i + 1; j < parameters.length; j += 1) {
      const left = parameters[i]!
      const right = parameters[j]!
      for (const leftValue of left.values) {
        for (const rightValue of right.values) {
          const covered = rows.some((row) => row[left.name] === leftValue && row[right.name] === rightValue)
          if (!covered) missing.push(`${left.name}=${leftValue} × ${right.name}=${rightValue}`)
        }
      }
    }
  }
  return missing
}

function coverageGain(
  previous: readonly PairwiseParameter[],
  row: PairwiseRow,
  current: PairwiseParameter,
  value: string,
  uncovered: ReadonlySet<string>,
): number {
  let gain = 0
  for (const parameter of previous) {
    const key = pairKey(parameter.name, row[parameter.name] ?? '', current.name, value)
    if (uncovered.has(key)) gain += 1
  }
  return gain
}

function markCovered(
  previous: readonly PairwiseParameter[],
  row: PairwiseRow,
  current: PairwiseParameter,
  uncovered: Set<string>,
): void {
  const currentValue = row[current.name]
  if (currentValue === undefined) return
  for (const parameter of previous) {
    uncovered.delete(pairKey(parameter.name, row[parameter.name] ?? '', current.name, currentValue))
  }
}

function parsePair(key: string): { leftName: string; leftValue: string; rightName: string; rightValue: string } {
  const [leftName, leftValue, rightName, rightValue] = key.split('\u0000')
  return {
    leftName: leftName ?? '',
    leftValue: leftValue ?? '',
    rightName: rightName ?? '',
    rightValue: rightValue ?? '',
  }
}

function fillRemaining(
  previous: readonly PairwiseParameter[],
  row: PairwiseRow,
  current: PairwiseParameter,
  uncovered: ReadonlySet<string>,
): void {
  const currentValue = row[current.name] ?? current.values[0] ?? ''
  for (const parameter of previous) {
    if (row[parameter.name] !== undefined) continue
    let best = parameter.values[0] ?? ''
    let bestGain = -1
    for (const value of parameter.values) {
      const key = pairKey(parameter.name, value, current.name, currentValue)
      const gain = uncovered.has(key) ? 1 : 0
      if (gain > bestGain) {
        bestGain = gain
        best = value
      }
    }
    row[parameter.name] = best
  }
}

/** In-parameter-order all-pairs matrix. Every value pair of two distinct parameters appears at least once. */
export function generatePairwise(parameters: readonly PairwiseParameter[]): PairwiseResult | PairwiseError {
  const normalized = normalizeParameters(parameters)
  if (!Array.isArray(normalized)) return normalized

  const cartesian = cartesianCount(normalized)
  if (normalized.length === 1) {
    const only = normalized[0]!
    const rows = only.values.map((value) => ({ [only.name]: value }))
    return finish(normalized, rows, cartesian)
  }

  const first = normalized[0]!
  const second = normalized[1]!
  const rows: PairwiseRow[] = []
  for (const left of first.values) {
    for (const right of second.values) {
      rows.push({ [first.name]: left, [second.name]: right })
    }
  }

  for (let index = 2; index < normalized.length; index += 1) {
    const current = normalized[index]!
    const previous = normalized.slice(0, index)
    const uncovered = new Set<string>()
    for (const parameter of previous) {
      for (const previousValue of parameter.values) {
        for (const currentValue of current.values) {
          uncovered.add(pairKey(parameter.name, previousValue, current.name, currentValue))
        }
      }
    }

    for (const row of rows) {
      let best = current.values[0] ?? ''
      let bestGain = -1
      for (const value of current.values) {
        const gain = coverageGain(previous, row, current, value, uncovered)
        if (gain > bestGain) {
          bestGain = gain
          best = value
        }
      }
      row[current.name] = best
      markCovered(previous, row, current, uncovered)
    }

    while (uncovered.size > 0) {
      const next = uncovered.values().next().value
      if (next === undefined) break
      const parsed = parsePair(next)
      const row: PairwiseRow = {
        [parsed.leftName]: parsed.leftValue,
        [current.name]: parsed.rightValue,
      }
      fillRemaining(previous, row, current, uncovered)
      rows.push(row)
      markCovered(previous, row, current, uncovered)
    }
  }

  return finish(normalized, rows, cartesian)
}

function finish(parameters: PairwiseParameter[], rows: PairwiseRow[], cartesian: number): PairwiseResult {
  return {
    ok: true,
    parameters,
    rows,
    cartesian,
    pairwise: rows.length,
    reductionLabel: `${rows.length} zamiast ${cartesian} kombinacji`,
  }
}

export function exportPairwise(result: PairwiseResult, format: 'csv' | 'markdown' | 'json'): string {
  const headers = result.parameters.map((parameter) => parameter.name)
  switch (format) {
    case 'json':
      return JSON.stringify(
        {
          parameters: result.parameters,
          cartesian: result.cartesian,
          pairwise: result.pairwise,
          rows: result.rows,
        },
        null,
        2,
      )
    case 'csv':
      return toCsv(
        headers,
        result.rows.map((row) => headers.map((header) => row[header] ?? '')),
      )
    case 'markdown': {
      const header = `| ${headers.join(' | ')} |`
      const divider = `| ${headers.map(() => '---').join(' | ')} |`
      const body = result.rows.map((row) => `| ${headers.map((name) => row[name] ?? '').join(' | ')} |`)
      return [header, divider, ...body].join('\n')
    }
    default: {
      const unreachable: never = format
      return unreachable
    }
  }
}
