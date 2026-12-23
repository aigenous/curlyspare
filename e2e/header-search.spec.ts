import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const publishedPages = ['/', '/narzedzia', '/regulamin', '/polityka-prywatnosci', '/operator', '/licencje', '/404']
const widths = [1280, 390] as const
const themes = ['light', 'dark'] as const

for (const path of publishedPages) {
  for (const width of widths) {
    for (const theme of themes) {
      test(`search button is named Szukaj on ${path} at ${width}px ${theme}`, async ({ page }) => {
        await page.addInitScript((value) => {
          localStorage.setItem('curlyspare.theme', value)
        }, theme)
        await page.setViewportSize({ width, height: width === 390 ? 844 : 800 })
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(path)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)

        if (width === 390) {
          await page.getByRole('button', { name: 'Menu' }).click()
        }
        const button = page.locator('.sidebar-search')
        await expect(button).toBeVisible()
        await expect(button).toHaveAccessibleName(/Szukaj/)

        if (path === '/404') {
          await expect(page.locator('main kbd')).toHaveAttribute('aria-hidden', 'true')
        }

        const results = await new AxeBuilder({ page })
          .withRules(['label-content-name-mismatch', 'button-name'])
          .analyze()
        expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([])
      })
    }
  }
}
