// @vitest-environment jsdom
import { createHead } from '@unhead/vue/client'
import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { generatorDisclaimer } from '../brand'
import ToolPage from './ToolPage.vue'

describe('tool page frame', () => {
  it('renders the Linia PESEL generator chrome', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/generator-pesel', component: ToolPage, meta: { slug: 'generator-pesel' } },
        { path: '/generator-nip', component: ToolPage, meta: { slug: 'generator-nip' } },
      ],
    })
    const app = createApp(ToolPage)
    app.use(router)
    app.use(createHead())
    await router.push('/generator-pesel')
    await router.isReady()
    app.mount(host)
    await nextTick()
    await vi.waitFor(() => {
      expect(host.textContent).toContain('Powiązane narzędzia')
    })

    try {
      expect(host.querySelector('h1')?.textContent?.trim()).toBe('Generator PESEL')
      expect(host.querySelector('.tool-head .lead')?.textContent?.trim()).toContain('Tworzy fikcyjne numery PESEL')
      expect(host.querySelector('section.tool')).not.toBeNull()
      expect(host.querySelector('.disclaimer')?.textContent?.trim()).toBe(generatorDisclaimer)
      expect(host.textContent).toContain('Powiązane narzędzia')
      expect(host.querySelector('a[href="/generator-ean"]')?.textContent).toContain('Generator EAN i GTIN')
    } finally {
      app.unmount()
      host.remove()
    }
  })
})
