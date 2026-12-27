import { formatHex, hslToRgb, parseHex, rgbToHsl, type Rgb } from '../misc/color'

export const WCAG_AA_NORMAL = 4.5
export const WCAG_AA_LARGE = 3
export const WCAG_AAA_NORMAL = 7
export const WCAG_AAA_LARGE = 4.5
export const WCAG_UI = 3

export interface ContrastCheck {
  id: string
  label: string
  required: number
  pass: boolean
}

export interface ContrastReport {
  ratio: number
  ratioLabel: string
  checks: ContrastCheck[]
  foreground: string
  background: string
}

export interface ShadeSuggestion {
  target: 'foreground' | 'background'
  hex: string
  ratio: number
  label: string
}

function channelLuminance(value: number): number {
  const scaled = value / 255
  return scaled <= 0.04045 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(rgb: Rgb): number {
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b)
}

export function contrastRatio(foreground: string, background: string): number | null {
  const front = parseHex(foreground)
  const back = parseHex(background)
  if (!front || !back) return null
  const first = relativeLuminance(front)
  const second = relativeLuminance(back)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`
}

export function evaluateContrast(foreground: string, background: string): ContrastReport | null {
  const front = parseHex(foreground)
  const back = parseHex(background)
  const ratio = contrastRatio(foreground, background)
  if (ratio === null || !front || !back) return null
  const checks: ContrastCheck[] = [
    { id: 'aa-normal', label: 'AA zwykły tekst', required: WCAG_AA_NORMAL, pass: ratio + 1e-9 >= WCAG_AA_NORMAL },
    { id: 'aa-large', label: 'AA duży tekst', required: WCAG_AA_LARGE, pass: ratio + 1e-9 >= WCAG_AA_LARGE },
    { id: 'aaa-normal', label: 'AAA zwykły tekst', required: WCAG_AAA_NORMAL, pass: ratio + 1e-9 >= WCAG_AAA_NORMAL },
    { id: 'aaa-large', label: 'AAA duży tekst', required: WCAG_AAA_LARGE, pass: ratio + 1e-9 >= WCAG_AAA_LARGE },
    { id: 'ui', label: 'Komponenty UI', required: WCAG_UI, pass: ratio + 1e-9 >= WCAG_UI },
  ]
  return {
    ratio,
    ratioLabel: formatRatio(ratio),
    checks,
    foreground: formatHex(front),
    background: formatHex(back),
  }
}

function nearestShade(from: string, against: string, required: number, target: 'foreground' | 'background'): ShadeSuggestion | null {
  const source = parseHex(from)
  const other = parseHex(against)
  if (!source || !other) return null
  const hsl = rgbToHsl(source)
  let best: ShadeSuggestion | null = null
  for (let step = 0; step <= 100; step += 1) {
    for (const lightness of [hsl.l - step, hsl.l + step]) {
      if (lightness < 0 || lightness > 100) continue
      const hex = formatHex(hslToRgb({ ...hsl, l: lightness }))
      const ratio = target === 'foreground' ? contrastRatio(hex, against) : contrastRatio(against, hex)
      if (ratio === null || ratio + 1e-9 < required) continue
      const suggestion: ShadeSuggestion = {
        target,
        hex,
        ratio,
        label:
          target === 'foreground'
            ? `Tekst ${hex} na ${formatHex(other)}`
            : `Tło ${hex} przy tekście ${formatHex(other)}`,
      }
      const bestRgb = best ? parseHex(best.hex) : null
      if (!best || !bestRgb || Math.abs(lightness - hsl.l) < Math.abs(rgbToHsl(bestRgb).l - hsl.l)) {
        best = suggestion
      }
    }
    if (best) return best
  }
  return best
}

export function suggestPassingShades(foreground: string, background: string, required = WCAG_AA_NORMAL): ShadeSuggestion[] {
  const report = evaluateContrast(foreground, background)
  if (!report || report.ratio + 1e-9 >= required) return []
  const suggestions = [
    nearestShade(foreground, background, required, 'foreground'),
    nearestShade(background, foreground, required, 'background'),
  ]
  return suggestions.filter((item): item is ShadeSuggestion => item !== null)
}
