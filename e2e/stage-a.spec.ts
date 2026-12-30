import { expect, test } from '@playwright/test'

for (const viewport of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`QR generator shows payload tabs and a live preview at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/generator-qr')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generator kodów QR')
    const wifi = page.getByRole('group', { name: 'Rodzaj danych QR' }).getByText('Wi-Fi', { exact: true })
    await expect(wifi).toBeVisible()
    await expect(page.getByRole('img', { name: 'Wygenerowany kod QR' })).toBeVisible()
    await wifi.click()
    await expect(page.getByLabel('SSID')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Pobierz SVG' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Kopiuj obraz' })).toBeVisible()
  })

  test(`PESEL bulk generator and validator stay usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/generator-pesel')
    await page.getByRole('button', { name: '10', exact: true }).click()
    await page.getByRole('button', { name: 'Generuj numery' }).click()
    await expect(page.locator('.data-table tbody tr')).toHaveCount(10)
    await expect(page.getByRole('button', { name: 'Pobierz NDJSON' })).toBeVisible()

    await page.goto('/walidator-pesel')
    await page.locator('.mode-switch').getByText('Lista / plik', { exact: true }).click()
    await page.getByLabel('Lista PESEL').fill('44051401359\n44051401358')
    await expect(page.getByText('Poprawne: 1 · Niepoprawne: 1')).toBeVisible()
  })
}
