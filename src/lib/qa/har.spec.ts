import { describe, expect, it } from 'vitest'
import { filterHarRows, findSensitiveData, parseHar, sanitizeHar, serializeHar } from './har'

const sample = {
  log: {
    version: '1.2',
    entries: [
      {
        startedDateTime: '2026-12-23T10:00:00.000Z',
        time: 120,
        _resourceType: 'document',
        request: {
          method: 'GET',
          url: 'https://example.test/app',
          headers: [{ name: 'Accept', value: 'text/html' }],
          cookies: [],
        },
        response: {
          status: 200,
          statusText: 'OK',
          headers: [{ name: 'Content-Type', value: 'text/html' }],
          cookies: [],
          content: { size: 2048, mimeType: 'text/html' },
        },
      },
      {
        startedDateTime: '2026-12-23T10:00:01.000Z',
        time: 840,
        _resourceType: 'xhr',
        request: {
          method: 'POST',
          url: 'https://example.test/api/login?access_token=sekret',
          headers: [
            { name: 'Authorization', value: 'Bearer abc.def.ghi' },
            { name: 'Cookie', value: 'sid=tajne' },
          ],
          cookies: [{ name: 'sid', value: 'tajne' }],
          queryString: [{ name: 'access_token', value: 'sekret' }],
          postData: { text: '{"password":"tajne"}' },
        },
        response: {
          status: 500,
          statusText: 'Error',
          headers: [
            { name: 'Set-Cookie', value: 'sid=nowe' },
            { name: 'X-Trace', value: 'Bearer leftover' },
          ],
          cookies: [{ name: 'sid', value: 'nowe' }],
          content: { size: 128, mimeType: 'application/json' },
        },
      },
      {
        startedDateTime: '2026-12-23T10:00:02.000Z',
        time: 40,
        request: {
          method: 'GET',
          url: 'https://example.test/missing',
          headers: [],
        },
        response: {
          status: 404,
          statusText: 'Not Found',
          headers: [],
          content: { size: 16, mimeType: 'text/plain' },
        },
      },
    ],
  },
}

describe('HAR analyzer', () => {
  it('rejects empty and non-HAR input', () => {
    expect(parseHar('').ok).toBe(false)
    expect(parseHar('{').ok).toBe(false)
    expect(parseHar('{"hello":true}').ok).toBe(false)
  })

  it('computes KPIs, slowest requests and error counts', () => {
    const result = parseHar(JSON.stringify(sample))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.kpis.totalRequests).toBe(3)
    expect(result.kpis.totalSize).toBe(2192)
    expect(result.kpis.errorCount).toBe(2)
    expect(result.kpis.slowest[0]?.time).toBe(840)
    expect(result.kpis.statusBreakdown['2xx']).toBe(1)
    expect(result.kpis.statusBreakdown['4xx']).toBe(1)
    expect(result.kpis.statusBreakdown['5xx']).toBe(1)
    expect(result.kpis.typeBreakdown.document).toBe(1)
    expect(result.kpis.typeBreakdown.xhr).toBe(1)
  })

  it('finds Authorization, Cookie, Set-Cookie and Bearer tokens', () => {
    const findings = findSensitiveData(sample)
    const names = findings.map((item) => item.name.toLowerCase())
    expect(names).toEqual(expect.arrayContaining(['authorization', 'cookie', 'set-cookie']))
    expect(findings.some((item) => item.reason.includes('Bearer'))).toBe(true)
    expect(findings.some((item) => item.location === 'request.url')).toBe(true)
  })

  it('strips sensitive headers and cookies from a downloaded copy', () => {
    const cleaned = sanitizeHar(sample)
    const serialized = serializeHar(cleaned)
    expect(serialized).not.toContain('Bearer abc.def.ghi')
    expect(serialized).not.toContain('sid=tajne')
    expect(serialized).not.toContain('sid=nowe')
    expect(serialized).not.toContain('sekret')
    const parsed = parseHar(serialized)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.findings.filter((item) => /authorization|cookie|set-cookie/i.test(item.name))).toEqual([])
    expect(cleaned.log.entries[1]?.request?.cookies).toEqual([])
    expect(cleaned.log.entries[1]?.response?.cookies).toEqual([])
  })

  it('filters the request table by text, status and type', () => {
    const result = parseHar(JSON.stringify(sample))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(filterHarRows(result.rows, 'login', '', '')).toHaveLength(1)
    expect(filterHarRows(result.rows, '', '5xx', '')).toHaveLength(1)
    expect(filterHarRows(result.rows, '', '', 'xhr')).toHaveLength(1)
  })
})
