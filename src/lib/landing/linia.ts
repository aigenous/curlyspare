export const categoryExamples: Record<string, string> = {
  walidatory: 'PESEL, NIP, REGON, IBAN, KRS, e-mail',
  generatory: 'PESEL, UUID, REGON, hasła, dane testowe',
  konwertery: 'JSON ↔ YAML, CSV ↔ JSON, jednostki',
  kalkulatory: 'CRON, dni robocze, VAT, daty',
  formatery: 'SQL, JSON, XML, HTML',
  kodowanie: 'Base64, URL, SHA-256, JWT',
}

export const popularTools = [
  { slug: 'walidator-pesel', mark: 'PE', title: 'Walidator PESEL', description: 'Sprawdza datę, płeć i cyfrę kontrolną' },
  { slug: 'generator-uuid', mark: 'ID', title: 'Generator UUID', description: 'UUID v4 i v7, do 1000 naraz' },
  { slug: 'json-na-yaml', mark: 'JY', title: 'Konwerter JSON ↔ YAML', description: 'Dwukierunkowo, z walidacją składni' },
  { slug: 'dekoder-jwt', mark: 'JW', title: 'JWT dekoder', description: 'Nagłówek, payload i czas wygaśnięcia' },
  { slug: 'wyrazenie-cron', mark: 'CR', title: 'Kalkulator CRON', description: 'Opis po polsku i 10 najbliższych uruchomień' },
  { slug: 'formatowanie-sql', mark: 'SQ', title: 'Formater SQL', description: 'PostgreSQL, MySQL, T-SQL' },
] as const

export const recentTools = [
  { slug: 'kalkulator-dni-roboczych', mark: 'DR', title: 'Kalkulator dni roboczych', description: 'Dodano 2 dni temu' },
  { slug: 'generator-regon', mark: 'RG', title: 'Generator REGON', description: 'Dodano 5 dni temu' },
  { slug: 'json-na-csv', mark: 'CJ', title: 'Konwerter CSV ↔ JSON', description: 'Dodano tydzień temu' },
  { slug: 'walidator-iban', mark: 'IB', title: 'Walidator IBAN', description: 'Dodano 2 tygodnie temu' },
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
