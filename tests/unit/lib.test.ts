import { describe, expect, it } from 'vitest';
import { byCategory, byMonth, totals } from '@/lib/analytics';
import { convert, FALLBACK_RATES } from '@/lib/currency';
import { fromCsv, toCsv } from '@/lib/csv';
import { localAnalysis, buildPrompt } from '@/lib/gemini';
import { buildSummary } from '@/lib/analytics';
import type { Transaction } from '@/lib/types';

const txs: Transaction[] = [
  { id: '1', type: 'income', amount: 1000, currency: 'USD', category: 'sales', date: '2026-01-05' },
  { id: '2', type: 'expense', amount: 12_700_000, currency: 'UZS', category: 'rent', date: '2026-01-10', note: 'a, "b"' },
  { id: '3', type: 'expense', amount: 90, currency: 'RUB', category: 'goods', date: '2026-02-01' },
];

describe('currency', () => {
  it('converts via USD', () => {
    expect(convert(1, 'USD', 'UZS', FALLBACK_RATES)).toBe(12700);
    expect(convert(12700, 'UZS', 'USD', FALLBACK_RATES)).toBeCloseTo(1);
    expect(convert(5, 'EUR', 'EUR', FALLBACK_RATES)).toBe(5);
  });
});
describe('analytics', () => {
  it('totals', () => {
    const t = totals(txs, 'USD', FALLBACK_RATES);
    expect(t.income).toBeCloseTo(1000);
    expect(t.expense).toBeCloseTo(1001);
    expect(t.profit).toBeCloseTo(-1);
  });
  it('groups by month and category', () => {
    expect(byMonth(txs, 'USD', FALLBACK_RATES).map((m) => m.month)).toEqual(['2026-01', '2026-02']);
    expect(byCategory(txs, 'expense', 'USD', FALLBACK_RATES)[0].category).toBe('rent');
  });
});
describe('csv', () => {
  it('round-trips with quotes and commas', () => {
    expect(fromCsv(toCsv(txs))).toEqual(txs);
  });
  it('skips invalid rows', () => {
    expect(fromCsv('id,type,amount,currency,category,date\n1,bad,5,UZS,x,2026-01-01')).toEqual([]);
  });
});
describe('gemini helpers', () => {
  it('local analysis mentions profit', () => {
    const s = buildSummary(txs, 'USD', FALLBACK_RATES);
    expect(localAnalysis(s, 'en')).toContain('profit');
    expect(buildPrompt('chat', s, 'ru', 'почему?')).toContain('почему?');
  });
});

import { isOverdue, loanTotals, outstanding } from '@/lib/loans';
describe('loans', () => {
  const loan = { id: 'l', lender: 'A', amount: 1000, currency: 'USD' as const, date: '2026-01-01', dueDate: '2026-02-01', payments: [{ id: 'p', amount: 400, date: '2026-01-10' }] };
  it('computes outstanding and overdue', () => {
    expect(outstanding(loan)).toBe(600);
    expect(isOverdue(loan, '2026-03-01')).toBe(true);
    expect(isOverdue({ ...loan, payments: [{ id: 'p', amount: 1000, date: '2026-01-10' }] }, '2026-03-01')).toBe(false);
  });
  it('totals converted', () => {
    const t = loanTotals([loan], 'UZS', FALLBACK_RATES);
    expect(t.borrowed).toBe(12_700_000);
    expect(t.debt).toBeCloseTo(7_620_000);
  });
});
