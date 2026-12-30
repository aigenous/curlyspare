import { existsSync, mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const artifactDir = '/opt/cursor/artifacts'

const shots: { path: string; name: string; prepare?: (page: Page) => Promise<void> }[] = [
  { path: '/', name: 'landing' },
  { path: '/narzedzia', name: 'catalog' },
  { path: '/generator-pesel', name: 'pesel-gen' },
  { path: '/walidator-pesel', name: 'pesel-val-single' },
  {
    path: '/walidator-pesel',
    name: 'pesel-val-list',
    prepare: async (page) => {
      await page.locator('.mode-switch').getByText('Lista / plik', { exact: true }).click()
      await page.getByLabel('Lista PESEL').fill('44051401359\n44051401358')
    },
  },
  { path: '/generator-uuid', name: 'uuid-gen' },
  { path: '/walidator-uuid', name: 'uuid-val' },
  { path: '/generator-hasel', name: 'password-gen' },
  { path: '/kodowanie-base64', name: 'base64' },
  { path: '/licznik-znakow', name: 'counter' },
]

test('shared template covers representative tools', async ({ page }) => {
  await page.goto('/generator-pesel')
  await expect(page.locator('.tool-layout')).toBeVisible()
  await expect(page.locator('.panel')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Generuj numery' })).toBeVisible()

  await page.goto('/walidator-pesel')
  await expect(page.locator('.tool-layout')).toBeVisible()
  await expect(page.getByLabel('Numer PESEL')).toHaveValue('')
  await expect(page.getByText('Przykład błędu')).toHaveCount(0)
  await page.getByLabel('Numer PESEL').fill('44051401359')
  await expect(page.getByText('PESEL poprawny')).toBeVisible()
  await page.locator('.mode-switch').getByText('Lista / plik', { exact: true }).click()
  await expect(page.locator('.tool-layout')).toBeVisible()
  await expect(page.locator('.stack .ui-btn')).toHaveCount(0)
  await page.getByLabel('Lista PESEL').fill('44051401359\n44051401358')
  await expect(page.getByText('Poprawne: 1 · Niepoprawne: 1')).toBeVisible()

  await page.goto('/generator-uuid')
  await expect(page.locator('.tool-layout .panel')).toHaveCount(2)
  await page.getByRole('button', { name: 'Generuj' }).click()
  await expect(page.getByLabel('Identyfikatory')).not.toHaveValue('')

  await page.goto('/walidator-uuid')
  await expect(page.locator('.tool-layout .panel')).toHaveCount(2)
  await page.getByLabel('UUID').fill('not-a-uuid')
  await page.getByRole('button', { name: 'Sprawdź' }).click()
  await expect(page.getByRole('alert')).toHaveText('To nie jest UUID.')

  await page.goto('/generator-nip')
  await expect(page.locator('.tool-layout .panel')).toHaveCount(2)
  await page.goto('/walidator-nip')
  await expect(page.locator('.tool-layout .panel')).toHaveCount(2)

  await page.goto('/kodowanie-base64')
  await expect(page.locator('.tool-layout .panel')).toHaveCount(2)
})

for (const viewport of [
  { name: '1440', width: 1440, height: 900 },
  { name: '375', width: 375, height: 812 },
]) {
  test(`layout stays within ${viewport.name}px`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    for (const shot of shots) {
      await page.goto(shot.path)
      if (shot.prepare) await shot.prepare(page)
      expect(await overflows(page), `${shot.name} ${viewport.name}`).toBe(false)
      await saveShot(page, `${shot.name}-${viewport.name}`)
    }
  })
}

async function overflows(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
}

async function saveShot(page: Page, name: string) {
  if (!existsSync('/opt/cursor')) return
  mkdirSync(artifactDir, { recursive: true })
  await page.screenshot({ path: `${artifactDir}/${name}.png`, fullPage: true })
}
