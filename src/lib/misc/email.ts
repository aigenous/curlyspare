export interface EmailCheck {
  valid: boolean
  local: string
  domain: string
  reason: string
}

const EMAIL = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i

export function validateEmail(value: string): EmailCheck {
  const trimmed = value.trim()
  if (!trimmed) {
    return { valid: false, local: '', domain: '', reason: 'Wpisz adres e-mail.' }
  }
  const at = trimmed.lastIndexOf('@')
  const local = at >= 0 ? trimmed.slice(0, at) : trimmed
  const domain = at >= 0 ? trimmed.slice(at + 1) : ''
  if (!EMAIL.test(trimmed) || local.length > 64 || trimmed.length > 254) {
    return { valid: false, local, domain, reason: 'Adres nie ma poprawnego formatu.' }
  }
  return { valid: true, local, domain, reason: 'Format adresu jest poprawny. Skrzynka nie jest sprawdzana.' }
}
