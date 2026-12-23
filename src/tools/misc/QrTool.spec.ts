// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import QrTool from './QrTool.vue'

function mount() {
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(QrTool)
  app.mount(host)
  const button = [...host.querySelectorAll('button')].find((item) => item.textContent?.includes('Generuj kod QR'))
  if (!button) throw new Error('Generate button is missing.')
  return { host, app, button }
}

describe('QR generator', () => {
  it('inserts sample text that is not an address', async () => {
    const { host, app } = mount()
    await nextTick()
    const textarea = host.querySelector('textarea')
    expect(textarea).toBeInstanceOf(HTMLTextAreaElement)
    if (!(textarea instanceof HTMLTextAreaElement)) return
    expect(textarea.value).toBe('Przykładowy tekst do kodu QR')
    expect(textarea.value).not.toMatch(/https?:\/\//i)
    expect(textarea.value.toLowerCase()).not.toContain('.example')
    expect(textarea.value).not.toMatch(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/i)
    app.unmount()
    host.remove()
  })

  it('shows the Polish message when the text is empty', async () => {
    const { host, app, button } = mount()
    const textarea = host.querySelector('textarea')
    if (!(textarea instanceof HTMLTextAreaElement)) throw new Error('missing textarea')
    textarea.value = ''
    textarea.dispatchEvent(new Event('input'))
    await nextTick()
    button.click()
    await nextTick()
    expect(host.querySelector('.message-error')?.textContent).toContain('Wpisz tekst albo adres.')
    app.unmount()
    host.remove()
  })

  it('shows the image when generation succeeds', async () => {
    const { host, app, button } = mount()
    button.click()
    await viWaitForImage(host)
    expect(host.querySelector('img')?.getAttribute('src')).toMatch(/^data:image\//)
    expect(host.querySelector('.message-error')).toBeNull()
    app.unmount()
    host.remove()
  })
})

async function viWaitForImage(host: HTMLElement) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (host.querySelector('img')?.getAttribute('src')) return
    await new Promise((resolve) => setTimeout(resolve, 20))
    await nextTick()
  }
}
