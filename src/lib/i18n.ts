import type { Lang } from './types';

const ru = {
  app: 'Учёт', tagline: 'Финансы малого бизнеса',
  nav_dashboard: 'Обзор', nav_transactions: 'Операции', nav_reports: 'Отчёты', nav_ai: 'ИИ-аналитик', nav_settings: 'Настройки',
  menu: 'Меню', nav_loans: 'Займы',
  loan_add: 'Добавить займ', loan_lender: 'Кто дал деньги', loan_due: 'Вернуть до', loan_debt: 'Остаток долга', loan_borrowed: 'Взято в долг', loan_paid: 'Возвращено',
  loan_pay: 'Внести возврат', loan_payments: 'Возвраты', loan_closed: 'Погашен', loan_overdue: 'Просрочен', loan_empty: 'Займов пока нет', loan_note_balance: 'Займ увеличивает баланс, но не считается доходом.', loan_amount_over: 'Сумма больше остатка долга',
  income: 'Доход', expense: 'Расход', profit: 'Прибыль', balance: 'Баланс', all: 'Все',
  dynamics: 'Динамика по месяцам', recent: 'Последние операции', no_data: 'Нет данных', add_demo: 'Загрузить демо-данные',
  add_tx: 'Добавить операцию', edit_tx: 'Изменить операцию', amount: 'Сумма', currency: 'Валюта', category: 'Категория', date: 'Дата',
  counterparty: 'Контрагент', note: 'Заметка', type: 'Тип', save: 'Сохранить', cancel: 'Отмена', delete: 'Удалить', edit: 'Изменить',
  search: 'Поиск', from: 'С', to: 'По', export_csv: 'Экспорт CSV', import_csv: 'Импорт CSV', period: 'Период',
  by_category_expense: 'Расходы по категориям', by_category_income: 'Доходы по категориям', by_month: 'По месяцам',
  settings_lang: 'Язык', settings_currency: 'Валюта отображения', settings_theme: 'Тема', theme_auto: 'Авто', theme_light: 'Светлая', theme_dark: 'Тёмная',
  clear_data: 'Удалить все данные', confirm_clear: 'Удалить все операции?', rates: 'Курсы валют', rates_updated: 'Обновлено', rates_source: 'Источник',
  backup: 'Резервная копия (JSON)', export_json: 'Скачать JSON', import_json: 'Загрузить JSON',
  ai_title: 'ИИ-аналитик', ai_sub: 'Gemini 3.1 Flash Lite анализирует сводку ваших данных', ai_generate: 'Сгенерировать инсайты',
  ai_ask: 'Задайте вопрос по вашим финансам', ai_send: 'Отправить', ai_loading: 'Анализирую…', ai_local: 'Локальный анализ (ключ Gemini не задан)', ai_gemini: 'Ответ Gemini',
  ai_privacy: 'Отправляется только агрегированная сводка, не отдельные операции.', ai_empty: 'Добавьте операции, чтобы получить анализ.',
  required: 'Заполните сумму больше нуля', total: 'Итого', empty_list: 'Операций пока нет',
  cat_sales: 'Продажи', cat_services: 'Услуги', cat_interest: 'Проценты', cat_other_income: 'Прочие доходы',
  cat_rent: 'Аренда', cat_salary: 'Зарплата', cat_taxes: 'Налоги', cat_goods: 'Закупки', cat_marketing: 'Маркетинг', cat_utilities: 'Коммунальные', cat_transport: 'Транспорт', cat_other_expense: 'Прочие расходы',
};
export type Dict = typeof ru;

const en: Dict = {
  app: 'Uchet', tagline: 'Small business finance',
  nav_dashboard: 'Overview', nav_transactions: 'Transactions', nav_reports: 'Reports', nav_ai: 'AI analyst', nav_settings: 'Settings',
  menu: 'Menu', nav_loans: 'Loans',
  loan_add: 'Add loan', loan_lender: 'Lender', loan_due: 'Repay by', loan_debt: 'Outstanding debt', loan_borrowed: 'Borrowed', loan_paid: 'Repaid',
  loan_pay: 'Record repayment', loan_payments: 'Repayments', loan_closed: 'Repaid in full', loan_overdue: 'Overdue', loan_empty: 'No loans yet', loan_note_balance: 'A loan raises the balance but is not counted as income.', loan_amount_over: 'Amount exceeds the outstanding debt',
  income: 'Income', expense: 'Expense', profit: 'Profit', balance: 'Balance', all: 'All',
  dynamics: 'Monthly dynamics', recent: 'Recent transactions', no_data: 'No data', add_demo: 'Load demo data',
  add_tx: 'Add transaction', edit_tx: 'Edit transaction', amount: 'Amount', currency: 'Currency', category: 'Category', date: 'Date',
  counterparty: 'Counterparty', note: 'Note', type: 'Type', save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit',
  search: 'Search', from: 'From', to: 'To', export_csv: 'Export CSV', import_csv: 'Import CSV', period: 'Period',
  by_category_expense: 'Expenses by category', by_category_income: 'Income by category', by_month: 'By month',
  settings_lang: 'Language', settings_currency: 'Display currency', settings_theme: 'Theme', theme_auto: 'Auto', theme_light: 'Light', theme_dark: 'Dark',
  clear_data: 'Delete all data', confirm_clear: 'Delete all transactions?', rates: 'Exchange rates', rates_updated: 'Updated', rates_source: 'Source',
  backup: 'Backup (JSON)', export_json: 'Download JSON', import_json: 'Upload JSON',
  ai_title: 'AI analyst', ai_sub: 'Gemini 3.1 Flash Lite analyses a summary of your data', ai_generate: 'Generate insights',
  ai_ask: 'Ask a question about your finances', ai_send: 'Send', ai_loading: 'Analysing…', ai_local: 'Local analysis (Gemini key not set)', ai_gemini: 'Gemini answer',
  ai_privacy: 'Only an aggregated summary is sent, never individual transactions.', ai_empty: 'Add transactions to get an analysis.',
  required: 'Enter an amount greater than zero', total: 'Total', empty_list: 'No transactions yet',
  cat_sales: 'Sales', cat_services: 'Services', cat_interest: 'Interest', cat_other_income: 'Other income',
  cat_rent: 'Rent', cat_salary: 'Payroll', cat_taxes: 'Taxes', cat_goods: 'Goods', cat_marketing: 'Marketing', cat_utilities: 'Utilities', cat_transport: 'Transport', cat_other_expense: 'Other expenses',
};

export const dictionaries: Record<Lang, Dict> = { ru, en };

export function categoryLabel(d: Dict, cat: string): string {
  return (d as Record<string, string>)[`cat_${cat}`] ?? cat;
}
