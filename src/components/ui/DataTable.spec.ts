// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import DataTable from './DataTable.vue'

const columns = [
  { key: 'id', label: 'ID', kind: 'id' as const },
  { key: 'count', label: 'Liczba', kind: 'numeric' as const },
]

function mount(rows: Record<string, unknown>[], extra: Record<string, unknown> = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(DataTable, {
    columns,
    rows,
    caption: 'Wyniki testowe',
    ...extra,
  })
  app.mount(host)
  return { host, app }
}

describe('DataTable', () => {
  it('shows the Polish empty state when there are no rows', () => {
    const { host, app } = mount([])
    expect(host.textContent).toContain('Brak wyników do wyświetlenia')
    expect(host.querySelector('[role="region"]')?.getAttribute('aria-label')).toBe('Wyniki testowe')
    app.unmount()
    host.remove()
  })

  it('paginates bulk lists and keeps the export note on the full set', async () => {
    const rows = Array.from({ length: 60 }, (_, index) => ({ id: `r-${index + 1}`, count: index + 1 }))
    const { host, app } = mount(rows, { paginate: true, pageSize: 50 })
    expect(host.textContent).toContain('Wyświetlono 1–50 z 60 rekordów · Eksport obejmuje pełny zestaw (60)')
    expect(host.querySelectorAll('tbody tr')).toHaveLength(50)
    const next = [...host.querySelectorAll('button')].find((button) => button.textContent?.includes('Następna'))
    expect(next).toBeTruthy()
    next?.click()
    await nextTick()
    expect(host.textContent).toContain('Wyświetlono 51–60 z 60 rekordów · Eksport obejmuje pełny zestaw (60)')
    expect(host.querySelectorAll('tbody tr')).toHaveLength(10)
    app.unmount()
    host.remove()
  })
})
