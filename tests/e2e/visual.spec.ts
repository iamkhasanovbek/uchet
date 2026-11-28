import { test } from '@playwright/test';

test('visual snapshots', async ({ page }) => {
  await page.route('**/api/rates', (r) => r.fulfill({ json: { base: 'USD', rates: { USD: 1, UZS: 12700, RUB: 90, EUR: 0.92 }, updated: null, source: 'test' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Загрузить демо-данные' }).click();
  await page.waitForSelector('svg.chart');
  await page.screenshot({ path: 'test-results/dashboard-light.png', fullPage: true });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.screenshot({ path: 'test-results/dashboard-dark.png', fullPage: true });
});
