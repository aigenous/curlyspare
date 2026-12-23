// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import DirectoryPage from './DirectoryPage.vue'

vi.mock('../composables/usePageMeta', () => ({
  usePageMeta: () => undefined,
}))

describe('tool directory', () => {
  it('lists popular, recent and every published tool', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/narzedzia', component: DirectoryPage },
        { path: '/ulubione', component: { template: '<div />' } },
        { path: '/:slug', component: { template: '<div />' } },
      ],
    })
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(DirectoryPage)
    app.use(router)
    await router.push('/narzedzia')
    await router.isReady()
    app.mount(host)
    await nextTick()

    expect(host.querySelector('h1')?.textContent).toBe('Wszystkie narzędzia')
    expect(host.textContent).toContain('Popularne')
    expect(host.textContent).toContain('Ostatnio dodane')
    expect(host.textContent).toContain('Ulubione')
    expect(host.querySelector('a.tool-row[href="/walidator-pesel"]')).not.toBeNull()
    expect(host.querySelector('a.tool-row[href="/generator-qr"]')).not.toBeNull()
    expect(host.querySelector('#directory-query')).not.toBeNull()

    app.unmount()
    host.remove()
  })
})
