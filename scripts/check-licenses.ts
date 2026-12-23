#!/usr/bin/env node
// Fails when a dependency can only be used under GPL, AGPL, or LGPL.
// A dual licence such as "MIT OR GPL-3.0-only" is allowed, because the
// permissive alternative can be chosen. "GPL-2.0 OR GPL-3.0" is not.
//
// Usage:
//   node scripts/check-licenses.ts            # self-test, then `pnpm licenses list --json`
//   node scripts/check-licenses.ts --self-test
//   node scripts/check-licenses.ts --file licenses.json

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const COPYLEFT =
  /\b(AGPL|LGPL|GPL)\b|affero|lesser general public|library general public|general public licen[cs]e/i

export interface LicensedPackage {
  name: string
  version: string
  license: string
}

function splitTopLevelOr(expression: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  const re = /\(|\)|\s+OR\s+/gi
  let match = re.exec(expression)
  while (match) {
    if (match[0] === '(') {
      depth += 1
    } else if (match[0] === ')') {
      depth -= 1
    } else if (depth === 0) {
      parts.push(expression.slice(start, match.index))
      start = match.index + match[0].length
    }
    match = re.exec(expression)
  }
  parts.push(expression.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

export function isCopyleftOnly(license: unknown): boolean {
  if (typeof license !== 'string') return false
  const expression = license.trim()
  if (!expression) return false
  const options = splitTopLevelOr(expression)
  return options.every((option) => COPYLEFT.test(option))
}

function licenseText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(licenseText).filter(Boolean).join(' OR ')
  if (value && typeof value === 'object') {
    const record = value as { type?: unknown; license?: unknown }
    if (typeof record.type === 'string') return record.type
    if (typeof record.license === 'string') return record.license
  }
  return ''
}

export function collectPackages(data: unknown): LicensedPackage[] {
  const packages: LicensedPackage[] = []
  if (!data || typeof data !== 'object') return packages

  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (!item || typeof item !== 'object') continue
        const record = item as {
          name?: unknown
          version?: unknown
          versions?: unknown
          license?: unknown
          licenses?: unknown
        }
        const versions = Array.isArray(record.versions) ? record.versions[0] : ''
        packages.push({
          name: typeof record.name === 'string' && record.name ? record.name : key,
          version: String(record.version || versions || ''),
          license: licenseText(record.license ?? record.licenses) || key,
        })
      }
      continue
    }
    if (value && typeof value === 'object' && ('license' in value || 'licenses' in value)) {
      const record = value as {
        name?: unknown
        version?: unknown
        license?: unknown
        licenses?: unknown
      }
      packages.push({
        name: typeof record.name === 'string' && record.name ? record.name : key,
        version: String(record.version || ''),
        license: licenseText(record.license ?? record.licenses),
      })
    }
  }
  return packages
}

export function forbiddenPackages(data: unknown): LicensedPackage[] {
  return collectPackages(data).filter((pkg) => isCopyleftOnly(pkg.license))
}

function selfTest(): boolean {
  const cases: Array<[string, boolean]> = [
    ['MIT', false],
    ['Apache-2.0', false],
    ['BSD-3-Clause', false],
    ['ISC', false],
    ['0BSD', false],
    ['Unlicense', false],
    ['MPL-2.0', false],
    ['GPL-3.0-only', true],
    ['GPL-2.0-or-later', true],
    ['LGPL-2.1-only', true],
    ['AGPL-3.0-only', true],
    ['GNU General Public License v2', true],
    ['GNU Lesser General Public License', true],
    ['GNU Affero General Public License', true],
    ['MIT OR GPL-3.0-only', false],
    ['(MIT OR Apache-2.0)', false],
    ['GPL-2.0-only OR GPL-3.0-only', true],
    ['MIT AND GPL-3.0-only', true],
    ['MIT OR (LGPL-2.1-only AND GPL-2.0-only)', false],
    ['GPL-2.0-only WITH Classpath-exception-2.0', true],
    ['', false],
  ]
  const failures: string[] = []
  for (const [license, want] of cases) {
    const got = isCopyleftOnly(license)
    if (got !== want) failures.push(`${JSON.stringify(license)} => ${got}, expected ${want}`)
  }

  const grouped = {
    MIT: [{ name: 'ok-pkg', version: '1.0.0', license: 'MIT' }],
    'GPL-3.0-only': [{ name: 'copyleft-pkg', version: '2.0.0', license: 'GPL-3.0-only' }],
  }
  const found = forbiddenPackages(grouped)
  if (found.length !== 1 || found[0]?.name !== 'copyleft-pkg') {
    failures.push(`grouped scan found ${found.map((pkg) => pkg.name).join(', ') || 'nothing'}`)
  }

  const flat = forbiddenPackages({
    'dual@1.0.0': { name: 'dual', version: '1.0.0', license: 'MIT OR Apache-2.0' },
    'agpl@1.0.0': { name: 'agpl', version: '1.0.0', license: 'AGPL-3.0-or-later' },
  })
  if (flat.length !== 1 || flat[0]?.name !== 'agpl') {
    failures.push(`flat scan found ${flat.map((pkg) => pkg.name).join(', ') || 'nothing'}`)
  }

  if (failures.length > 0) {
    console.error('check-licenses self-test failed:')
    for (const failure of failures) console.error(`  ${failure}`)
    return false
  }
  console.log(`check-licenses self-test passed (${cases.length + 2} cases).`)
  return true
}

function readLicenses(file: string): unknown {
  if (file) return JSON.parse(readFileSync(file, 'utf8')) as unknown
  const result = spawnSync('pnpm', ['licenses', 'list', '--json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    process.stderr.write(result.stderr || '')
    throw new Error(`pnpm licenses list exited ${result.status}`)
  }
  const stdout = result.stdout.trim()
  return stdout ? (JSON.parse(stdout) as unknown) : {}
}

function isDirectRun(): boolean {
  const entry = process.argv[1]
  return Boolean(entry) && import.meta.url === pathToFileURL(entry).href
}

function main(): void {
  const args = process.argv.slice(2)
  const selfTestOnly = args.includes('--self-test')
  const fileFlag = args.indexOf('--file')
  const file = fileFlag >= 0 ? (args[fileFlag + 1] ?? '') : ''

  if (!selfTest()) process.exit(1)
  if (selfTestOnly) return

  const forbidden = forbiddenPackages(readLicenses(file))
  if (forbidden.length === 0) {
    console.log('Licence check passed: no GPL, AGPL, or LGPL-only dependencies.')
    return
  }
  console.error(
    `Licence check failed: ${forbidden.length} copyleft-only dependenc${forbidden.length === 1 ? 'y' : 'ies'}:`,
  )
  for (const pkg of forbidden) {
    console.error(`  ${pkg.name}@${pkg.version || '?'}  ${pkg.license}`)
  }
  process.exit(1)
}

if (isDirectRun()) main()
