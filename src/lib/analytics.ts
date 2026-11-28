import { convert } from './currency';
import type { Currency, Rates, Transaction } from './types';

export interface Totals { income: number; expense: number; profit: number }
export interface MonthPoint { month: string; income: number; expense: number; profit: number }
export interface CategoryTotal { category: string; total: number }

export function inRange(t: Transaction, from?: string, to?: string): boolean {
  return (!from || t.date >= from) && (!to || t.date <= to);
}

export function totals(txs: Transaction[], cur: Currency, rates: Rates): Totals {
  let income = 0, expense = 0;
  for (const t of txs) {
    const v = convert(t.amount, t.currency, cur, rates);
    if (t.type === 'income') income += v; else expense += v;
  }
  return { income, expense, profit: income - expense };
}

export function byMonth(txs: Transaction[], cur: Currency, rates: Rates): MonthPoint[] {
  const map = new Map<string, MonthPoint>();
  for (const t of txs) {
    const m = t.date.slice(0, 7);
    const p = map.get(m) ?? { month: m, income: 0, expense: 0, profit: 0 };
    const v = convert(t.amount, t.currency, cur, rates);
    if (t.type === 'income') p.income += v; else p.expense += v;
    p.profit = p.income - p.expense;
    map.set(m, p);
  }
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
}

export function byCategory(txs: Transaction[], type: 'income' | 'expense', cur: Currency, rates: Rates): CategoryTotal[] {
  const map = new Map<string, number>();
  for (const t of txs) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + convert(t.amount, t.currency, cur, rates));
  }
  return [...map.entries()].map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
}

export function buildSummary(txs: Transaction[], cur: Currency, rates: Rates) {
  return {
    currency: cur,
    count: txs.length,
    totals: totals(txs, cur, rates),
    months: byMonth(txs, cur, rates),
    topExpenses: byCategory(txs, 'expense', cur, rates).slice(0, 5),
    topIncome: byCategory(txs, 'income', cur, rates).slice(0, 5),
  };
}
export type Summary = ReturnType<typeof buildSummary>;
