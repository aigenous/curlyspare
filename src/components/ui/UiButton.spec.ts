// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import UiButton from './UiButton.vue'

function mount(props: Record<string, unknown> = {}, slot = 'Zapisz') {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp({
    render: () => h(UiButton, props, { default: () => slot }),
  })
  app.mount(host)
  const button = host.querySelector('button')
  if (!button) throw new Error('UiButton did not render a button.')
  return { host, app, button }
}

describe('UiButton', () => {
  it('renders a medium secondary button by default', () => {
    const { host, app, button } = mount()
    expect(button.classList.contains('ui-btn')).toBe(true)
    expect(button.classList.contains('ui-btn--secondary')).toBe(true)
    expect(button.classList.contains('ui-btn--md')).toBe(true)
    expect(button.textContent?.trim()).toBe('Zapisz')
    app.unmount()
    host.remove()
  })

  it('marks loading buttons busy and keeps the label in the layout', async () => {
    const { host, app, button } = mount({ loading: true, variant: 'primary' })
    await nextTick()
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.disabled).toBe(true)
    expect(button.querySelector('.ui-btn__spinner')).not.toBeNull()
    expect(button.querySelector('.ui-btn__label')?.textContent).toBe('Zapisz')
    app.unmount()
    host.remove()
  })

  it('honours disabled without looking clickable', () => {
    const { host, app, button } = mount({ disabled: true, variant: 'danger', size: 'lg', block: true })
    expect(button.disabled).toBe(true)
    expect(button.classList.contains('ui-btn--danger')).toBe(true)
    expect(button.classList.contains('ui-btn--lg')).toBe(true)
    expect(button.classList.contains('ui-btn--block')).toBe(true)
    app.unmount()
    host.remove()
  })
})
