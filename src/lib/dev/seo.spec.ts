import { describe, expect, it } from 'vitest'
import { buildRobotsTxt, buildSeoHtml, previewHost } from './seo'

describe('SEO helpers', () => {
  it('builds escaped meta tags and Open Graph fields', () => {
    const html = buildSeoHtml({
      title: 'Narzędzia "lokalne"',
      description: 'Opis & więcej',
      canonical: 'https://example.com/start',
      siteName: 'CurlySpare',
      locale: 'pl_PL',
      image: 'https://example.com/og.png',
      twitterCard: 'summary_large_image',
      twitterSite: '@curlyspare',
      robots: 'index,follow',
      robotsTxt: '',
    })
    expect(html).toContain('<title>Narzędzia &quot;lokalne&quot;</title>')
    expect(html).toContain('content="Opis &amp; więcej"')
    expect(html).toContain('property="og:image"')
    expect(html).toContain('name="twitter:card"')
    expect(html).toContain('rel="canonical"')
  })

  it('builds robots.txt from allow and disallow lists', () => {
    const text = buildRobotsTxt({
      userAgent: '*',
      allow: '/public',
      disallow: '/admin\n/tmp',
      sitemap: 'https://example.com/sitemap.xml',
      crawlDelay: '',
    })
    expect(text).toBe(`User-agent: *
Allow: /public
Disallow: /admin
Disallow: /tmp
Sitemap: https://example.com/sitemap.xml
`)
  })

  it('reads the host from a canonical URL', () => {
    expect(previewHost('https://curlyspare.example/docs')).toBe('curlyspare.example')
  })
})
