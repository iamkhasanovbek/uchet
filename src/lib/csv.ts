import type { Currency, Transaction, TxType } from './types';
import { CURRENCIES } from './types';

const HEADER = ['id', 'type', 'amount', 'currency', 'category', 'date', 'counterparty', 'note'];

function esc(v: string | number | undefined): string {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(txs: Transaction[]): string {
  const rows = txs.map((t) => [t.id, t.type, t.amount, t.currency, t.category, t.date, t.counterparty, t.note].map(esc).join(','));
  return [HEADER.join(','), ...rows].join('\n');
}

function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

export function fromCsv(text: string): Transaction[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return [];
  const head = parseLine(lines[0]).map((h) => h.trim());
  const res: Transaction[] = [];
  for (const line of lines.slice(1)) {
    const cells = parseLine(line);
    const r: Record<string, string> = {};
    head.forEach((h, i) => (r[h] = cells[i] ?? ''));
    const amount = Number(r.amount);
    if (!['income', 'expense'].includes(r.type) || !Number.isFinite(amount) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) continue;
    const currency = (CURRENCIES.includes(r.currency as Currency) ? r.currency : 'UZS') as Currency;
    res.push({
      id: r.id || crypto.randomUUID(), type: r.type as TxType, amount, currency,
      category: r.category || 'other', date: r.date, counterparty: r.counterparty || undefined, note: r.note || undefined,
    });
  }
  return res;
}
