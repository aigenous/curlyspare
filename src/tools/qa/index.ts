import type { ToolDefinition } from '../../registry/types'
import { SECURITY_NOTICE } from '../../lib/qa/boundary'

export const qaTools: ToolDefinition[] = [
  {
    slug: 'generator-wartosci-brzegowych',
    title: 'Generator wartości brzegowych i trudnych ciągów',
    description:
      'Katalog liczb granicznych, długości napisów, Unicode, RTL, emoji, białych znaków i ciągów QA z kopiowaniem oraz eksportem JSON/CSV/TXT.',
    category: 'generatory',
    keywords: ['boundary', 'edge case', 'wartości brzegowe', 'unicode', 'rtl', 'emoji', 'xss', 'sqli', 'qa'],
    disclaimer: SECURITY_NOTICE,
    component: () => import('./BoundaryTool.vue'),
  },
  {
    slug: 'generator-pairwise',
    title: 'Generator kombinacji Pairwise (All-Pairs)',
    description:
      'Buduje minimalną macierz testów all-pairs z parametrów i wartości, pokazuje redukcję względem pełnego iloczynu i eksportuje CSV, Markdown oraz JSON.',
    category: 'generatory',
    keywords: ['pairwise', 'all-pairs', 'kombinacje', 'macierz testów', 'qa', 'iloczyn'],
    component: () => import('./PairwiseTool.vue'),
  },
  {
    slug: 'analizator-har',
    title: 'Lokalny analizator i oczyszczacz plików HAR',
    description:
      'Wczytuje plik HAR w przeglądarce, pokazuje KPI, błędy i tabelę żądań oraz usuwa nagłówki Authorization, Cookie i tokeny Bearer.',
    category: 'walidatory',
    keywords: ['har', 'http archive', 'analizator har', 'sanitizer', 'cookie', 'authorization', 'sieć'],
    component: () => import('./HarTool.vue'),
  },
  {
    slug: 'generator-zgloszen-bledow',
    title: 'Generator zgłoszeń błędów i przypadków testowych',
    description:
      'Układa zgłoszenie QA po polsku i eksportuje Markdown, markup Jira oraz scenariusz Gherkin Given / When / Then.',
    category: 'formatery',
    keywords: ['bug report', 'zgłoszenie błędu', 'test case', 'gherkin', 'jira', 'markdown', 'qa'],
    component: () => import('./BugReportTool.vue'),
  },
  {
    slug: 'tester-selektorow',
    title: 'Tester selektorów CSS i XPath',
    description:
      'Sprawdza selektory CSS i wyrażenia XPath na wklejonym HTML przez DOMParser, bez uruchamiania skryptów i bez wstrzykiwania kodu do strony.',
    category: 'walidatory',
    keywords: ['css', 'xpath', 'selektor', 'queryselector', 'domparser', 'tester selektorów'],
    component: () => import('./SelectorTool.vue'),
  },
  {
    slug: 'kalkulator-kontrastu-wcag',
    title: 'Kalkulator kontrastu WCAG 2.2 i pomocnik a11y',
    description:
      'Liczy kontrast WCAG 2.2, pokazuje oceny AA/AAA dla tekstu i komponentów UI oraz podpowiada najbliższe odcienie spełniające próg.',
    category: 'kalkulatory',
    keywords: ['wcag', 'kontrast', 'a11y', 'dostępność', 'aa', 'aaa', 'kolor'],
    component: () => import('./WcagTool.vue'),
  },
]
