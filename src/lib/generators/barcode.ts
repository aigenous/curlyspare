import { validateGtin } from './gtin'

export type BarcodeKind = 'EAN-13' | 'EAN-8' | 'UPC-A' | 'CODE-128'

export interface BarcodeSymbol {
  kind: BarcodeKind
  value: string
  modules: boolean[]
  text: string
}

const EAN_L = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
] as const

const EAN_G = [
  '0100111',
  '0110011',
  '0011011',
  '0100001',
  '0011101',
  '0111001',
  '0000101',
  '0010001',
  '0001001',
  '0010111',
] as const

const EAN_R = [
  '1110010',
  '1100110',
  '1101100',
  '1000010',
  '1011100',
  '1001110',
  '1010000',
  '1000100',
  '1001000',
  '1110100',
] as const

const EAN13_PARITY = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
] as const

const CODE128_PATTERNS = [
  '11011001100', '11001101100', '11001100110', '10010011000', '10010001100',
  '10001001100', '10011001000', '10011000100', '10001100100', '11001001000',
  '11001000100', '11000100100', '10110011100', '10011011100', '10011001110',
  '10111001100', '10011101100', '10011100110', '11001110010', '11001011100',
  '11001001110', '11011100100', '11001110100', '11101101110', '11101001100',
  '11100101100', '11100100110', '11101100100', '11100110100', '11100110010',
  '11011011000', '11011000110', '11000110110', '10100011000', '10001011000',
  '10001000110', '10110001000', '10001101000', '10001100010', '11010001000',
  '11000101000', '11000100010', '10110111000', '10110001110', '10001101110',
  '10111011000', '10111000110', '10001110110', '11101110110', '11010001110',
  '11000101110', '11011101000', '11011100010', '11011101110', '11101011000',
  '11101000110', '11100010110', '11101101000', '11101100010', '11100011010',
  '11101111010', '11001000010', '11110001010', '10100110000', '10100001100',
  '10010110000', '10010000110', '10000101100', '10000100110', '10110010000',
  '10110000100', '10011010000', '10011000010', '10000110100', '10000110010',
  '11000010010', '11001010000', '11110111010', '11000010100', '10001111010',
  '10100111100', '10010111100', '10010011110', '10111100100', '10011110100',
  '10011110010', '11110100100', '11110010100', '11110010010', '11011011110',
  '11011110110', '11110110110', '10101111000', '10100011110', '10001011110',
  '10111101000', '10111100010', '11110101000', '11110100010', '10111011110',
  '10111101110', '11101011110', '11110101110', '11010000100', '11010010000',
  '11010011100', '1100011101011',
] as const

export function encodeBarcode(kind: BarcodeKind, raw: string): BarcodeSymbol {
  switch (kind) {
    case 'EAN-13':
      return encodeEan13(raw)
    case 'EAN-8':
      return encodeEan8(raw)
    case 'UPC-A':
      return encodeUpcA(raw)
    case 'CODE-128':
      return encodeCode128(raw)
    default: {
      const unexpected: never = kind
      throw new RangeError(String(unexpected))
    }
  }
}

export function barcodeToSvg(symbol: BarcodeSymbol, width = 320, height = 120): string {
  const quiet = 10
  const barCount = symbol.modules.length + quiet * 2
  const barWidth = width / barCount
  const barHeight = height - 22
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(symbol.kind)} ${escapeXml(symbol.text)}">`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
  ]
  symbol.modules.forEach((dark, index) => {
    if (!dark) return
    const x = (index + quiet) * barWidth
    parts.push(`<rect x="${x}" y="8" width="${barWidth}" height="${barHeight}" fill="#0f172a"/>`)
  })
  parts.push(
    `<text x="${width / 2}" y="${height - 6}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="#0f172a">${escapeXml(symbol.text)}</text>`,
    '</svg>',
  )
  return parts.join('')
}

export function drawBarcode(canvas: HTMLCanvasElement, symbol: BarcodeSymbol): void {
  const width = canvas.width
  const height = canvas.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable')
  const quiet = 10
  const barCount = symbol.modules.length + quiet * 2
  const barWidth = width / barCount
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.fillStyle = '#0f172a'
  symbol.modules.forEach((dark, index) => {
    if (!dark) return
    context.fillRect((index + quiet) * barWidth, 8, Math.ceil(barWidth), height - 28)
  })
  context.font = '12px "JetBrains Mono", monospace'
  context.textAlign = 'center'
  context.fillText(symbol.text, width / 2, height - 8)
}

function encodeEan13(raw: string): BarcodeSymbol {
  const value = digitsOnly(raw)
  const checked = validateGtin(value)
  if (!checked.valid || checked.length !== 13) {
    throw new RangeError('EAN-13 wymaga 13 cyfr z poprawną cyfrą kontrolną.')
  }
  const digits = [...value].map(Number)
  const parity = EAN13_PARITY[digits[0] ?? 0] ?? 'LLLLLL'
  let bits = '101'
  for (let index = 0; index < 6; index += 1) {
    const digit = digits[index + 1] ?? 0
    bits += parity[index] === 'G' ? (EAN_G[digit] ?? '') : (EAN_L[digit] ?? '')
  }
  bits += '01010'
  for (let index = 7; index < 13; index += 1) {
    bits += EAN_R[digits[index] ?? 0] ?? ''
  }
  bits += '101'
  return { kind: 'EAN-13', value, modules: bitsToModules(bits), text: value }
}

function encodeEan8(raw: string): BarcodeSymbol {
  const value = digitsOnly(raw)
  const checked = validateGtin(value)
  if (!checked.valid || checked.length !== 8) {
    throw new RangeError('EAN-8 wymaga 8 cyfr z poprawną cyfrą kontrolną.')
  }
  const digits = [...value].map(Number)
  let bits = '101'
  for (let index = 0; index < 4; index += 1) {
    bits += EAN_L[digits[index] ?? 0] ?? ''
  }
  bits += '01010'
  for (let index = 4; index < 8; index += 1) {
    bits += EAN_R[digits[index] ?? 0] ?? ''
  }
  bits += '101'
  return { kind: 'EAN-8', value, modules: bitsToModules(bits), text: value }
}

function encodeUpcA(raw: string): BarcodeSymbol {
  const value = digitsOnly(raw)
  const checked = validateGtin(value)
  if (!checked.valid || checked.length !== 12) {
    throw new RangeError('UPC-A wymaga 12 cyfr z poprawną cyfrą kontrolną.')
  }
  const asEan = encodeEan13(`0${value}`)
  return { kind: 'UPC-A', value, modules: asEan.modules, text: value }
}

function encodeCode128(raw: string): BarcodeSymbol {
  const value = raw.trim()
  if (!value) throw new RangeError('Wpisz tekst dla Code 128.')
  const codes = [104]
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code < 32 || code > 126) {
      throw new RangeError('Code 128 przyjmuje znaki ASCII od spacji do tyldy.')
    }
    codes.push(code - 32)
  }
  let checksum = codes[0] ?? 104
  for (let index = 1; index < codes.length; index += 1) {
    checksum += (codes[index] ?? 0) * index
  }
  codes.push(checksum % 103)
  codes.push(106)
  const bits = codes.map((code) => CODE128_PATTERNS[code] ?? '').join('')
  return { kind: 'CODE-128', value, modules: bitsToModules(bits), text: value }
}

function bitsToModules(bits: string): boolean[] {
  return [...bits].map((bit) => bit === '1')
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
