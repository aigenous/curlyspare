import { expect, test } from '@playwright/test'

test('project config wizard switches presets and shows generated files', async ({ page }) => {
  await page.goto('/kreator-plikow-startowych')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kreator plików startowych projektu')
  await expect(page.getByRole('button', { name: 'package.json' })).toBeVisible()
  await expect(page.locator('.dev-code')).toContainText('"name": "moj-projekt"')
  await page.getByRole('button', { name: 'Python' }).click()
  await expect(page.getByRole('button', { name: 'pyproject.toml' })).toBeVisible()
  await page.getByRole('button', { name: 'pyproject.toml' }).click()
  await expect(page.locator('.dev-code')).toContainText('requires-python')
  await expect(page.getByRole('button', { name: 'Pobierz paczkę ZIP' })).toBeEnabled()
})

test('env tool strips secrets into .env.example', async ({ page }) => {
  await page.goto('/generator-env')
  await page.getByLabel('Plik .env').fill('API_KEY=sekret\nTOKEN=abc\n')
  await expect(page.getByLabel('.env.example')).toHaveValue('API_KEY=\nTOKEN=\n')
})

test('SQL converter writes CREATE TABLE from JSON', async ({ page }) => {
  await page.goto('/json-csv-na-sql')
  await expect(page.getByRole('textbox', { name: 'SQL' })).toHaveValue(/CREATE TABLE "rekordy"/)
  await expect(page.getByRole('textbox', { name: 'SQL' })).toHaveValue(/INSERT INTO "rekordy"/)
})

test('SemVer calculator bumps a patch version', async ({ page }) => {
  await page.goto('/kalkulator-semver')
  await page.getByRole('button', { name: 'patch' }).click()
  await expect(page.getByLabel('Wersja')).toHaveValue('1.2.4')
  await expect(page.getByText('Wersja spełnia zakres.')).toBeVisible()
})
