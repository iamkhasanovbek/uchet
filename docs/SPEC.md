# SPEC — техническая спецификация «Учёт»

## 1. Стек
Next.js 15 (App Router), React 19, TypeScript strict, CSS (variables, без UI-фреймворков), графики — самописный SVG, Inter через `next/font`, Playwright (e2e), ESLint (next/core-web-vitals).

## 2. Структура
```
src/
  app/
    layout.tsx, globals.css
    (app)/page.tsx            Dashboard
    transactions/page.tsx
    reports/page.tsx
    ai/page.tsx               ИИ-аналитик
    settings/page.tsx
    api/ai/route.ts           Gemini proxy
    api/rates/route.ts        курсы валют
  components/                 Sidebar, KpiCard, LineAreaChart, TxForm, TxTable, ...
  lib/
    types.ts, store.tsx (context + localStorage), i18n.ts, currency.ts,
    analytics.ts (агрегации), csv.ts, gemini.ts, demo.ts
tests/e2e/*.spec.ts, tests/unit/*.test.ts
```

## 3. Модель данных
```ts
type Currency = 'UZS'|'RUB'|'USD'|'EUR';
type TxType = 'income'|'expense';
interface Transaction { id:string; type:TxType; amount:number; currency:Currency;
  category:string; date:string /*YYYY-MM-DD*/; counterparty?:string; note?:string }
interface Settings { lang:'ru'|'en'; currency:Currency; theme:'auto'|'light'|'dark' }
```
Хранилище: ключи `uchet.tx.v1`, `uchet.settings.v1`, `uchet.rates.v1`.

## 4. Валюты
Курсы относительно USD: `rates[cur]` = единиц валюты за 1 USD. `convert(a, from, to) = a / rates[from] * rates[to]`.
`/api/rates` берёт `https://open.er-api.com/v6/latest/USD`, при ошибке — статические (UZS 12700, RUB 90, EUR 0.92). Кэш 1 ч.
Форматирование через `Intl.NumberFormat`.

## 5. API
**POST `/api/ai`** `{ mode:'insights'|'chat', question?, summary, lang }` → `{ text, source:'gemini'|'local' }`.
`summary` — агрегаты (итоги, топ категорий, помесячная динамика), не сырые операции.
Вызов: `POST https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent` с заголовком `x-goog-api-key`. Модель по умолчанию `gemini-3.1-flash-lite`. Без ключа / при ошибке → локальный анализ (`source:'local'`). Ограничение размера тела, валидация входа.
**GET `/api/rates`** → `{ base:'USD', rates, updated, source }`.

## 6. Дизайн-система (из опроса)
- Стиль: минимализм, светлый, много воздуха; тема авто (`prefers-color-scheme`) + ручной переключатель через `data-theme`.
- Акцент: индиго `#4F46E5` (dark: `#818CF8`). Доход — зелёный, расход — красный (семантические).
- Шрифт: Inter (cyrillic+latin).
- Радиусы: 2–4px (`--r: 3px`). Тонкие 1px границы, без теней.
- Sidebar 232px слева; на <900px — сворачивается в верхнюю панель с кнопкой меню.
- Графики: линия + область с градиентной заливкой, SVG, подписи осей, tooltip по hover.
- Анимации: только hover/fade (≤150ms), уважать `prefers-reduced-motion`.
- Dashboard: сверху 4 KPI-карточки, ниже график динамики, ниже последние операции.
- ИИ: отдельная страница «ИИ-аналитик» (кнопка инсайтов + чат).

## 7. Тестирование
- Unit (vitest): конвертация, агрегации, CSV.
- E2E (Playwright): добавление/удаление операции, фильтр, смена языка/темы/валюты, ИИ-страница (с fallback), навигация, экспорт.
- CI-скрипт: `npm run lint && npm run typecheck && npm test && npm run build && npm run e2e`.

## 8. Деплой
GitHub (push после каждого коммита) → Vercel; env: `GEMINI_API_KEY`, `GEMINI_MODEL`.
