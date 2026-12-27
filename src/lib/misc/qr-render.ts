import { create, type QrErrorCorrectionLevel } from 'qrcode'

export type QrModuleStyle = 'square' | 'rounded' | 'dots'
export type QrCutoutShape = 'square' | 'rounded' | 'circle'

export interface QrLogoOptions {
  dataUrl: string
  sizePercent: number
  paddingPercent: number
  cutout: boolean
  cutoutShape: QrCutoutShape
}

export interface QrRenderOptions {
  payload: string
  errorCorrectionLevel: QrErrorCorrectionLevel
  foreground: string
  background: string
  marginModules: number
  size: number
  moduleStyle: QrModuleStyle
  logo?: QrLogoOptions | null
}

export interface QrMatrix {
  size: number
  modules: boolean[][]
}

export function readQrMatrix(payload: string, errorCorrectionLevel: QrErrorCorrectionLevel): QrMatrix {
  const symbol = create(payload, { errorCorrectionLevel })
  const size = symbol.modules.size
  const modules: boolean[][] = []
  for (let row = 0; row < size; row += 1) {
    const line: boolean[] = []
    for (let col = 0; col < size; col += 1) {
      line.push(Boolean(symbol.modules.get(row, col)))
    }
    modules.push(line)
  }
  return { size, modules }
}

export function renderQrSvg(options: QrRenderOptions): string {
  const matrix = readQrMatrix(options.payload, options.errorCorrectionLevel)
  const margin = Math.max(0, options.marginModules)
  const dim = matrix.size + margin * 2
  const cell = options.size / dim
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${options.size}" height="${options.size}" viewBox="0 0 ${options.size} ${options.size}" shape-rendering="${options.moduleStyle === 'square' ? 'crispEdges' : 'geometricPrecision'}">`,
    `<rect width="100%" height="100%" fill="${escapeXml(options.background)}"/>`,
  ]

  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (!matrix.modules[row]?.[col]) continue
      const x = (col + margin) * cell
      const y = (row + margin) * cell
      parts.push(moduleSvg(x, y, cell, options.moduleStyle, options.foreground, isFinder(row, col, matrix.size)))
    }
  }

  if (options.logo) {
    parts.push(logoSvg(options))
  }

  parts.push('</svg>')
  return parts.join('')
}

export async function renderQrCanvas(options: QrRenderOptions): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = options.size
  canvas.height = options.size
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas is unavailable')
  }

  const matrix = readQrMatrix(options.payload, options.errorCorrectionLevel)
  const margin = Math.max(0, options.marginModules)
  const dim = matrix.size + margin * 2
  const cell = options.size / dim

  context.fillStyle = options.background
  context.fillRect(0, 0, options.size, options.size)
  context.fillStyle = options.foreground

  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (!matrix.modules[row]?.[col]) continue
      drawModule(
        context,
        (col + margin) * cell,
        (row + margin) * cell,
        cell,
        options.moduleStyle,
        isFinder(row, col, matrix.size),
      )
    }
  }

  if (options.logo) {
    await drawLogo(context, options)
  }

  return canvas
}

export async function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((value) => resolve(value), type, quality)
  })
  if (!blob) {
    throw new Error('Nie udało się zapisać obrazu.')
  }
  return blob
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function moduleSvg(
  x: number,
  y: number,
  cell: number,
  style: QrModuleStyle,
  fill: string,
  finder: boolean,
): string {
  const color = escapeXml(fill)
  if (finder || style === 'square') {
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${color}"/>`
  }
  if (style === 'dots') {
    const radius = cell * 0.42
    return `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="${radius}" fill="${color}"/>`
  }
  const radius = cell * 0.28
  return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="${radius}" ry="${radius}" fill="${color}"/>`
}

function logoSvg(options: QrRenderOptions): string {
  const logo = options.logo
  if (!logo) return ''
  const box = logoBox(options.size, logo)
  const pad = (options.size * logo.paddingPercent) / 100
  const cut = box.size + pad * 2
  const cutX = (options.size - cut) / 2
  const parts: string[] = []
  if (logo.cutout) {
    parts.push(cutoutSvg(cutX, cut, logo.cutoutShape, options.background))
  }
  parts.push(
    `<image href="${escapeXml(logo.dataUrl)}" x="${box.x}" y="${box.y}" width="${box.size}" height="${box.size}" preserveAspectRatio="xMidYMid meet"/>`,
  )
  return parts.join('')
}

function cutoutSvg(origin: number, size: number, shape: QrCutoutShape, fill: string): string {
  const color = escapeXml(fill)
  switch (shape) {
    case 'square':
      return `<rect x="${origin}" y="${origin}" width="${size}" height="${size}" fill="${color}"/>`
    case 'rounded':
      return `<rect x="${origin}" y="${origin}" width="${size}" height="${size}" rx="${size * 0.18}" ry="${size * 0.18}" fill="${color}"/>`
    case 'circle':
      return `<circle cx="${origin + size / 2}" cy="${origin + size / 2}" r="${size / 2}" fill="${color}"/>`
    default: {
      const unexpected: never = shape
      return String(unexpected)
    }
  }
}

function logoBox(canvasSize: number, logo: QrLogoOptions): { x: number; y: number; size: number } {
  const size = (canvasSize * clamp(logo.sizePercent, 8, 32)) / 100
  return { x: (canvasSize - size) / 2, y: (canvasSize - size) / 2, size }
}

function drawModule(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  cell: number,
  style: QrModuleStyle,
  finder: boolean,
): void {
  if (finder || style === 'square') {
    context.fillRect(x, y, cell, cell)
    return
  }
  if (style === 'dots') {
    context.beginPath()
    context.arc(x + cell / 2, y + cell / 2, cell * 0.42, 0, Math.PI * 2)
    context.fill()
    return
  }
  roundRect(context, x, y, cell, cell, cell * 0.28)
  context.fill()
}

async function drawLogo(context: CanvasRenderingContext2D, options: QrRenderOptions): Promise<void> {
  const logo = options.logo
  if (!logo) return
  const image = await loadImage(logo.dataUrl)
  const box = logoBox(options.size, logo)
  const pad = (options.size * logo.paddingPercent) / 100
  const cut = box.size + pad * 2
  const cutX = (options.size - cut) / 2
  if (logo.cutout) {
    context.fillStyle = options.background
    drawCutout(context, cutX, cut, logo.cutoutShape)
  }
  context.drawImage(image, box.x, box.y, box.size, box.size)
}

function drawCutout(
  context: CanvasRenderingContext2D,
  origin: number,
  size: number,
  shape: QrCutoutShape,
): void {
  switch (shape) {
    case 'square':
      context.fillRect(origin, origin, size, size)
      return
    case 'rounded':
      roundRect(context, origin, origin, size, size, size * 0.18)
      context.fill()
      return
    case 'circle':
      context.beginPath()
      context.arc(origin + size / 2, origin + size / 2, size / 2, 0, Math.PI * 2)
      context.fill()
      return
    default: {
      const unexpected: never = shape
      throw new Error(String(unexpected))
    }
  }
}

function roundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + r, y)
  context.arcTo(x + width, y, x + width, y + height, r)
  context.arcTo(x + width, y + height, x, y + height, r)
  context.arcTo(x, y + height, x, y, r)
  context.arcTo(x, y, x + width, y, r)
  context.closePath()
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Nie udało się wczytać logo.'))
    image.src = src
  })
}

function isFinder(row: number, col: number, size: number): boolean {
  const inTop = row < 7
  const inLeft = col < 7
  const inRight = col >= size - 7
  const inBottom = row >= size - 7
  return (inTop && inLeft) || (inTop && inRight) || (inBottom && inLeft)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
