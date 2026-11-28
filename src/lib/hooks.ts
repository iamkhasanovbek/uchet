'use client';
import { useCallback } from 'react';
import { convert, formatMoney } from './currency';
import { useStore } from './store';
import type { Transaction } from './types';

export function useMoney() {
  const { settings, rates } = useStore();
  const toDisplay = useCallback((t: Transaction) => convert(t.amount, t.currency, settings.currency, rates), [settings.currency, rates]);
  const fmt = useCallback((n: number) => formatMoney(n, settings.currency, settings.lang), [settings.currency, settings.lang]);
  return { toDisplay, fmt };
}

export function monthLabel(month: string, lang: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { month: 'short', year: '2-digit' }).format(new Date(y, m - 1, 1));
}
