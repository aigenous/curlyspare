import { describe, expect, it } from 'vitest'
import { buildCsp, defaultCspDirectives, exportSecurityHeaders, type SecurityHeaderOptions } from './csp'

const options: SecurityHeaderOptions = {
  csp: defaultCspDirectives,
  hsts: true,
  hstsMaxAge: 31536000,
  hstsIncludeSubDomains: true,
  hstsPreload: false,
  frameOptions: 'DENY',
  referrerPolicy: 'strict-origin-when-cross-origin',
  permissionsPolicy: 'camera=(), microphone=()',
}

describe('CSP builder', () => {
  it('joins the selected directives', () => {
    expect(buildCsp(defaultCspDirectives)).toContain("default-src 'self'")
    expect(buildCsp(defaultCspDirectives)).toContain("frame-ancestors 'none'")
  })

  it('exports vercel.json, Next.js and Nginx snippets', () => {
    const vercel = exportSecurityHeaders(options, 'vercel')
    expect(vercel).toContain('"Content-Security-Policy"')
    expect(vercel).toContain('Strict-Transport-Security')
    expect(JSON.parse(vercel)).toMatchObject({
      headers: [{ source: '/(.*)' }],
    })

    const next = exportSecurityHeaders(options, 'next')
    expect(next).toContain("source: '/:path*'")
    expect(next).toContain('X-Frame-Options')

    const nginx = exportSecurityHeaders(options, 'nginx')
    expect(nginx).toContain('add_header Content-Security-Policy')
    expect(nginx).toContain('always;')
  })
})
