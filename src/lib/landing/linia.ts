import type { ToolCategory, ToolDefinition } from '../../registry/types'

export const categoryExamples: Record<ToolCategory, string> = {
  walidatory: 'PESEL, NIP, REGON, IBAN, KRS, e-mail',
  generatory: 'PESEL, UUID, QR, EAN, dane testowe',
  konwertery: 'JSON ↔ YAML, CSV ↔ JSON, jednostki',
  kalkulatory: 'CRON, dni robocze, VAT, daty',
  formatery: 'SQL, JSON, XML, HTML',
  kodowanie: 'Base64, URL, SHA-256, JWT',
}

export const pillarExamples: Record<ToolCategory, readonly string[]> = {
  walidatory: ['walidator-pesel', 'walidator-iban', 'walidator-email'],
  generatory: ['generator-pesel', 'generator-qr', 'generator-danych-testowych'],
  konwertery: ['json-na-yaml', 'json-na-csv', 'unix-timestamp'],
  formatery: ['formatowanie-json', 'formatowanie-sql', 'formatowanie-html'],
  kodowanie: ['dekoder-jwt', 'kodowanie-base64', 'generator-sha256'],
  kalkulatory: ['wyrazenie-cron', 'kalkulator-vat', 'kalkulator-dni-roboczych'],
}

export const popularTools = [
  { slug: 'walidator-pesel', mark: 'PE', title: 'Walidator PESEL', description: 'Sprawdza datę, płeć i cyfrę kontrolną' },
  { slug: 'generator-uuid', mark: 'ID', title: 'Generator UUID', description: 'UUID v4 i v7, do 1000 naraz' },
  { slug: 'json-na-yaml', mark: 'JY', title: 'Konwerter JSON ↔ YAML', description: 'Dwukierunkowo, z walidacją składni' },
  { slug: 'dekoder-jwt', mark: 'JW', title: 'JWT dekoder', description: 'Nagłówek, payload i czas wygaśnięcia' },
  { slug: 'wyrazenie-cron', mark: 'CR', title: 'Kalkulator CRON', description: 'Opis po polsku i 10 najbliższych uruchomień' },
  { slug: 'formatowanie-sql', mark: 'SQ', title: 'Formater SQL', description: 'PostgreSQL, MySQL, T-SQL' },
] as const

export const landingPopularTools = [
  { slug: 'generator-qr', mark: 'QR', title: 'Generator kodów QR', description: 'URL, Wi-Fi, vCard, logo i eksport PNG/SVG' },
  { slug: 'generator-pesel', mark: 'PE', title: 'Generator PESEL', description: 'Pojedynczo i w paczkach danych testowych' },
  { slug: 'walidator-pesel', mark: 'WP', title: 'Walidator PESEL', description: 'Data, płeć i cyfra kontrolna' },
  { slug: 'generator-ean', mark: 'EA', title: 'Generator EAN i GTIN', description: 'EAN-8, EAN-13, GTIN-14 i podgląd kreskowy' },
  { slug: 'generator-danych-testowych', mark: 'OS', title: 'Generator danych testowych', description: 'Fikcyjna osoba z PESEL i adresem' },
  { slug: 'formatowanie-json', mark: 'JS', title: 'Formatowanie JSON', description: 'Formatuj, minimalizuj i sprawdzaj składnię' },
  { slug: 'dekoder-jwt', mark: 'JW', title: 'Dekoder JWT', description: 'Nagłówek, payload oraz daty exp i iat' },
  { slug: 'tester-regex', mark: 'RE', title: 'Tester wyrażeń regularnych', description: 'Flagi, grupy i dopasowania w przeglądarce' },
] as const

export const recentTools = [
  { slug: 'kalkulator-dni-roboczych', mark: 'DR', title: 'Kalkulator dni roboczych', description: 'Dodano 2 dni temu' },
  { slug: 'generator-regon', mark: 'RG', title: 'Generator REGON', description: 'Dodano 5 dni temu' },
  { slug: 'json-na-csv', mark: 'CJ', title: 'Konwerter CSV ↔ JSON', description: 'Dodano tydzień temu' },
  { slug: 'walidator-iban', mark: 'IB', title: 'Walidator IBAN', description: 'Dodano 2 tygodnie temu' },
] as const

export const developerWorkflow = [
  { slug: 'formatowanie-json', title: 'JSON', description: 'Formatowanie, Schema i JSONPath bez wysyłania dokumentu.' },
  { slug: 'dekoder-jwt', title: 'JWT', description: 'Odczyt nagłówka i payloadu. Sekret zostaje w przeglądarce.' },
  { slug: 'tester-regex', title: 'Regex', description: 'Sprawdź wyrażenie, flagi i grupy na własnym tekście.' },
  { slug: 'generator-qr', title: 'QR', description: 'Kody URL, Wi-Fi i vCard z eksportem PNG i SVG.' },
  { slug: 'generator-ean', title: 'Kody kreskowe', description: 'EAN i GTIN z cyfrą kontrolną oraz podglądem kreskowym.' },
  { slug: 'kalkulator-chmod', title: 'Konfiguracja', description: 'chmod, CIDR, cron i strefy czasowe przy pracy z infra.' },
] as const

export const testerWorkflow = [
  { slug: 'generator-pesel', title: 'Paczki danych testowych', description: 'Do 10 000 rekordów PESEL, NIP, REGON i osób testowych.' },
  { slug: 'generator-nip', title: 'Dane negatywne', description: 'Poprawne i celowo błędne numery do scenariuszy walidacji.' },
  { slug: 'walidator-pesel', title: 'Walidacja masowa', description: 'Wklej listę albo plik i zobacz, które wiersze odpadają.' },
  { slug: 'walidator-iban', title: 'PESEL, NIP, REGON, IBAN', description: 'Format i suma kontrolna polskich identyfikatorów i rachunków.' },
] as const

export function toolCountLabel(count: number): string {
  return `${count} walidatorów, generatorów, konwerterów i kalkulatorów. Za darmo, bez logowania, liczone lokalnie w przeglądarce.`
}

export function toolsWord(count: number): string {
  if (count === 1) return '1 narzędzie'
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} narzędzia`
  return `${count} narzędzi`
}

export function markFromTitle(title: string): string {
  return title.slice(0, 2).toUpperCase()
}

export function resolveListedTools(
  items: readonly { slug: string; mark: string; title: string; description: string }[],
  tools: readonly ToolDefinition[],
): { slug: string; mark: string; title: string; description: string; category: ToolCategory }[] {
  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]))
  return items.flatMap((item) => {
    const tool = bySlug.get(item.slug)
    if (!tool) return []
    return [{ ...item, title: tool.title, description: item.description, category: tool.category }]
  })
}
