/** Starts a client-side file download. The blob stays in the browser. */
export function downloadText(filename: string, content: string, mimeType: string): void {
  downloadBlob(new Blob([content], { type: mimeType }), filename)
}

export function downloadBytes(filename: string, bytes: Uint8Array, mimeType: string): void {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  downloadBlob(new Blob([copy], { type: mimeType }), filename)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
