import { convert } from './currency';
import type { Currency, Loan, Rates } from './types';

export function repaid(l: Loan): number {
  return l.payments.reduce((s, p) => s + p.amount, 0);
}
export function outstanding(l: Loan): number {
  return Math.max(0, l.amount - repaid(l));
}
export function isOverdue(l: Loan, today = new Date().toISOString().slice(0, 10)): boolean {
  return !!l.dueDate && outstanding(l) > 0 && l.dueDate < today;
}
export function loanTotals(loans: Loan[], cur: Currency, rates: Rates) {
  let borrowed = 0, paid = 0;
  for (const l of loans) {
    borrowed += convert(l.amount, l.currency, cur, rates);
    paid += convert(repaid(l), l.currency, cur, rates);
  }
  return { borrowed, paid, debt: Math.max(0, borrowed - paid) };
}
