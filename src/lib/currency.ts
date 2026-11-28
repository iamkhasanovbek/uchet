import type { Currency, Rates } from './types';

export const FALLBACK_RATES: Rates = { USD: 1, UZS: 12700, RUB: 90, EUR: 0.92 };

export function convert(amount: number, from: Currency, to: Currency, rates: Rates): number {
  if (from === to) return amount;
  return (amount / rates[from]) * rates[to];
}

export function formatMoney(amount: number, currency: Currency, lang: string): string {
  const locale = lang === 'ru' ? 'ru-RU' : 'en-US';
  const digits = currency === 'UZS' || currency === 'RUB' ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency, maximumFractionDigits: digits, minimumFractionDigits: 0,
  }).format(amount);
}

export function formatCompact(amount: number, lang: string): string {
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount);
}
