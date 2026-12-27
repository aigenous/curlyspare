import type { ToolCategory } from './registry/types'

const messages = {
  skip: 'Przejdź do treści',
  search: 'Szukaj',
  searchLabel: 'Szukaj narzędzia',
  searchPlaceholder: 'Szukaj narzędzi…',
  theme: 'Przełącz motyw',
  paletteLabel: 'Szybkie wyszukiwanie',
  palettePlaceholder: 'Szukaj narzędzi…',
  paletteEmpty: 'Nic nie znaleziono.',
  paletteClose: 'Zamknij',
  homeKicker: '100% w przeglądarce',
  homeTitle: 'Narzędzia dla programistów i testerów',
  homeLede:
    'Narzędzia dla programistów i testerów — 100% lokalnie w przeglądarce, zero wysyłania danych.',
  homeEmpty: 'Żadne narzędzie nie jest jeszcze opublikowane.',
  homeNoResults: 'Nie znaleziono pasujących narzędzi.',
  draftBadge: 'Wersja robocza',
  footerLocal: 'Wszystkie 78 narzędzi działają lokalnie w przeglądarce. Zero przetwarzania danych na serwerze, bez konta i bez ciasteczek śledzących.',
  footerTerms: 'Regulamin',
  footerPrivacy: 'Polityka prywatności',
  footerOperator: 'Operator',
  footerWorking: 'Nazwa robocza serwisu.',
  notFoundTitle: 'Nie ma takiej strony',
  notFoundBody: 'Ten adres nie prowadzi do narzędzia.',
  notFoundHome: 'Wróć na start',
  termsTitle: 'Regulamin',
  privacyTitle: 'Polityka prywatności',
  operatorTitle: 'Operator',
  termsDescription: 'Zasady korzystania z narzędzi testowych CurlySpare.',
  privacyDescription: 'Dane są przetwarzane w twojej przeglądarce. Nie wysyłamy ich na serwer.',
  operatorDescription: 'Dane identyfikacyjne operatora serwisu.',
} as const

export type MessageKey = keyof typeof messages

const categories: Record<ToolCategory, string> = {
  walidatory: 'Walidatory',
  generatory: 'Generatory',
  konwertery: 'Konwertery',
  kalkulatory: 'Kalkulatory',
  formatery: 'Formatery',
  kodowanie: 'Kodowanie i hashe',
}

export function t(key: MessageKey): string {
  return messages[key]
}

export function categoryLabel(category: ToolCategory): string {
  return categories[category]
}

export function categoryPath(category: ToolCategory): string {
  return `/kategoria/${category}`
}
