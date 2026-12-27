import { toCsv } from './csv'

export const BOUNDARY_CATEGORIES = [
  'liczby',
  'dlugosci',
  'unicode',
  'rtl',
  'emoji',
  'biale-znaki',
  'bezpieczne-ciagi',
] as const

export type BoundaryCategory = (typeof BOUNDARY_CATEGORIES)[number]

export interface BoundaryItem {
  id: string
  category: BoundaryCategory
  label: string
  value: string
  note: string
  sensitive: boolean
}

export const BOUNDARY_CATEGORY_LABELS: Record<BoundaryCategory, string> = {
  liczby: 'Liczby graniczne',
  dlugosci: 'Długości napisów',
  unicode: 'Unicode i znaki diakrytyczne',
  rtl: 'RTL i BiDi',
  emoji: 'Emoji i sekwencje ZWJ',
  'biale-znaki': 'Białe znaki i zero-width',
  'bezpieczne-ciagi': 'Bezpieczne ciągi testowe',
}

export const SECURITY_NOTICE =
  'Ciągi XSS, SQLi i path traversal są wyłącznie do autoryzowanych testów QA we własnym środowisku. Nie wklejaj ich do cudzych systemów.'

const LENGTHS = [0, 1, 255, 256, 1024, 65535] as const

function item(
  id: string,
  category: BoundaryCategory,
  label: string,
  value: string,
  note: string,
  sensitive = false,
): BoundaryItem {
  return { id, category, label, value, note, sensitive }
}

function lengthItems(): BoundaryItem[] {
  return LENGTHS.map((length) =>
    item(
      `len-${length}`,
      'dlugosci',
      `Napis o długości ${length}`,
      'a'.repeat(length),
      length === 0 ? 'Pusty napis — często pomijany w walidacji.' : `${length} znaków ASCII „a”.`,
    ),
  )
}

export function boundaryCatalogue(): BoundaryItem[] {
  return [
    item('int8-min', 'liczby', 'int8 min', '-128', 'Najmniejsza wartość signed 8-bit.'),
    item('int8-max', 'liczby', 'int8 max', '127', 'Największa wartość signed 8-bit.'),
    item('int16-min', 'liczby', 'int16 min', '-32768', 'Najmniejsza wartość signed 16-bit.'),
    item('int16-max', 'liczby', 'int16 max', '32767', 'Największa wartość signed 16-bit.'),
    item('int32-min', 'liczby', 'int32 min', '-2147483648', 'Najmniejsza wartość signed 32-bit.'),
    item('int32-max', 'liczby', 'int32 max', '2147483647', 'Największa wartość signed 32-bit.'),
    item('int64-min', 'liczby', 'int64 min', '-9223372036854775808', 'Najmniejsza wartość signed 64-bit.'),
    item('int64-max', 'liczby', 'int64 max', '9223372036854775807', 'Największa wartość signed 64-bit.'),
    item('zero', 'liczby', 'Zero', '0', 'Granica dodatnich i ujemnych.'),
    item('minus-one', 'liczby', 'Minus jeden', '-1', 'Częsty sentinel i błąd off-by-one.'),
    item('plus-one', 'liczby', 'Jeden', '1', 'Najmniejsza dodatnia liczba całkowita.'),
    item('safe-int-max', 'liczby', 'Number.MAX_SAFE_INTEGER', '9007199254740991', '2^53 − 1, ostatnia bezpieczna liczba całkowita IEEE-754.'),
    item('safe-int-overflow', 'liczby', 'MAX_SAFE_INTEGER + 1', '9007199254740992', 'Pierwsza liczba całkowita, której Number już nie odróżnia od sąsiada.'),
    item('float-tenth', 'liczby', '0.1 + 0.2', String(0.1 + 0.2), 'Klasyczny błąd precyzji zmiennoprzecinkowej.'),
    item('float-eps', 'liczby', 'Number.EPSILON', String(Number.EPSILON), 'Najmniejsza różnica względem 1.'),
    item('float-max', 'liczby', 'Number.MAX_VALUE', String(Number.MAX_VALUE), 'Największa skończona liczba IEEE-754.'),
    item('float-min', 'liczby', 'Number.MIN_VALUE', String(Number.MIN_VALUE), 'Najmniejsza dodatnia liczba zdenormalizowana.'),
    item('float-inf', 'liczby', 'Infinity', 'Infinity', 'Nieskończoność dodatnia.'),
    item('float-ninf', 'liczby', '-Infinity', '-Infinity', 'Nieskończoność ujemna.'),
    item('float-nan', 'liczby', 'NaN', 'NaN', 'Wynik niepoprawnej operacji zmiennoprzecinkowej.'),
    ...lengthItems(),
    item('pl-diacritics', 'unicode', 'Polskie znaki', 'zażółć gęślą jaźń', 'Pełny zestaw polskich diakrytyków.'),
    item('de-umlaut', 'unicode', 'Niemieckie umlauty', 'ÄÖÜ äöü ß', 'Umlauty i eszett.'),
    item('cjk', 'unicode', 'CJK', '漢字かなカナ한글', 'Han, hiragana, katakana i hangul.'),
    item('combining', 'unicode', 'Znaki łączące', 'e\u0301 vs é', 'e + combining acute kontra precomposed é.'),
    item('nbsp-vs-space', 'unicode', 'NBSP w zdaniu', '10\u00A0kg', 'Twarda spacja między liczbą a jednostką.'),
    item('rtl-hebrew', 'rtl', 'Hebrajski', 'שלום עולם', 'Tekst RTL.'),
    item('rtl-arabic', 'rtl', 'Arabski', 'مرحبا بالعالم', 'Tekst RTL z łączeniem liter.'),
    item('bidi-mix', 'rtl', 'Mieszany BiDi', 'User שלום 123', 'LTR i RTL w jednym polu.'),
    item('bidi-override', 'rtl', 'RLO override', 'abc\u202Edef', 'U+202E odwraca kolejność wyświetlania.'),
    item('bidi-isolate', 'rtl', 'Izolaty BiDi', 'start \u2067עברית\u2069 end', 'U+2067 / U+2069 izolują fragment RTL.'),
    item('emoji-basic', 'emoji', 'Emoji podstawowe', '😀🎉🇵🇱', 'Pojedyncze punkty kodowe i flaga PL.'),
    item('emoji-zwj-family', 'emoji', 'Rodzina ZWJ', '👨‍👩‍👧‍👦', 'Sekwencja ZWJ: mężczyzna, kobieta, dziewczynka, chłopiec.'),
    item('emoji-zwj-profession', 'emoji', 'Zawód ZWJ', '👩‍💻', 'Kobieta + ZWJ + laptop.'),
    item('emoji-skin', 'emoji', 'Modyfikator skóry', '👍🏽', 'Emoji z modyfikatorem Fitzpatrick.'),
    item('emoji-vs16', 'emoji', 'Variation selector', '❤️', 'Serce z VS-16 (prezentacja emoji).'),
    item('ws-space', 'biale-znaki', 'Spacja', ' ', 'Zwykła spacja U+0020.'),
    item('ws-tab', 'biale-znaki', 'Tabulator', '\t', 'U+0009.'),
    item('ws-newline', 'biale-znaki', 'Nowa linia', '\n', 'U+000A.'),
    item('ws-crlf', 'biale-znaki', 'CRLF', '\r\n', 'Windowsowy koniec linii.'),
    item('ws-nbsp', 'biale-znaki', 'NBSP', '\u00A0', 'Twarda spacja.'),
    item('ws-zwsp', 'biale-znaki', 'Zero-width space', '\u200B', 'U+200B — niewidoczny, ale liczony w długości.'),
    item('ws-zwnj', 'biale-znaki', 'ZWNJ', '\u200C', 'Zero-width non-joiner.'),
    item('ws-zwj', 'biale-znaki', 'ZWJ', '\u200D', 'Zero-width joiner poza sekwencją emoji.'),
    item('ws-bom', 'biale-znaki', 'BOM', '\uFEFF', 'Byte order mark na początku pola.'),
    item('ws-mixed', 'biale-znaki', 'Mieszanka białych', ' \t\n\u00A0\u200B ', 'Spacje, tab, nowa linia, NBSP i ZWSP.'),
    item('sec-xss-script', 'bezpieczne-ciagi', 'XSS script', '<script>alert(1)</script>', SECURITY_NOTICE, true),
    item('sec-xss-img', 'bezpieczne-ciagi', 'XSS img onerror', '<img src=x onerror=alert(1)>', SECURITY_NOTICE, true),
    item('sec-xss-svg', 'bezpieczne-ciagi', 'XSS svg onload', '<svg onload=alert(1)>', SECURITY_NOTICE, true),
    item('sec-sqli-or', 'bezpieczne-ciagi', 'SQLi OR', "' OR '1'='1", SECURITY_NOTICE, true),
    item('sec-sqli-comment', 'bezpieczne-ciagi', 'SQLi komentarz', "admin'--", SECURITY_NOTICE, true),
    item('sec-sqli-union', 'bezpieczne-ciagi', 'SQLi UNION', "' UNION SELECT NULL--", SECURITY_NOTICE, true),
    item('sec-path-unix', 'bezpieczne-ciagi', 'Path traversal Unix', '../../etc/passwd', SECURITY_NOTICE, true),
    item('sec-path-win', 'bezpieczne-ciagi', 'Path traversal Windows', '..\\..\\windows\\win.ini', SECURITY_NOTICE, true),
    item('sec-path-encoded', 'bezpieczne-ciagi', 'Path traversal encoded', '%2e%2e%2f%2e%2e%2fetc/passwd', SECURITY_NOTICE, true),
  ]
}

export function itemsInCategory(category: BoundaryCategory, items: readonly BoundaryItem[] = boundaryCatalogue()): BoundaryItem[] {
  return items.filter((entry) => entry.category === category)
}

export function findBoundaryItems(ids: readonly string[], items: readonly BoundaryItem[] = boundaryCatalogue()): BoundaryItem[] {
  const wanted = new Set(ids)
  return items.filter((entry) => wanted.has(entry.id))
}

export function exportBoundary(items: readonly BoundaryItem[], format: 'json' | 'csv' | 'txt'): string {
  switch (format) {
    case 'json':
      return JSON.stringify(
        items.map((entry) => ({
          id: entry.id,
          category: entry.category,
          label: entry.label,
          value: entry.value,
          note: entry.note,
        })),
        null,
        2,
      )
    case 'csv':
      return toCsv(
        ['id', 'category', 'label', 'value', 'note'],
        items.map((entry) => [entry.id, entry.category, entry.label, entry.value, entry.note]),
      )
    case 'txt':
      return items.map((entry) => `${entry.label}\t${visibleValue(entry.value)}`).join('\n')
    default: {
      const unreachable: never = format
      return unreachable
    }
  }
}

function isInvisible(code: number): boolean {
  return (
    (code >= 0 && code <= 8) ||
    code === 0x0b ||
    code === 0x0c ||
    (code >= 0x0e && code <= 0x1f) ||
    (code >= 0x7f && code <= 0x9f) ||
    code === 0xa0 ||
    (code >= 0x200b && code <= 0x200f) ||
    (code >= 0x202a && code <= 0x202e) ||
    (code >= 0x2066 && code <= 0x2069) ||
    code === 0xfeff
  )
}

export function visibleValue(value: string): string {
  if (value.length === 0) return '∅'
  let visible = ''
  for (const char of value) {
    if (char === '\r') {
      visible += '\\r'
      continue
    }
    if (char === '\n') {
      visible += '\\n'
      continue
    }
    if (char === '\t') {
      visible += '\\t'
      continue
    }
    const code = char.codePointAt(0)
    if (code !== undefined && isInvisible(code)) {
      visible += `\\u${code.toString(16).toUpperCase().padStart(4, '0')}`
      continue
    }
    visible += char
  }
  return visible
}

export function previewValue(value: string, limit = 80): string {
  const visible = visibleValue(value)
  if (visible.length <= limit) return visible
  return `${visible.slice(0, limit)}… (${value.length} znaków)`
}
