import { describe, expect, it } from 'vitest'
import { buildQrPayload } from './qr-payload'

describe('QR payload builders', () => {
  it('builds a URL and adds https when the scheme is missing', () => {
    expect(buildQrPayload({ kind: 'url', fields: { url: 'example.test/a' } })).toEqual({
      ok: true,
      payload: 'https://example.test/a',
    })
  })

  it('keeps plain text and rejects an empty value', () => {
    expect(buildQrPayload({ kind: 'text', fields: { text: '  Ala  ' } })).toEqual({
      ok: true,
      payload: 'Ala',
    })
    expect(buildQrPayload({ kind: 'text', fields: { text: '   ' } }).ok).toBe(false)
  })

  it('escapes Wi-Fi fields and marks a hidden network', () => {
    const result = buildQrPayload({
      kind: 'wifi',
      fields: { ssid: 'Biuro;A', password: 'a:b', encryption: 'WPA', hidden: true },
    })
    expect(result).toEqual({
      ok: true,
      payload: 'WIFI:T:WPA;S:Biuro\\;A;P:a\\:b;H:true;;',
    })
  })

  it('builds vCard, mailto, SMS, tel, geo and VEVENT payloads', () => {
    const vcard = buildQrPayload({
      kind: 'vcard',
      fields: {
        firstName: 'Anna',
        lastName: 'Testowa',
        organization: 'Firma',
        phone: '500100200',
        email: 'anna@example.test',
        website: 'https://example.test',
        address: 'Testowo',
      },
    })
    expect(vcard.ok && vcard.payload).toContain('BEGIN:VCARD')
    expect(vcard.ok && vcard.payload).toContain('FN:Anna Testowa')

    expect(
      buildQrPayload({
        kind: 'email',
        fields: { to: 'a@example.test', subject: 'Hej', body: 'Treść' },
      }),
    ).toEqual({ ok: true, payload: 'mailto:a@example.test?subject=Hej&body=Tre%C5%9B%C4%87' })

    expect(buildQrPayload({ kind: 'sms', fields: { phone: '+48 500 100 200', body: 'Cześć' } })).toEqual({
      ok: true,
      payload: 'SMSTO:+48500100200:Cześć',
    })
    expect(buildQrPayload({ kind: 'phone', fields: { phone: '500 100 200' } })).toEqual({
      ok: true,
      payload: 'tel:500100200',
    })
    expect(buildQrPayload({ kind: 'geo', fields: { latitude: '52,23', longitude: '21.01' } })).toEqual({
      ok: true,
      payload: 'geo:52.23,21.01',
    })
    const event = buildQrPayload({
      kind: 'event',
      fields: {
        title: 'Demo',
        start: '2026-12-23T10:00',
        end: '2026-12-23T11:00',
        location: 'Sala',
        description: 'Opis',
      },
    })
    expect(event.ok && event.payload).toContain('BEGIN:VEVENT')
    expect(event.ok && event.payload).toContain('DTSTART:20261223T100000')
  })
})
