export interface HarHeader {
  name: string
  value: string
}

export interface HarRequestRow {
  index: number
  method: string
  url: string
  status: number
  statusText: string
  mimeType: string
  resourceType: string
  size: number
  time: number
  startedDateTime: string
}

export interface HarKpis {
  totalRequests: number
  totalSize: number
  slowest: HarRequestRow[]
  errorCount: number
  statusBreakdown: Record<string, number>
  typeBreakdown: Record<string, number>
}

export interface SensitiveFinding {
  entryIndex: number
  location: string
  name: string
  reason: string
}

export interface HarAnalysis {
  ok: true
  rows: HarRequestRow[]
  kpis: HarKpis
  findings: SensitiveFinding[]
  document: HarDocument
}

export interface HarError {
  ok: false
  error: string
}

export interface HarDocument {
  log: {
    entries: HarEntry[]
    [key: string]: unknown
  }
  [key: string]: unknown
}

interface HarEntry {
  startedDateTime?: string
  time?: number
  request?: {
    method?: string
    url?: string
    headers?: HarHeader[]
    cookies?: unknown[]
    queryString?: HarHeader[]
    postData?: { text?: string; params?: HarHeader[] }
  }
  response?: {
    status?: number
    statusText?: string
    headers?: HarHeader[]
    cookies?: unknown[]
    content?: { size?: number; mimeType?: string; text?: string }
    bodySize?: number
    headersSize?: number
  }
  _resourceType?: string
  [key: string]: unknown
}

const SENSITIVE_HEADERS = new Set(['authorization', 'cookie', 'set-cookie', 'proxy-authorization'])
const TOKEN_QUERY = /(?:^|[?&])(access_token|id_token|refresh_token|auth|token|api[_-]?key|session)=/i
const BEARER = /\bBearer\s+[A-Za-z0-9._\-+=/]+/i

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asHeaders(value: unknown): HarHeader[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!isRecord(item) || typeof item.name !== 'string') return []
    return [{ name: item.name, value: typeof item.value === 'string' ? item.value : String(item.value ?? '') }]
  })
}

function headerName(name: string): string {
  return name.trim().toLowerCase()
}

function resourceType(entry: HarEntry, mimeType: string): string {
  if (typeof entry._resourceType === 'string' && entry._resourceType.trim()) return entry._resourceType
  const mime = mimeType.toLowerCase()
  if (mime.includes('json')) return 'json'
  if (mime.includes('javascript')) return 'script'
  if (mime.includes('css')) return 'stylesheet'
  if (mime.startsWith('image/')) return 'image'
  if (mime.includes('html')) return 'document'
  if (mime.includes('font')) return 'font'
  return mime || 'other'
}

function entrySize(entry: HarEntry): number {
  const contentSize = entry.response?.content?.size
  if (typeof contentSize === 'number' && contentSize > 0) return contentSize
  const body = entry.response?.bodySize
  const headers = entry.response?.headersSize
  const bodySize = typeof body === 'number' && body > 0 ? body : 0
  const headerSize = typeof headers === 'number' && headers > 0 ? headers : 0
  return bodySize + headerSize
}

function statusBucket(status: number): string {
  if (status >= 500) return '5xx'
  if (status >= 400) return '4xx'
  if (status >= 300) return '3xx'
  if (status >= 200) return '2xx'
  if (status >= 100) return '1xx'
  return 'inne'
}

export function parseHar(source: string): HarAnalysis | HarError {
  const trimmed = source.trim()
  if (!trimmed) return { ok: false, error: 'Wybierz albo upuść plik HAR.' }
  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed) as unknown
  } catch {
    return { ok: false, error: 'Plik nie jest poprawnym JSON-em HAR.' }
  }
  if (!isRecord(parsed) || !isRecord(parsed.log) || !Array.isArray(parsed.log.entries)) {
    return { ok: false, error: 'To nie jest dokument HAR 1.2 — brakuje log.entries.' }
  }

  const document = parsed as HarDocument
  const rows: HarRequestRow[] = document.log.entries.map((raw, index) => {
    const entry = (isRecord(raw) ? raw : {}) as HarEntry
    const mimeType = entry.response?.content?.mimeType ?? ''
    return {
      index,
      method: entry.request?.method ?? 'GET',
      url: entry.request?.url ?? '',
      status: typeof entry.response?.status === 'number' ? entry.response.status : 0,
      statusText: entry.response?.statusText ?? '',
      mimeType,
      resourceType: resourceType(entry, mimeType),
      size: entrySize(entry),
      time: typeof entry.time === 'number' ? entry.time : 0,
      startedDateTime: entry.startedDateTime ?? '',
    }
  })

  return {
    ok: true,
    rows,
    kpis: summarizeHar(rows),
    findings: findSensitiveData(document),
    document,
  }
}

export function summarizeHar(rows: readonly HarRequestRow[]): HarKpis {
  const statusBreakdown: Record<string, number> = {}
  const typeBreakdown: Record<string, number> = {}
  let totalSize = 0
  let errorCount = 0
  for (const row of rows) {
    totalSize += row.size
    const bucket = statusBucket(row.status)
    statusBreakdown[bucket] = (statusBreakdown[bucket] ?? 0) + 1
    typeBreakdown[row.resourceType] = (typeBreakdown[row.resourceType] ?? 0) + 1
    if (row.status >= 400) errorCount += 1
  }
  const slowest = [...rows].sort((left, right) => right.time - left.time).slice(0, 5)
  return {
    totalRequests: rows.length,
    totalSize,
    slowest,
    errorCount,
    statusBreakdown,
    typeBreakdown,
  }
}

export function findSensitiveData(document: HarDocument): SensitiveFinding[] {
  const findings: SensitiveFinding[] = []
  document.log.entries.forEach((raw, entryIndex) => {
    const entry = (isRecord(raw) ? raw : {}) as HarEntry
    collectHeaderFindings(findings, entryIndex, 'request', asHeaders(entry.request?.headers))
    collectHeaderFindings(findings, entryIndex, 'response', asHeaders(entry.response?.headers))
    if (Array.isArray(entry.request?.cookies) && entry.request.cookies.length > 0) {
      findings.push({ entryIndex, location: 'request.cookies', name: 'Cookie', reason: 'Tablica cookies żądania' })
    }
    if (Array.isArray(entry.response?.cookies) && entry.response.cookies.length > 0) {
      findings.push({ entryIndex, location: 'response.cookies', name: 'Set-Cookie', reason: 'Tablica cookies odpowiedzi' })
    }
    const url = entry.request?.url ?? ''
    if (TOKEN_QUERY.test(url) || BEARER.test(url)) {
      findings.push({ entryIndex, location: 'request.url', name: 'URL', reason: 'Token w adresie URL' })
    }
    for (const query of asHeaders(entry.request?.queryString)) {
      if (TOKEN_QUERY.test(`${query.name}=${query.value}`) || BEARER.test(query.value) || /token|authorization|cookie/i.test(query.name)) {
        findings.push({
          entryIndex,
          location: 'request.queryString',
          name: query.name,
          reason: 'Wrażliwy parametr zapytania',
        })
      }
    }
    const postText = entry.request?.postData?.text ?? ''
    if (BEARER.test(postText) || /"(?:password|token|authorization)"\s*:/i.test(postText)) {
      findings.push({ entryIndex, location: 'request.postData', name: 'body', reason: 'Token albo hasło w treści żądania' })
    }
  })
  return findings
}

function collectHeaderFindings(
  findings: SensitiveFinding[],
  entryIndex: number,
  side: 'request' | 'response',
  headers: readonly HarHeader[],
): void {
  for (const header of headers) {
    const name = headerName(header.name)
    if (SENSITIVE_HEADERS.has(name)) {
      findings.push({
        entryIndex,
        location: `${side}.headers`,
        name: header.name,
        reason: `Nagłówek ${header.name}`,
      })
      continue
    }
    if (BEARER.test(header.value)) {
      findings.push({
        entryIndex,
        location: `${side}.headers`,
        name: header.name,
        reason: 'Wartość Bearer w nagłówku',
      })
    }
  }
}

function redactHeaders(headers: unknown): HarHeader[] {
  return asHeaders(headers).flatMap((header) => {
    const name = headerName(header.name)
    if (SENSITIVE_HEADERS.has(name)) return []
    if (BEARER.test(header.value)) return [{ name: header.name, value: 'Bearer [usunięte]' }]
    return [header]
  })
}

function redactUrl(url: string): string {
  try {
    const parsed = new URL(url)
    for (const key of [...parsed.searchParams.keys()]) {
      if (/token|auth|api[_-]?key|session|password/i.test(key)) parsed.searchParams.set(key, '[usunięte]')
    }
    return parsed.toString()
  } catch {
    return url.replace(BEARER, 'Bearer [usunięte]')
  }
}

export function sanitizeHar(document: HarDocument): HarDocument {
  const clone = structuredClone(document)
  clone.log.entries = clone.log.entries.map((raw) => {
    const entry = (isRecord(raw) ? raw : {}) as HarEntry
    if (entry.request) {
      entry.request.headers = redactHeaders(entry.request.headers)
      entry.request.cookies = []
      if (typeof entry.request.url === 'string') entry.request.url = redactUrl(entry.request.url)
      if (Array.isArray(entry.request.queryString)) {
        entry.request.queryString = asHeaders(entry.request.queryString).map((item) =>
          /token|auth|api[_-]?key|session|password/i.test(item.name) ? { ...item, value: '[usunięte]' } : item,
        )
      }
      if (entry.request.postData?.text && BEARER.test(entry.request.postData.text)) {
        entry.request.postData.text = entry.request.postData.text.replace(BEARER, 'Bearer [usunięte]')
      }
    }
    if (entry.response) {
      entry.response.headers = redactHeaders(entry.response.headers)
      entry.response.cookies = []
    }
    return entry
  })
  return clone
}

export function serializeHar(document: HarDocument): string {
  return `${JSON.stringify(document, null, 2)}\n`
}

export function filterHarRows(
  rows: readonly HarRequestRow[],
  query: string,
  status: string,
  type: string,
): HarRequestRow[] {
  const needle = query.trim().toLowerCase()
  return rows.filter((row) => {
    if (status && statusBucket(row.status) !== status && String(row.status) !== status) return false
    if (type && row.resourceType !== type) return false
    if (!needle) return true
    return `${row.method} ${row.url} ${row.status} ${row.mimeType} ${row.resourceType}`.toLowerCase().includes(needle)
  })
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatMs(value: number): string {
  if (value < 1000) return `${Math.round(value)} ms`
  return `${(value / 1000).toFixed(2)} s`
}
