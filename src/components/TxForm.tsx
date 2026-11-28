'use client';
import { useState } from 'react';
import { categoryLabel } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { CURRENCIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Currency, type Transaction, type TxType } from '@/lib/types';

export function TxForm({ initial, onClose }: { initial?: Transaction; onClose: () => void }) {
  const { t, settings, addTx, updateTx } = useStore();
  const [type, setType] = useState<TxType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? settings.currency);
  const [category, setCategory] = useState(initial?.category ?? 'other_expense');
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [counterparty, setCounterparty] = useState(initial?.counterparty ?? '');
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState('');
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function changeType(v: TxType) { setType(v); setCategory(v === 'income' ? 'sales' : 'other_expense'); }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = Number(amount);
    if (!(a > 0)) { setError(t.required); return; }
    const data = { type, amount: a, currency, category, date, counterparty: counterparty || undefined, note: note || undefined };
    if (initial) updateTx({ ...data, id: initial.id }); else addTx(data);
    onClose();
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" role="dialog" aria-modal="true" aria-label={initial ? t.edit_tx : t.add_tx} onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{initial ? t.edit_tx : t.add_tx}</h2>
        <div className="form-grid">
          <div className="full">
            <div className="seg" role="group" aria-label={t.type}>
              <button type="button" aria-pressed={type === 'expense'} onClick={() => changeType('expense')}>{t.expense}</button>
              <button type="button" aria-pressed={type === 'income'} onClick={() => changeType('income')}>{t.income}</button>
            </div>
          </div>
          <div><label htmlFor="f-amount">{t.amount}</label><input id="f-amount" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus /></div>
          <div><label htmlFor="f-cur">{t.currency}</label>
            <select id="f-cur" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label htmlFor="f-cat">{t.category}</label>
            <select id="f-cat" value={category} onChange={(e) => setCategory(e.target.value)}>{cats.map((c) => <option key={c} value={c}>{categoryLabel(t, c)}</option>)}</select></div>
          <div><label htmlFor="f-date">{t.date}</label><input id="f-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="full"><label htmlFor="f-cp">{t.counterparty}</label><input id="f-cp" value={counterparty} onChange={(e) => setCounterparty(e.target.value)} /></div>
          <div className="full"><label htmlFor="f-note">{t.note}</label><input id="f-note" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        </div>
        {error && <p className="neg" role="alert">{error}</p>}
        <div className="row">
          <button type="button" className="btn" onClick={onClose}>{t.cancel}</button>
          <button type="submit" className="btn primary">{t.save}</button>
        </div>
      </form>
    </div>
  );
}
