import { describe, expect, it } from 'vitest'
import { formatBugReport } from './bug-report'

const input = {
  title: 'Zapis profilu nie działa',
  environment: 'Safari 18',
  priority: 'wysoki' as const,
  preconditions: 'Użytkownik jest zalogowany',
  steps: 'Otwórz profil\nKliknij Zapisz',
  expected: 'Profil zostaje zapisany',
  actual: 'Przycisk nic nie robi',
}

describe('bug report formatter', () => {
  it('writes Polish Markdown with steps and both outcomes', () => {
    const { markdown } = formatBugReport(input)
    expect(markdown).toContain('# Zapis profilu nie działa')
    expect(markdown).toContain('**Środowisko:** Safari 18')
    expect(markdown).toContain('**Priorytet:** wysoki')
    expect(markdown).toContain('1. Otwórz profil')
    expect(markdown).toContain('2. Kliknij Zapisz')
    expect(markdown).toContain('## Wynik oczekiwany')
    expect(markdown).toContain('Przycisk nic nie robi')
  })

  it('writes Jira markup with numbered steps', () => {
    const { jira } = formatBugReport(input)
    expect(jira).toContain('h1. Zapis profilu nie działa')
    expect(jira).toContain('*Środowisko:* Safari 18')
    expect(jira).toContain('# Otwórz profil')
    expect(jira).toContain('h2. Wynik aktualny')
  })

  it('writes Gherkin Given / When / Then', () => {
    const { gherkin } = formatBugReport(input)
    expect(gherkin).toContain('Feature: Zapis profilu nie działa')
    expect(gherkin).toContain('Given Użytkownik jest zalogowany')
    expect(gherkin).toContain('When Otwórz profil')
    expect(gherkin).toContain('And Kliknij Zapisz')
    expect(gherkin).toContain('Then Profil zostaje zapisany')
    expect(gherkin).toContain('Actual: Przycisk nic nie robi')
  })

  it('fills placeholders when fields are empty', () => {
    const empty = formatBugReport({
      title: '  ',
      environment: '',
      priority: 'niski',
      preconditions: '',
      steps: '',
      expected: '',
      actual: '',
    })
    expect(empty.markdown).toContain('# Bez tytułu')
    expect(empty.gherkin).toContain('Given the application is ready')
    expect(empty.gherkin).toContain('When the tester follows the missing reproduction steps')
  })
})
