import { parseHex, type Rgb } from './color'

export const QR_CONTRAST_WARN = 3

export function relativeLuminance(rgb: Rgb): number {
  const channel = (value: number) => {
    const scaled = value / 255
    return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b)
}

export function contrastRatio(foreground: string, background: string): number | null {
  const dark = parseHex(foreground)
  const light = parseHex(background)
  if (!dark || !light) return null
  const first = relativeLuminance(dark)
  const second = relativeLuminance(light)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

export function hasPoorQrContrast(foreground: string, background: string): boolean {
  const ratio = contrastRatio(foreground, background)
  return ratio !== null && ratio < QR_CONTRAST_WARN
}
