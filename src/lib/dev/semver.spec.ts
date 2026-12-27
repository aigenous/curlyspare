import { describe, expect, it } from 'vitest'
import { bumpSemVer, compareSemVerStrings, parseSemVer, satisfiesSemVer } from './semver'

describe('SemVer', () => {
  it('parses versions with prerelease and build metadata', () => {
    const parsed = parseSemVer('v1.2.3-alpha.1+build.5')
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.value).toMatchObject({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: ['alpha', '1'],
      build: ['build', '5'],
    })
  })

  it('bumps major, minor, patch and prerelease', () => {
    expect(bumpSemVer('1.2.3', 'major')).toEqual({ ok: true, value: '2.0.0' })
    expect(bumpSemVer('1.2.3', 'minor')).toEqual({ ok: true, value: '1.3.0' })
    expect(bumpSemVer('1.2.3', 'patch')).toEqual({ ok: true, value: '1.2.4' })
    expect(bumpSemVer('1.2.3', 'prerelease', 'alpha')).toEqual({ ok: true, value: '1.2.4-alpha.0' })
    expect(bumpSemVer('1.2.4-alpha.0', 'prerelease')).toEqual({ ok: true, value: '1.2.4-alpha.1' })
  })

  it('compares versions according to SemVer precedence', () => {
    expect(compareSemVerStrings('1.0.0', '1.0.1')).toEqual({ ok: true, value: -1 })
    expect(compareSemVerStrings('1.0.0-alpha', '1.0.0')).toEqual({ ok: true, value: -1 })
    expect(compareSemVerStrings('1.0.0-alpha.1', '1.0.0-beta')).toEqual({ ok: true, value: -1 })
  })

  it('evaluates caret, tilde, comparators and unions', () => {
    expect(satisfiesSemVer('1.2.4', '^1.2.3')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('2.0.0', '^1.2.3')).toEqual({ ok: true, value: false })
    expect(satisfiesSemVer('1.2.9', '~1.2.3')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('1.3.0', '~1.2.3')).toEqual({ ok: true, value: false })
    expect(satisfiesSemVer('1.5.0', '>=1.2.0 <2.0.0')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('1.2.9', '1.2.x')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('1.4.0', '1.2.x')).toEqual({ ok: true, value: false })
    expect(satisfiesSemVer('2.1.0', '^1.0.0 || ^2.0.0')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('0.2.4', '^0.2.3')).toEqual({ ok: true, value: true })
    expect(satisfiesSemVer('0.3.0', '^0.2.3')).toEqual({ ok: true, value: false })
  })
})
