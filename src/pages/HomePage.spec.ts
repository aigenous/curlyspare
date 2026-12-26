// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomePage from './HomePage.vue'

vi.mock('../composables/usePageMeta', () => ({
  usePageMeta: () => undefined,
}))

vi.mock('../registry/published', () => ({
  publishedSlugs: new Set<string>(),
  publicTools: () => [],
}))

describe('home with an empty allowlist', () => {
  it('still renders the product landing', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: HomePage },
        { path: '/narzedzia', component: { template: '<div />' } },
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

    expect(host.querySelector('h1')?.textContent).toContain('Narzędzia dla programistów i testerów')
    expect(host.textContent).toContain('100% lokalnie w przeglądarce, zero wysyłania danych')
    expect(host.querySelector('a[href="/narzedzia"]')?.textContent).toContain('Przeglądaj wszystkie narzędzia')
    expect(host.querySelectorAll('.category-card')).toHaveLength(6)
    expect(host.textContent).toContain('Dlaczego 100% lokalnie?')
    expect(host.textContent).toContain('Dla programisty')
    expect(host.textContent).toContain('Dla testera QA')
    expect(host.querySelector('.landing-preview')).not.toBeNull()

    app.unmount()
    host.remove()
  })
})
