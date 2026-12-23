// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, h } from 'vue'
import ToolBanner from './ToolBanner.vue'

describe('ToolBanner', () => {
  it('renders a warning banner with a title and body', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const WarnHost = {
      render: () => h(ToolBanner, { tone: 'warn', title: 'Uwaga' }, { default: () => 'Sprawdź dane wejściowe.' }),
    }
    const app = createApp(WarnHost)
    app.mount(host)
    const banner = host.querySelector('.tool-banner')
    expect(banner?.classList.contains('tool-banner--warn')).toBe(true)
    expect(banner?.getAttribute('role')).toBe('status')
    expect(host.textContent).toContain('Uwaga')
    expect(host.textContent).toContain('Sprawdź dane wejściowe.')
    app.unmount()
    host.remove()
  })

  it('uses alert for the error tone', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const ErrorHost = {
      render: () => h(ToolBanner, { tone: 'error' }, { default: () => 'Nie udało się wczytać pliku.' }),
    }
    const app = createApp(ErrorHost)
    app.mount(host)
    expect(host.querySelector('.tool-banner')?.getAttribute('role')).toBe('alert')
    app.unmount()
    host.remove()
  })
})
