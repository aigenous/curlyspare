// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import LandingPreview from './LandingPreview.vue'

describe('landing preview', () => {
  it('validates the sample PESEL and jumps to the matching tool', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: LandingPreview },
        { path: '/generator-pesel', component: { template: '<div />' } },
        { path: '/generator-qr', component: { template: '<div />' } },
        { path: '/generator-uuid', component: { template: '<div />' } },
      ],
    })
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(LandingPreview)
    app.use(router)
    await router.push('/')
    await router.isReady()
    app.mount(host)
    await nextTick()

    expect(host.textContent).toContain('Poprawny format i suma kontrolna')
    expect(host.querySelector('a[href="/generator-pesel"]')).not.toBeNull()

    const qrTab = [...host.querySelectorAll('button')].find((button) => button.textContent?.trim() === 'QR')
    qrTab?.click()
    await nextTick()
    expect(host.querySelector('img[alt="Wygenerowany kod QR"]')).not.toBeNull()
    expect(host.querySelector('a[href="/generator-qr"]')).not.toBeNull()

    app.unmount()
    host.remove()
  })
})
