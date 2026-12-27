import { expect, test } from '@playwright/test'

test.describe('Stage D QA tools', () => {
  test('boundary generator copies a length fixture and lists security strings', async ({ page }) => {
    await page.goto('/generator-wartosci-brzegowych')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generator wartości brzegowych i trudnych ciągów')
    await page.getByLabel('Kategoria').selectOption('dlugosci')
    await expect(page.getByText('Napis o długości 255', { exact: true })).toBeVisible()
    await page.getByLabel('Kategoria').selectOption('bezpieczne-ciagi')
    await expect(page.getByText('tylko autoryzowane QA').first()).toBeVisible()
  })

  test('pairwise preset shows a reduced matrix', async ({ page }) => {
    await page.goto('/generator-pairwise')
    await expect(page.getByText('zamiast 144 kombinacji')).toBeVisible()
    await expect(page.getByRole('columnheader', { name: 'przeglądarka' })).toBeVisible()
  })

  test('HAR analyzer reads a local file and offers sanitizing', async ({ page }) => {
    await page.goto('/analizator-har')
    const har = {
      log: {
        entries: [
          {
            time: 12,
            request: {
              method: 'GET',
              url: 'https://example.test/',
              headers: [{ name: 'Authorization', value: 'Bearer sekret' }],
            },
            response: { status: 200, statusText: 'OK', headers: [], content: { size: 10, mimeType: 'text/plain' } },
          },
        ],
      },
    }
    await page.locator('input[type="file"]').setInputFiles({
      name: 'przyklad.har',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(har)),
    })
    await expect(page.getByText('żądań', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Usuń wrażliwe nagłówki i pobierz oczyszczony HAR' })).toBeVisible()
    await expect(page.getByRole('alert')).toContainText('Authorization')
  })

  test('bug report builder switches Markdown, Jira and Gherkin', async ({ page }) => {
    await page.goto('/generator-zgloszen-bledow')
    const output = page.getByRole('textbox', { name: 'Wynik', exact: true })
    await expect(output).toHaveValue(/# Przycisk Zapisz/)
    await page.getByRole('button', { name: 'Jira' }).click()
    await expect(output).toHaveValue(/h1\. Przycisk Zapisz/)
    await page.getByRole('button', { name: 'Gherkin' }).click()
    await expect(output).toHaveValue(/Given /)
    await expect(output).toHaveValue(/When /)
    await expect(output).toHaveValue(/Then /)
  })

  test('selector tester matches CSS and XPath without injecting HTML', async ({ page }) => {
    await page.goto('/tester-selektorow')
    await expect(page.getByRole('heading', { name: 'Wynik CSS' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Wynik XPath' })).toBeVisible()
    await expect(page.getByText('Trafienia: 1')).toHaveCount(2)
    await expect(page.locator('form#login')).toHaveCount(0)
  })

  test('WCAG calculator reports contrast and can swap colours', async ({ page }) => {
    await page.goto('/kalkulator-kontrastu-wcag')
    await page.getByLabel('Kolor tekstu').fill('#000000')
    await page.getByLabel('Kolor tła').fill('#FFFFFF')
    await expect(page.getByText('21.00:1')).toBeVisible()
    await expect(page.getByText('zalicza').first()).toBeVisible()
    await page.getByRole('button', { name: 'Zamień kolory' }).click()
    await expect(page.getByLabel('Kolor tekstu')).toHaveValue('#FFFFFF')
  })
})
