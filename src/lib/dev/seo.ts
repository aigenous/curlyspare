import { assertNever } from './result'

export type RobotsDirective = 'index,follow' | 'noindex,follow' | 'index,nofollow' | 'noindex,nofollow'

export interface SeoInput {
  title: string
  description: string
  canonical: string
  siteName: string
  locale: string
  image: string
  twitterCard: 'summary' | 'summary_large_image'
  twitterSite: string
  robots: RobotsDirective
  robotsTxt: string
}

export interface RobotsTxtInput {
  userAgent: string
  allow: string
  disallow: string
  sitemap: string
  crawlDelay: string
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function meta(name: string, content: string, property = false): string {
  if (content.trim() === '') return ''
  const attr = property ? 'property' : 'name'
  return `  <meta ${attr}="${escapeHtml(name)}" content="${escapeHtml(content.trim())}">`
}

export function buildSeoHtml(input: SeoInput): string {
  const lines = [
    `  <title>${escapeHtml(input.title.trim() || 'Tytuł strony')}</title>`,
    meta('description', input.description),
    meta('robots', input.robots),
    input.canonical.trim() ? `  <link rel="canonical" href="${escapeHtml(input.canonical.trim())}">` : '',
    meta('og:title', input.title, true),
    meta('og:description', input.description, true),
    meta('og:type', 'website', true),
    meta('og:url', input.canonical, true),
    meta('og:site_name', input.siteName, true),
    meta('og:locale', input.locale, true),
    meta('og:image', input.image, true),
    meta('twitter:card', input.twitterCard),
    meta('twitter:title', input.title),
    meta('twitter:description', input.description),
    meta('twitter:image', input.image),
    meta('twitter:site', input.twitterSite),
  ].filter((line) => line !== '')
  return `${lines.join('\n')}\n`
}

export function buildRobotsTxt(input: RobotsTxtInput): string {
  const lines = [`User-agent: ${input.userAgent.trim() || '*'}`]
  for (const path of input.allow.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
    lines.push(`Allow: ${path}`)
  }
  for (const path of input.disallow.split(/\r?\n/).map((item) => item.trim()).filter(Boolean)) {
    lines.push(`Disallow: ${path}`)
  }
  if (input.crawlDelay.trim() !== '') lines.push(`Crawl-delay: ${input.crawlDelay.trim()}`)
  if (input.sitemap.trim() !== '') lines.push(`Sitemap: ${input.sitemap.trim()}`)
  return `${lines.join('\n')}\n`
}

export function previewHost(canonical: string): string {
  try {
    return new URL(canonical).host
  } catch {
    return canonical.replace(/^https?:\/\//, '').split('/')[0] || 'example.com'
  }
}

export function cardKindLabel(kind: SeoInput['twitterCard']): string {
  switch (kind) {
    case 'summary':
      return 'Mała karta'
    case 'summary_large_image':
      return 'Duży obraz'
    default:
      return assertNever(kind)
  }
}
