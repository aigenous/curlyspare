// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomePage from './HomePage.vue'

vi.mock('../composables/usePageMeta', () => ({
  usePageMeta: () => undefined,
}))

describe('home landing', () => {
  it('renders the v2 product landing and catalog CTA', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: HomePage },
        { path: '/narzedzia', component: { template: '<div />' } },
        { path: '/generator-pesel', component: { template: '<div />' } },
        { path: '/walidator-pesel', component: { template: '<div />' } },
        { path: '/generator-qr', component: { template: '<div />' } },
      ],
    })
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(HomePage)
    app.use(router)
    await router.push('/')
    await router.isReady()
    app.mount(host)
    await nextTick()

    expect(host.querySelector('h1')?.textContent).toContain('78 narzędzi')
    expect(host.textContent).toContain('Jedno miejsce')
    expect(host.querySelector('a[href="/narzedzia"]')?.textContent).toContain('Przeglądaj narzędzia')
    expect(host.textContent).toContain('Popularne narzędzia')
    expect(host.textContent).toContain('Jak to działa?')
    expect(host.textContent).toContain('Częste pytania')
    expect(host.querySelector('.showcase')).not.toBeNull()

    app.unmount()
    host.remove()
  })
})
