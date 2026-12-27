// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import CommandPalette from './CommandPalette.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(() => Promise.resolve()),
  }),
}))

function mount(onClose = vi.fn()) {
  const opener = document.createElement('button')
  opener.textContent = 'Szukaj'
  document.body.append(opener)
  opener.focus()
  const host = document.createElement('div')
  document.body.append(host)
  const Harness = defineComponent({
    setup() {
      return () => h(CommandPalette, { onClose })
    },
  })
  const app = createApp(Harness)
  app.mount(host)
  return { host, app, opener, onClose }
}

async function settled(host: HTMLElement) {
  await nextTick()
  await nextTick()
  const input = host.querySelector('input')
  const dialog = host.querySelector('[role="dialog"]')
  if (!(input instanceof HTMLInputElement) || !(dialog instanceof HTMLElement)) {
    throw new Error('Palette is missing.')
  }
  return { input, dialog }
}

describe('command palette', () => {
  it('uses the combobox pattern and traps focus inside the dialog', async () => {
    const { host, app, opener } = mount()
    const { input, dialog } = await settled(host)

    expect(document.activeElement).toBe(input)
    expect(input.getAttribute('role')).toBe('combobox')
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(input.getAttribute('aria-controls')).toBe('palette-listbox')

    const list = host.querySelector('#palette-listbox')
    const option = list?.querySelector('[role="option"]')
    expect(list?.getAttribute('role')).toBe('listbox')
    expect(option?.getAttribute('role')).toBe('option')
    expect(option?.getAttribute('aria-selected')).toBe('true')
    expect(input.getAttribute('aria-activedescendant')).toBe(option?.id)

    const before = input.getAttribute('aria-activedescendant')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    expect(input.getAttribute('aria-activedescendant')).toBe(before)

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    await nextTick()
    expect(input.getAttribute('aria-activedescendant')).not.toBe(before)

    const firstOption = dialog.querySelector('#palette-option-generator-pesel')
    const last = [...dialog.querySelectorAll('button')].at(-1)
    if (!(firstOption instanceof HTMLElement) || !last) throw new Error('Palette actions are missing.')
    input.focus()
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(firstOption)
    expect(document.activeElement?.getAttribute('role')).toBe('option')
    last.focus()
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    expect(document.activeElement).toBe(input)
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }))
    expect(document.activeElement).toBe(last)

    app.unmount()
    expect(document.activeElement).toBe(opener)
    host.remove()
    opener.remove()
  })

  it('closes on Escape from the dialog, not from the window', async () => {
    const onClose = vi.fn()
    const { host, app, opener } = mount(onClose)
    const { dialog } = await settled(host)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).not.toHaveBeenCalled()

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(onClose).toHaveBeenCalledOnce()

    app.unmount()
    host.remove()
    opener.remove()
  })
})
