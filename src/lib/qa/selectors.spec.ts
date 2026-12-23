/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest'
import { queryCss, queryXPath } from './selectors'

const html = `
  <main>
    <h1>Logowanie</h1>
    <form id="login">
      <label for="email">E-mail</label>
      <input id="email" name="email" type="email">
      <button type="submit" class="btn primary">Zaloguj</button>
    </form>
    <script>window.__pwned = true</script>
  </main>
`

describe('CSS and XPath tester', () => {
  it('matches CSS selectors and reports tag, attributes and text', () => {
    const result = queryCss(html, 'form button.primary')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.count).toBe(1)
    expect(result.matches[0]?.tag).toBe('button')
    expect(result.matches[0]?.attributes.type).toBe('submit')
    expect(result.matches[0]?.text).toBe('Zaloguj')
  })

  it('matches XPath expressions', () => {
    const result = queryXPath(html, '//button[@type="submit"]')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.count).toBe(1)
    expect(result.matches[0]?.attributes.class).toBe('btn primary')
  })

  it('rejects empty HTML and invalid selectors', () => {
    expect(queryCss('', 'div').ok).toBe(false)
    expect(queryCss(html, '').ok).toBe(false)
    expect(queryCss(html, ':::').ok).toBe(false)
    expect(queryXPath(html, '//[').ok).toBe(false)
  })

  it('does not execute scripts from the pasted HTML', () => {
    const before = (globalThis as { __pwned?: boolean }).__pwned
    queryCss(html, 'script')
    expect((globalThis as { __pwned?: boolean }).__pwned).toBe(before)
    expect(document.querySelector('script')).toBeNull()
  })
})
