import type { Transaction } from './types';

export function demoTransactions(now = new Date()): Transaction[] {
  const out: Transaction[] = [];
  let n = 0;
  const add = (monthsAgo: number, day: number, type: 'income' | 'expense', amount: number, category: string, counterparty: string) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    out.push({ id: `demo-${n++}`, type, amount, currency: 'UZS', category, date, counterparty });
  };
  for (let m = 5; m >= 0; m--) {
    const k = 1 + (5 - m) * 0.06;
    add(m, 3, 'income', Math.round(42_000_000 * k), 'sales', 'ООО «Азия Трейд»');
    add(m, 12, 'income', Math.round(18_000_000 * k), 'services', 'ИП Каримов');
    add(m, 1, 'expense', 9_000_000, 'rent', 'Арендодатель');
    add(m, 5, 'expense', 14_000_000, 'salary', 'Сотрудники');
    add(m, 10, 'expense', Math.round(16_000_000 * (m === 2 ? 1.8 : 1)), 'goods', 'Поставщик');
    add(m, 15, 'expense', 3_500_000 + m * 200_000, 'marketing', 'Реклама');
    add(m, 20, 'expense', 2_100_000, 'utilities', 'Коммунальные');
    add(m, 25, 'expense', 4_200_000, 'taxes', 'Налоговая');
  }
  return out;
}
