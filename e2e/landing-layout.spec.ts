import { existsSync, mkdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'

const artifactDir = '/opt/cursor/artifacts'

test('landing shows the product pitch, pillars and a live preview', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('86 narzędzi. Jedno miejsce.')
  await expect(page.getByText('Bez logowania, zawsze za darmo')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Przeglądaj narzędzia' })).toHaveAttribute('href', '/narzedzia')
  await expect(page.getByRole('heading', { name: 'Popularne narzędzia' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Jak to działa?' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Częste pytania' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Generator kodu QR/ }).first()).toBeVisible()
  await expect(page.locator('footer').getByRole('link', { name: 'Regulamin' })).toBeVisible()
  await expect(page.locator('footer').getByRole('link', { name: 'Zgłoś pomysł' })).toBeVisible()
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'landing-1280')

  await page.setViewportSize({ width: 390, height: 844 })
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'landing-390')

  await page.getByRole('link', { name: 'Przeglądaj narzędzia' }).click()
  await expect(page).toHaveURL(/\/narzedzia$/)
})

test('directory lists curated rows, search and every tool', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/narzedzia')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Katalog narzędzi')
  await expect(page.locator('label').filter({ hasText: 'Ulubione' }).first()).toBeVisible()
  await expect(page.getByLabel('Szukaj w katalogu')).toBeVisible()
  await expect(page.locator('a.tool-row[href="/generator-pesel"]').first()).toBeVisible()
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'directory-1280')

  await page.getByLabel('Szukaj w katalogu').fill('qr')
  await expect(page.locator('a.tool-row[href="/generator-qr"]').first()).toBeVisible()

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/narzedzia')
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'directory-390')
})

test('tool page uses the Linia frame', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/generator-pesel')
  await expect(page.getByRole('banner').getByRole('link', { name: 'Katalog narzędzi' })).toBeVisible()
  await expect(page.locator('section.tool')).toBeVisible()
  await expect(page.getByRole('note', { name: 'Zastrzeżenie' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Powiązane narzędzia' })).toBeVisible()
  expect(await overflows(page)).toBe(false)
  await saveShot(page, 'tool-pesel-1280')

  await page.goto('/walidator-pesel')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Walidator PESEL')
  await expect(page.getByLabel('Numer PESEL')).toHaveValue('')
  await expect(page.getByText('Wpisz numer PESEL, żeby zobaczyć wynik.')).toBeVisible()
  await expect(page.getByText('Przykład błędu')).toHaveCount(0)
  await page.getByLabel('Numer PESEL').fill('44051401359')
  await expect(page.getByText('PESEL poprawny')).toBeVisible()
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
