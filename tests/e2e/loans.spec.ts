import { expect, test } from '@playwright/test';

test('loan: add, partially repay, balance on dashboard, delete', async ({ page }) => {
  await page.route('**/api/rates', (r) => r.fulfill({ json: { base: 'USD', rates: { USD: 1, UZS: 12700, RUB: 90, EUR: 0.92 }, updated: null, source: 'test' } }));
  await page.goto('/loans');
  await page.getByRole('button', { name: '+ Добавить займ' }).click();
  await page.getByLabel('Кто дал деньги').fill('Друг');
  await page.getByLabel('Сумма').fill('10000000');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByTestId('loan-row')).toHaveCount(1);
  await expect(page.getByTestId('loan-debt')).toContainText('10');

  await page.getByRole('button', { name: 'Внести возврат' }).click();
  await page.getByLabel(/Сумма/).fill('99999999');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('больше остатка');
  await page.getByLabel(/Сумма/).fill('4000000');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByTestId('loan-debt')).toContainText('6');

  await page.getByRole('navigation').getByRole('link', { name: 'Обзор' }).click();
  await expect(page.getByTestId('kpi-Баланс')).toContainText('6');
  await expect(page.getByTestId('kpi-Доход')).toContainText('0');
  await expect(page.getByTestId('debt-note')).toBeVisible();

  await page.goto('/loans');
  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByTestId('loan-row')).toHaveCount(0);
});
