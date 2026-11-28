import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/rates', (r) => r.fulfill({ json: { base: 'USD', rates: { USD: 1, UZS: 12700, RUB: 90, EUR: 0.92 }, updated: null, source: 'test' } }));
  await page.goto('/');
});

test('navigation through all pages', async ({ page }) => {
  for (const [name, h1] of [['Операции', 'Операции'], ['Отчёты', 'Отчёты'], ['ИИ-аналитик', 'ИИ-аналитик'], ['Настройки', 'Настройки'], ['Обзор', 'Обзор']]) {
    await page.getByRole('navigation').getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name: h1 })).toBeVisible();
  }
});

test('add, filter, edit and delete a transaction', async ({ page }) => {
  await page.goto('/transactions');
  await page.getByRole('button', { name: '+ Добавить операцию' }).click();
  await page.getByLabel('Сумма').fill('5000000');
  await page.getByLabel('Контрагент').fill('Тестовый клиент');
  await page.getByRole('button', { name: 'Доход' }).click();
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByTestId('tx-row')).toHaveCount(1);
  await expect(page.getByText('Тестовый клиент')).toBeVisible();

  await page.getByLabel('Поиск').fill('нет такого');
  await expect(page.getByText('Операций пока нет')).toBeVisible();
  await page.getByLabel('Поиск').fill('клиент');
  await expect(page.getByTestId('tx-row')).toHaveCount(1);

  await page.getByRole('button', { name: 'Изменить' }).click();
  await page.getByLabel('Сумма').fill('7000000');
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByTestId('tx-row')).toContainText('7');

  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByTestId('tx-row')).toHaveCount(0);
});

test('validation requires a positive amount', async ({ page }) => {
  await page.goto('/transactions');
  await page.getByRole('button', { name: '+ Добавить операцию' }).click();
  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('больше нуля');
});

test('demo data fills dashboard KPI and chart; data persists after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Загрузить демо-данные' }).click();
  await expect(page.locator('svg.chart')).toBeVisible();
  await expect(page.getByTestId('kpi-Прибыль')).toContainText('UZS');
  await page.reload();
  await expect(page.locator('svg.chart')).toBeVisible();
});

test('currency conversion changes displayed amounts', async ({ page }) => {
  await page.getByRole('button', { name: 'Загрузить демо-данные' }).click();
  const before = await page.getByTestId('kpi-Доход').innerText();
  await page.goto('/settings');
  await page.getByRole('button', { name: 'USD', exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Обзор' }).click();
  const after = await page.getByTestId('kpi-Доход').innerText();
  expect(after).not.toEqual(before);
  expect(after).toContain('$');
});

test('language and theme switching', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
  await page.getByRole('button', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('AI analyst returns insights (local fallback without key) and answers questions', async ({ page }) => {
  await page.getByRole('button', { name: 'Загрузить демо-данные' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'ИИ-аналитик' }).click();
  await page.getByRole('button', { name: 'Сгенерировать инсайты' }).click();
  await expect(page.getByTestId('msg-ai')).toContainText('Доход');
  await page.getByLabel('Задайте вопрос по вашим финансам').fill('Где сократить расходы?');
  await page.getByRole('button', { name: 'Отправить' }).click();
  await expect(page.getByTestId('msg-user')).toContainText('Где сократить');
  await expect(page.getByTestId('msg-ai')).toHaveCount(2);
});

test('AI API validates input', async ({ request }) => {
  const bad = await request.post('/api/ai', { data: { mode: 'x' } });
  expect(bad.status()).toBe(400);
});

test('reports page shows category breakdown', async ({ page }) => {
  await page.getByRole('button', { name: 'Загрузить демо-данные' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Отчёты' }).click();
  await expect(page.getByText('Расходы по категориям')).toBeVisible();
  await expect(page.getByText('Аренда').first()).toBeVisible();
});

test('mobile layout: menu toggles sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByRole('navigation')).toBeHidden();
  await page.getByRole('button', { name: 'Меню' }).click();
  await expect(page.getByRole('navigation')).toBeVisible();
});
