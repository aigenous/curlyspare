export type QrPayloadKind =
  | 'url'
  | 'text'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'sms'
  | 'phone'
  | 'geo'
  | 'event'

export type WifiEncryption = 'WPA' | 'WEP' | 'nopass'

export interface QrUrlFields {
  url: string
}

export interface QrTextFields {
  text: string
}

export interface QrWifiFields {
  ssid: string
  password: string
  encryption: WifiEncryption
  hidden: boolean
}

export interface QrVcardFields {
  firstName: string
  lastName: string
  organization: string
  phone: string
  email: string
  website: string
  address: string
}

export interface QrEmailFields {
  to: string
  subject: string
  body: string
}

export interface QrSmsFields {
  phone: string
  body: string
}

export interface QrPhoneFields {
  phone: string
}

export interface QrGeoFields {
  latitude: string
  longitude: string
}

export interface QrEventFields {
  title: string
  start: string
  end: string
  location: string
  description: string
}

export type QrPayloadFields =
  | { kind: 'url'; fields: QrUrlFields }
  | { kind: 'text'; fields: QrTextFields }
  | { kind: 'wifi'; fields: QrWifiFields }
  | { kind: 'vcard'; fields: QrVcardFields }
  | { kind: 'email'; fields: QrEmailFields }
  | { kind: 'sms'; fields: QrSmsFields }
  | { kind: 'phone'; fields: QrPhoneFields }
  | { kind: 'geo'; fields: QrGeoFields }
  | { kind: 'event'; fields: QrEventFields }

export type QrPayloadResult = { ok: true; payload: string } | { ok: false; error: string }

export const QR_PAYLOAD_KINDS: readonly { id: QrPayloadKind; label: string }[] = [
  { id: 'url', label: 'URL' },
  { id: 'text', label: 'Tekst' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'vcard', label: 'vCard' },
  { id: 'email', label: 'E-mail' },
  { id: 'sms', label: 'SMS' },
  { id: 'phone', label: 'Telefon' },
  { id: 'geo', label: 'Geo' },
  { id: 'event', label: 'Wydarzenie' },
]

export function buildQrPayload(input: QrPayloadFields): QrPayloadResult {
  switch (input.kind) {
    case 'url':
      return buildUrl(input.fields)
    case 'text':
      return buildText(input.fields)
    case 'wifi':
      return buildWifi(input.fields)
    case 'vcard':
      return buildVcard(input.fields)
    case 'email':
      return buildEmail(input.fields)
    case 'sms':
      return buildSms(input.fields)
    case 'phone':
      return buildPhone(input.fields)
    case 'geo':
      return buildGeo(input.fields)
    case 'event':
      return buildEvent(input.fields)
    default: {
      const unexpected: never = input
      return { ok: false, error: String(unexpected) }
    }
  }
}

function buildUrl(fields: QrUrlFields): QrPayloadResult {
  const raw = fields.url.trim()
  if (!raw) return { ok: false, error: 'Wpisz adres URL.' }
  const payload = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) ? raw : `https://${raw}`
  return { ok: true, payload }
}

function buildText(fields: QrTextFields): QrPayloadResult {
  const payload = fields.text.trim()
  if (!payload) return { ok: false, error: 'Wpisz tekst albo adres.' }
  return { ok: true, payload }
}

function buildWifi(fields: QrWifiFields): QrPayloadResult {
  const ssid = fields.ssid.trim()
  if (!ssid) return { ok: false, error: 'Wpisz nazwę sieci (SSID).' }
  if (fields.encryption !== 'nopass' && !fields.password) {
    return { ok: false, error: 'Wpisz hasło sieci albo wybierz brak szyfrowania.' }
  }
  const parts = [
    `T:${fields.encryption}`,
    `S:${escapeWifi(ssid)}`,
    fields.encryption === 'nopass' ? '' : `P:${escapeWifi(fields.password)}`,
    fields.hidden ? 'H:true' : '',
  ].filter(Boolean)
  return { ok: true, payload: `WIFI:${parts.join(';')};;` }
}

function buildVcard(fields: QrVcardFields): QrPayloadResult {
  const firstName = fields.firstName.trim()
  const lastName = fields.lastName.trim()
  if (!firstName && !lastName) {
    return { ok: false, error: 'Wpisz imię albo nazwisko.' }
  }
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVcard(lastName)};${escapeVcard(firstName)};;;`,
    `FN:${escapeVcard(`${firstName} ${lastName}`.trim())}`,
  ]
  if (fields.organization.trim()) lines.push(`ORG:${escapeVcard(fields.organization.trim())}`)
  if (fields.phone.trim()) lines.push(`TEL:${escapeVcard(fields.phone.trim())}`)
  if (fields.email.trim()) lines.push(`EMAIL:${escapeVcard(fields.email.trim())}`)
  if (fields.website.trim()) lines.push(`URL:${escapeVcard(fields.website.trim())}`)
  if (fields.address.trim()) lines.push(`ADR:;;${escapeVcard(fields.address.trim())};;;;`)
  lines.push('END:VCARD')
  return { ok: true, payload: lines.join('\n') }
}

function buildEmail(fields: QrEmailFields): QrPayloadResult {
  const to = fields.to.trim()
  if (!to) return { ok: false, error: 'Wpisz adres odbiorcy.' }
  const params = new URLSearchParams()
  if (fields.subject.trim()) params.set('subject', fields.subject.trim())
  if (fields.body.trim()) params.set('body', fields.body.trim())
  const query = params.toString()
  return { ok: true, payload: query ? `mailto:${to}?${query}` : `mailto:${to}` }
}

function buildSms(fields: QrSmsFields): QrPayloadResult {
  const phone = compactPhone(fields.phone)
  if (!phone) return { ok: false, error: 'Wpisz numer telefonu.' }
  const body = fields.body.trim()
  return { ok: true, payload: body ? `SMSTO:${phone}:${body}` : `SMSTO:${phone}` }
}

function buildPhone(fields: QrPhoneFields): QrPayloadResult {
  const phone = compactPhone(fields.phone)
  if (!phone) return { ok: false, error: 'Wpisz numer telefonu.' }
  return { ok: true, payload: `tel:${phone}` }
}

function buildGeo(fields: QrGeoFields): QrPayloadResult {
  const latitude = Number(fields.latitude.replace(',', '.'))
  const longitude = Number(fields.longitude.replace(',', '.'))
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return { ok: false, error: 'Szerokość musi być liczbą od −90 do 90.' }
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { ok: false, error: 'Długość musi być liczbą od −180 do 180.' }
  }
  return { ok: true, payload: `geo:${latitude},${longitude}` }
}

function buildEvent(fields: QrEventFields): QrPayloadResult {
  const title = fields.title.trim()
  if (!title) return { ok: false, error: 'Wpisz tytuł wydarzenia.' }
  const start = toIcsStamp(fields.start)
  const end = toIcsStamp(fields.end)
  if (!start) return { ok: false, error: 'Podaj datę i godzinę rozpoczęcia.' }
  if (!end) return { ok: false, error: 'Podaj datę i godzinę zakończenia.' }
  if (end < start) return { ok: false, error: 'Koniec nie może być wcześniejszy niż start.' }
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CurlySpare//QR//PL',
    'BEGIN:VEVENT',
    `SUMMARY:${escapeIcs(title)}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
  ]
  if (fields.location.trim()) lines.push(`LOCATION:${escapeIcs(fields.location.trim())}`)
  if (fields.description.trim()) lines.push(`DESCRIPTION:${escapeIcs(fields.description.trim())}`)
  lines.push('END:VEVENT', 'END:VCALENDAR')
  return { ok: true, payload: lines.join('\n') }
}

function compactPhone(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return ''
  const plus = trimmed.startsWith('+') ? '+' : ''
  const digits = trimmed.replace(/\D/g, '')
  return digits ? `${plus}${digits}` : ''
}

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1')
}

function escapeVcard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function escapeIcs(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function toIcsStamp(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim())
  if (!match) return null
  return `${match[1]}${match[2]}${match[3]}T${match[4]}${match[5]}00`
}
