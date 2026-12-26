export interface DetectedFormat {
  slug: string
  label: string
}

function compact(value: string): string {
  return value.trim()
}

/** Picks a tool from pasted text. The pasted value is not stored. */
export function detectFormat(raw: string): DetectedFormat | null {
  const value = compact(raw)
  if (!value) return null

  const digits = value.replace(/\D/g, '')
  if (/^\d{11}$/.test(digits) && digits.length === value.replace(/[\s-]/g, '').length) {
    return { slug: 'walidator-pesel', label: 'PESEL' }
  }
  if (/^\d{10}$/.test(digits) && /nip/i.test(value) === false && digits === value.replace(/[\s-]/g, '')) {
    return { slug: 'generator-nip', label: 'NIP' }
  }
  if ((digits.length === 9 || digits.length === 14) && digits === value.replace(/[\s-]/g, '')) {
    return { slug: 'generator-regon', label: 'REGON' }
  }
  if (/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/i.test(value.replace(/\s/g, ''))) {
    return { slug: 'walidator-iban', label: 'IBAN' }
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { slug: 'walidator-email', label: 'e-mail' }
  }
  if (/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) {
    return { slug: 'dekoder-jwt', label: 'JWT' }
  }
  if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
    try {
      JSON.parse(value)
      return { slug: 'formatowanie-json', label: 'JSON' }
    } catch {
      /* Fall through to the other detectors. */
    }
  }
  if (value.startsWith('<') && value.endsWith('>')) {
    return { slug: 'formatowanie-html', label: 'HTML' }
  }
  if (/^https?:\/\//i.test(value)) {
    return { slug: 'parser-url', label: 'URL' }
  }
  if (/^[A-Za-z0-9+/]+=*$/.test(value) && value.length >= 8) {
    return { slug: 'kodowanie-base64', label: 'Base64' }
  }
  return { slug: 'formatowanie-json', label: 'tekst' }
}
