export type MeasureKind = 'length' | 'mass' | 'temperature'

export interface MeasureUnit {
  id: string
  label: string
  kind: MeasureKind
  toBase: (value: number) => number
  fromBase: (value: number) => number
}

export const measureUnits: readonly MeasureUnit[] = [
  { id: 'mm', label: 'milimetr', kind: 'length', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
  { id: 'cm', label: 'centymetr', kind: 'length', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
  { id: 'm', label: 'metr', kind: 'length', toBase: (v) => v, fromBase: (v) => v },
  { id: 'km', label: 'kilometr', kind: 'length', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  { id: 'in', label: 'cal', kind: 'length', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
  { id: 'ft', label: 'stopa', kind: 'length', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
  { id: 'g', label: 'gram', kind: 'mass', toBase: (v) => v, fromBase: (v) => v },
  { id: 'kg', label: 'kilogram', kind: 'mass', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  { id: 'lb', label: 'funt', kind: 'mass', toBase: (v) => v * 453.59237, fromBase: (v) => v / 453.59237 },
  { id: 'C', label: 'Celsjusz', kind: 'temperature', toBase: (v) => v, fromBase: (v) => v },
  { id: 'F', label: 'Fahrenheit', kind: 'temperature', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
  { id: 'K', label: 'kelwin', kind: 'temperature', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
]

export function convertMeasure(value: string, fromId: string, toId: string): { ok: true; text: string } | { ok: false; error: string } {
  const amount = Number(value.replace(',', '.'))
  if (!Number.isFinite(amount)) return { ok: false, error: 'Podaj liczbę.' }
  const from = measureUnits.find((unit) => unit.id === fromId)
  const to = measureUnits.find((unit) => unit.id === toId)
  if (!from || !to) return { ok: false, error: 'Wybierz jednostki.' }
  if (from.kind !== to.kind) return { ok: false, error: 'Jednostki muszą być tego samego rodzaju.' }
  const result = to.fromBase(from.toBase(amount))
  return { ok: true, text: String(Number(result.toPrecision(10))) }
}
