import { existsSync, mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const categories = [
  'Walidatory',
  'Generatory',
  'Konwertery',
  'Kalkulatory',
  'Formatery',
  'Kodowanie i hashe',
] as const

const artifactDir = '/opt/cursor/artifacts'

test('landing shows Linia categories, popular tools and a real tool count', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Narzędzia dla programistów')
  await expect(page.getByText(/65 walidatorów/)).toBeVisible()
  for (const label of categories) {
    await expect(page.getByRole('heading', { name: label })).toBeVisible()
  }
  await expect(page.getByRole('heading', { name: 'Popularne' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ostatnio dodane' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Walidator PESEL/ }).first()).toBeVisible()
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'landing-1280')

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'landing-390')
})

test('tool page uses the Linia frame', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/generator-pesel')
  await expect(page.getByRole('navigation', { name: 'Okruszki' })).toBeVisible()
  await expect(page.locator('section.tool')).toBeVisible()
  await expect(page.getByRole('note', { name: 'Zastrzeżenie' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Powiązane narzędzia' })).toBeVisible()
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'tool-pesel-1280')

  await page.goto('/walidator-pesel')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Walidator PESEL')
  await expect(page.getByLabel('Numer PESEL')).toHaveValue('44051401359')
  await expect(page.getByText('PESEL poprawny')).toBeVisible()
  await expect(page.getByText('Przykład błędu')).toBeVisible()
  await saveShot(page, 'tool-walidator-pesel-1280')

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'tool-pesel-390')
})

test('a retired catalogue anchor redirects on the home page', async ({ page }) => {
  await page.goto('/#polskie-identyfikatory')
  await expect(page).toHaveURL(/#kategorie$/)
})

async function overflows(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
}

async function saveShot(page: Page, name: string) {
  if (!existsSync('/opt/cursor')) return
  mkdirSync(artifactDir, { recursive: true })
  await page.screenshot({ path: `${artifactDir}/${name}.png`, fullPage: true })
}
