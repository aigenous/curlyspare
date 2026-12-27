// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import CopyButton from './CopyButton.vue'
import Toast from './Toast.vue'
import { useToast } from '../composables/useToast'

function mount(text: string) {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(CopyButton, { text })
  const toastHost = document.createElement('div')
  document.body.append(toastHost)
  const toastApp = createApp(Toast)
  app.mount(host)
  toastApp.mount(toastHost)
  const button = host.querySelector('button')
  if (!button) throw new Error('Copy button is missing.')
  return { host, toastHost, app, toastApp, button }
}

function cleanup(
  host: HTMLElement,
  toastHost: HTMLElement,
  app: ReturnType<typeof createApp>,
  toastApp: ReturnType<typeof createApp>,
) {
  app.unmount()
  toastApp.unmount()
  host.remove()
  toastHost.remove()
  useToast().hide()
}

function setClipboard(writeText: (value: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

describe('CopyButton', () => {
  it('does not copy an empty result and stays on „Kopiuj”', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    setClipboard(writeText)
    const mounted = mount('')
    expect(mounted.button.disabled).toBe(true)
    expect(mounted.button.textContent?.trim()).toBe('Kopiuj')
    mounted.button.click()
    await nextTick()
    expect(mounted.button.textContent?.trim()).toBe('Kopiuj')
    expect(mounted.button.textContent).not.toContain('Skopiowano')
    expect(writeText).not.toHaveBeenCalled()
    cleanup(mounted.host, mounted.toastHost, mounted.app, mounted.toastApp)
  })

  it('shows success only after writeText resolves', async () => {
    const writeText = vi.fn((value: string) => {
      expect(value).toBe('abc')
      return Promise.resolve()
    })
    setClipboard(writeText)
    const mounted = mount('abc')
    mounted.button.click()
    await vi.waitFor(() => {
      expect(mounted.button.textContent?.trim()).toBe('Skopiowano')
    })
    expect(writeText).toHaveBeenCalledOnce()
    expect(mounted.button.querySelector('.linia-icon')).not.toBeNull()
    await vi.waitFor(() => {
      expect(mounted.toastHost.querySelector('.toast')?.textContent).toContain('Skopiowano do schowka')
    })
    cleanup(mounted.host, mounted.toastHost, mounted.app, mounted.toastApp)
    await nextTick()
  })

  it('shows the Polish error when writeText rejects, and does not write „Skopiowano”', async () => {
    const writeText = vi.fn(() => Promise.reject(new Error('odmowa')))
    const execCommand = vi.fn(() => true)
    document.execCommand = execCommand
    setClipboard(writeText)
    const mounted = mount('abc')
    mounted.button.click()
    await vi.waitFor(() => {
      expect(mounted.button.textContent?.trim()).toBe('Nie udało się skopiować')
    })
    expect(mounted.button.textContent).not.toContain('Skopiowano')
    expect(execCommand).not.toHaveBeenCalled()
    cleanup(mounted.host, mounted.toastHost, mounted.app, mounted.toastApp)
  })
})
