// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import Toast from './Toast.vue'
import { useToast } from '../composables/useToast'

describe('Toast', () => {
  it('shows an ok toast and dismisses it from the close button', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(Toast)
    app.mount(host)
    const toast = useToast()
    toast.show('Zapisano lokalnie', 'ok')
    await nextTick()
    const banner = host.querySelector('.toast')
    expect(banner).not.toBeNull()
    expect(banner?.classList.contains('toast--ok')).toBe(true)
    expect(banner?.textContent).toContain('Zapisano lokalnie')
    const dismiss = host.querySelector('button[aria-label="Zamknij"]')
    expect(dismiss).toBeInstanceOf(HTMLButtonElement)
    ;(dismiss as HTMLButtonElement).click()
    await nextTick()
    expect(host.querySelector('.toast')).toBeNull()
    app.unmount()
    host.remove()
  })
})
