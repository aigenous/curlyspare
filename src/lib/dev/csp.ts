import { assertNever } from './result'

export type HeaderExportFormat = 'vercel' | 'next' | 'nginx'
export type FrameOption = 'DENY' | 'SAMEORIGIN' | 'off'
export type ReferrerPolicy =
  | 'no-referrer'
  | 'no-referrer-when-downgrade'
  | 'origin'
  | 'origin-when-cross-origin'
  | 'same-origin'
  | 'strict-origin'
  | 'strict-origin-when-cross-origin'
  | 'unsafe-url'

export interface CspDirectives {
  defaultSrc: string
  scriptSrc: string
  styleSrc: string
  imgSrc: string
  fontSrc: string
  connectSrc: string
  frameSrc: string
  objectSrc: string
  baseUri: string
  formAction: string
  frameAncestors: string
}

export interface SecurityHeaderOptions {
  csp: CspDirectives
  hsts: boolean
  hstsMaxAge: number
  hstsIncludeSubDomains: boolean
  hstsPreload: boolean
  frameOptions: FrameOption
  referrerPolicy: ReferrerPolicy
  permissionsPolicy: string
}

export const defaultCspDirectives: CspDirectives = {
  defaultSrc: "'self'",
  scriptSrc: "'self'",
  styleSrc: "'self'",
  imgSrc: "'self' data:",
  fontSrc: "'self'",
  connectSrc: "'self'",
  frameSrc: "'none'",
  objectSrc: "'none'",
  baseUri: "'self'",
  formAction: "'self'",
  frameAncestors: "'none'",
}

export function buildCsp(directives: CspDirectives): string {
  const parts: Array<[string, string]> = [
    ['default-src', directives.defaultSrc],
    ['script-src', directives.scriptSrc],
    ['style-src', directives.styleSrc],
    ['img-src', directives.imgSrc],
    ['font-src', directives.fontSrc],
    ['connect-src', directives.connectSrc],
    ['frame-src', directives.frameSrc],
    ['object-src', directives.objectSrc],
    ['base-uri', directives.baseUri],
    ['form-action', directives.formAction],
    ['frame-ancestors', directives.frameAncestors],
  ]
  return parts
    .filter(([, value]) => value.trim() !== '')
    .map(([name, value]) => `${name} ${value.trim()}`)
    .join('; ')
}

export function buildSecurityHeaders(options: SecurityHeaderOptions): Array<{ key: string; value: string }> {
  const headers: Array<{ key: string; value: string }> = [
    { key: 'Content-Security-Policy', value: buildCsp(options.csp) },
  ]
  if (options.hsts) {
    const bits = [`max-age=${Math.max(0, Math.floor(options.hstsMaxAge))}`]
    if (options.hstsIncludeSubDomains) bits.push('includeSubDomains')
    if (options.hstsPreload) bits.push('preload')
    headers.push({ key: 'Strict-Transport-Security', value: bits.join('; ') })
  }
  if (options.frameOptions !== 'off') {
    headers.push({ key: 'X-Frame-Options', value: options.frameOptions })
  }
  headers.push({ key: 'Referrer-Policy', value: options.referrerPolicy })
  if (options.permissionsPolicy.trim() !== '') {
    headers.push({ key: 'Permissions-Policy', value: options.permissionsPolicy.trim() })
  }
  headers.push({ key: 'X-Content-Type-Options', value: 'nosniff' })
  return headers
}

export function exportSecurityHeaders(options: SecurityHeaderOptions, format: HeaderExportFormat): string {
  const headers = buildSecurityHeaders(options)
  switch (format) {
    case 'vercel':
      return `${JSON.stringify(
        {
          headers: [
            {
              source: '/(.*)',
              headers,
            },
          ],
        },
        null,
        2,
      )}\n`
    case 'next': {
      const entries = headers
        .map((header) => `          { key: ${JSON.stringify(header.key)}, value: ${JSON.stringify(header.value)} },`)
        .join('\n')
      return `/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
${entries}
        ],
      },
    ]
  },
}

export default nextConfig
`
    }
    case 'nginx':
      return `${headers.map((header) => `add_header ${header.key} "${header.value.replaceAll('"', '\\"')}" always;`).join('\n')}\n`
    default:
      return assertNever(format)
  }
}
