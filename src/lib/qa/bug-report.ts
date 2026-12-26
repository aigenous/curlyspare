export const BUG_PRIORITIES = ['najniższy', 'niski', 'średni', 'wysoki', 'krytyczny'] as const
export type BugPriority = (typeof BUG_PRIORITIES)[number]

export interface BugReportInput {
  title: string
  environment: string
  priority: BugPriority
  preconditions: string
  steps: string
  expected: string
  actual: string
}

export interface BugReportOutput {
  markdown: string
  jira: string
  gherkin: string
}

function lines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*])\s*/, '').trim())
    .filter((line) => line.length > 0)
}

function numbered(items: readonly string[]): string {
  if (items.length === 0) return '1. (brak kroków)'
  return items.map((item, index) => `${index + 1}. ${item}`).join('\n')
}

function jiraNumbered(items: readonly string[]): string {
  if (items.length === 0) return '# (brak kroków)'
  return items.map((item) => `# ${item}`).join('\n')
}

function gherkinSteps(items: readonly string[]): string {
  if (items.length === 0) return '    When the tester follows the missing reproduction steps'
  return items
    .map((item, index) => {
      const keyword = index === 0 ? 'When' : 'And'
      return `    ${keyword} ${item}`
    })
    .join('\n')
}

function givenClause(preconditions: string): string {
  const items = lines(preconditions)
  if (items.length === 0) return '    Given the application is ready'
  return items
    .map((item, index) => `    ${index === 0 ? 'Given' : 'And'} ${item}`)
    .join('\n')
}

export function formatBugReport(input: BugReportInput): BugReportOutput {
  const title = input.title.trim() || 'Bez tytułu'
  const environment = input.environment.trim() || 'nie podano'
  const preconditions = input.preconditions.trim() || 'Brak dodatkowych warunków.'
  const expected = input.expected.trim() || 'Brak opisu wyniku oczekiwanego.'
  const actual = input.actual.trim() || 'Brak opisu wyniku aktualnego.'
  const steps = lines(input.steps)

  const markdown = [
    `# ${title}`,
    '',
    `- **Środowisko:** ${environment}`,
    `- **Priorytet:** ${input.priority}`,
    '',
    '## Warunki wstępne',
    '',
    preconditions,
    '',
    '## Kroki reprodukcji',
    '',
    numbered(steps),
    '',
    '## Wynik oczekiwany',
    '',
    expected,
    '',
    '## Wynik aktualny',
    '',
    actual,
    '',
  ].join('\n')

  const jira = [
    `h1. ${title}`,
    '',
    `*Środowisko:* ${environment}`,
    `*Priorytet:* ${input.priority}`,
    '',
    'h2. Warunki wstępne',
    preconditions,
    '',
    'h2. Kroki reprodukcji',
    jiraNumbered(steps),
    '',
    'h2. Wynik oczekiwany',
    expected,
    '',
    'h2. Wynik aktualny',
    actual,
    '',
  ].join('\n')

  const gherkin = [
    `Feature: ${title}`,
    `  Scenario: ${title}`,
    givenClause(input.preconditions),
    gherkinSteps(steps),
    `    Then ${expected}`,
    `    # Actual: ${actual.replaceAll('\n', ' ')}`,
    `    # Environment: ${environment}`,
    `    # Priority: ${input.priority}`,
    '',
  ].join('\n')

  return { markdown, jira, gherkin }
}
