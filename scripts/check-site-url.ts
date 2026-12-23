#!/usr/bin/env node
// Fail a production build that still publishes the placeholder host.
// Usage: node scripts/check-site-url.ts [dist]
//
// VERCEL_ENV=production enforces the check. Previews, local builds, and CI
// leave VERCEL_ENV unset or set to preview/development and only warn.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const placeholder = 'devnarzedzia.example'
const tagPattern = /<(link|meta)\b[^>]*>/gi
const canonicalOrOg = /rel=["']canonical["']|property=["']og:[^"']*["']/i

function walkHtml(directory: string): string[] {
  const files: string[] = []
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry)
    const stats = statSync(path)
    if (stats.isDirectory()) {
      files.push(...walkHtml(path))
      continue
    }
    if (entry.endsWith('.html')) files.push(path)
  }
  return files
}

if (!existsSync(dist) || !statSync(dist).isDirectory()) {
  console.log(`FAIL: dist directory not found: ${dist}`)
  process.exit(1)
}

const problems: string[] = []

const sitemap = join(dist, 'sitemap.xml')
if (!existsSync(sitemap) || !statSync(sitemap).isFile()) {
  problems.push('sitemap.xml is missing')
} else if (readFileSync(sitemap, 'utf8').includes(placeholder)) {
  problems.push(`sitemap.xml contains ${placeholder}`)
}

let htmlHits = 0
let htmlExample = ''
for (const file of walkHtml(dist)) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/)
  lines.forEach((line, index) => {
    const matches = line.match(tagPattern) ?? []
    for (const tag of matches) {
      if (!tag.includes(placeholder)) continue
      if (!canonicalOrOg.test(tag)) continue
      htmlHits += 1
      if (!htmlExample) htmlExample = `${file}:${index + 1}:${tag}`
    }
  })
}
if (htmlHits > 0) {
  problems.push(`canonical/og URLs in ${htmlHits} tag(s); example: ${htmlExample}`)
}

const report = problems.length > 0 ? `${problems.join('\n')}\n` : ''

if (process.env.VERCEL_ENV === 'production') {
  if (problems.length > 0) {
    console.log(`FAIL: production build still references ${placeholder}`)
    process.stdout.write(report)
    process.exit(1)
  }
  console.log(`PASS: production site URL does not use ${placeholder}`)
  process.exit(0)
}

if (problems.length > 0) {
  console.log(
    `WARN: ${placeholder} is present, but VERCEL_ENV is not production (${process.env.VERCEL_ENV ?? 'unset'}); not failing the build`,
  )
  process.stdout.write(report)
}
console.log('PASS: site URL check skipped outside production')
process.exit(0)
