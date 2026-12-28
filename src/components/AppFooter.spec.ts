// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createApp, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import AppFooter from './AppFooter.vue'

async function mountFooter(): Promise<HTMLElement> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
  })
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(AppFooter)
  app.use(router)
  await router.push('/')
  await router.isReady()
  app.mount(host)
  await nextTick()
  return host
}

describe('footer legal links', () => {
  it('keeps operator details and legal routes reachable', async () => {
    const host = await mountFooter()
    const hrefs = [...host.querySelectorAll('a')].map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(expect.arrayContaining([
      '/',
      '/narzedzia',
      '/regulamin',
      '/polityka-prywatnosci',
      '/licencje',
      '/operator',
      'https://github.com/aigenous/CurlySpare/issues',
    ]))
    expect(host.textContent).toContain('NIP')
    expect(host.textContent).toContain('Zgłoś pomysł')
    host.remove()
  })
})
