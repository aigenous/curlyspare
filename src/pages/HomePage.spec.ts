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
  it('still renders the Linia landing', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: HomePage }],
    })
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(HomePage)
    app.use(router)
    await router.push('/')
    await router.isReady()
    app.mount(host)
    await nextTick()

    expect(host.querySelector('h1')?.textContent).toContain('Narzędzia dla programistów')
    expect(host.textContent).toContain('0 walidatorów')
    expect(host.querySelectorAll('.category-card')).toHaveLength(6)

    app.unmount()
    host.remove()
  })
})
