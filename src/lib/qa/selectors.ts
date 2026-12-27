export interface SelectorMatch {
  tag: string
  attributes: Record<string, string>
  text: string
  html: string
}

export interface SelectorSuccess {
  ok: true
  count: number
  matches: SelectorMatch[]
}

export interface SelectorFailure {
  ok: false
  error: string
}

export type SelectorResult = SelectorSuccess | SelectorFailure

export const SELECTOR_CHEATSHEET = [
  { kind: 'CSS', expression: '#login', meaning: 'Element o id login' },
  { kind: 'CSS', expression: '.btn.primary', meaning: 'Element z klasami btn i primary' },
  { kind: 'CSS', expression: 'form input[name="email"]', meaning: 'Pole e-mail wewnątrz formularza' },
  { kind: 'CSS', expression: 'button:disabled', meaning: 'Wyłączony przycisk' },
  { kind: 'CSS', expression: 'li:nth-child(2)', meaning: 'Drugi element listy' },
  { kind: 'XPath', expression: '//button[@type="submit"]', meaning: 'Przycisk submit w całym dokumencie' },
  { kind: 'XPath', expression: '//label[contains(., "E-mail")]', meaning: 'Etykieta zawierająca tekst E-mail' },
  { kind: 'XPath', expression: '(//tr)[1]', meaning: 'Pierwszy wiersz tabeli' },
  { kind: 'XPath', expression: '//*[@data-testid="save"]', meaning: 'Element z atrybutem data-testid' },
] as const

function isFailure(value: Document | SelectorFailure): value is SelectorFailure {
  return 'ok' in value && value.ok === false
}

function parseHtml(html: string): Document | SelectorFailure {
  if (typeof DOMParser === 'undefined') {
    return { ok: false, error: 'DOMParser jest niedostępny w tym środowisku.' }
  }
  const source = html.trim()
  if (!source) return { ok: false, error: 'Wklej fragment HTML.' }
  return new DOMParser().parseFromString(source, 'text/html')
}

function describeElement(element: Element): SelectorMatch {
  const attributes: Record<string, string> = {}
  for (const attribute of Array.from(element.attributes)) {
    attributes[attribute.name] = attribute.value
  }
  const html = element.outerHTML
  return {
    tag: element.tagName.toLowerCase(),
    attributes,
    text: (element.textContent ?? '').replace(/\s+/g, ' ').trim(),
    html: html.length > 240 ? `${html.slice(0, 240)}…` : html,
  }
}

export function queryCss(html: string, selector: string): SelectorResult {
  const parsed = parseHtml(html)
  if (isFailure(parsed)) return parsed
  const expression = selector.trim()
  if (!expression) return { ok: false, error: 'Podaj selektor CSS.' }
  try {
    const nodes = Array.from(parsed.querySelectorAll(expression))
    return { ok: true, count: nodes.length, matches: nodes.map(describeElement) }
  } catch {
    return { ok: false, error: 'Niepoprawny selektor CSS.' }
  }
}

export function queryXPath(html: string, expression: string): SelectorResult {
  const parsed = parseHtml(html)
  if (isFailure(parsed)) return parsed
  const xpath = expression.trim()
  if (!xpath) return { ok: false, error: 'Podaj wyrażenie XPath.' }
  if (typeof parsed.evaluate !== 'function') {
    return { ok: false, error: 'XPath jest niedostępny w tym środowisku.' }
  }
  try {
    const snapshot = parsed.evaluate(xpath, parsed, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null)
    const matches: SelectorMatch[] = []
    for (let index = 0; index < snapshot.snapshotLength; index += 1) {
      const node = snapshot.snapshotItem(index)
      if (node instanceof Element) matches.push(describeElement(node))
      else if (node) {
        matches.push({
          tag: node.nodeName.toLowerCase(),
          attributes: {},
          text: (node.textContent ?? '').replace(/\s+/g, ' ').trim(),
          html: node.textContent ?? '',
        })
      }
    }
    return { ok: true, count: matches.length, matches }
  } catch {
    return { ok: false, error: 'Niepoprawne wyrażenie XPath.' }
  }
}
