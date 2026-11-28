'use client';
import { useMemo, useState } from 'react';
import { convert, formatMoney } from '@/lib/currency';
import { isOverdue, loanTotals, outstanding, repaid } from '@/lib/loans';
import { useMoney } from '@/lib/hooks';
import { useStore } from '@/lib/store';
import { CURRENCIES, type Currency, type Loan } from '@/lib/types';

const today = () => new Date().toISOString().slice(0, 10);

function LoanForm({ onClose }: { onClose: () => void }) {
  const { t, settings, setLoans } = useStore();
  const [lender, setLender] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>(settings.currency);
  const [date, setDate] = useState(today());
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = Number(amount);
    if (!(a > 0)) { setError(t.required); return; }
    setLoans((p) => [{ id: crypto.randomUUID(), lender: lender.trim() || '—', amount: a, currency, date, dueDate: dueDate || undefined, note: note || undefined, payments: [] }, ...p]);
    onClose();
  }
  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" role="dialog" aria-modal="true" aria-label={t.loan_add} onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{t.loan_add}</h2>
        <div className="form-grid">
          <div className="full"><label htmlFor="l-lender">{t.loan_lender}</label><input id="l-lender" value={lender} onChange={(e) => setLender(e.target.value)} autoFocus /></div>
          <div><label htmlFor="l-amount">{t.amount}</label><input id="l-amount" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div><label htmlFor="l-cur">{t.currency}</label>
            <select id="l-cur" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label htmlFor="l-date">{t.date}</label><input id="l-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><label htmlFor="l-due">{t.loan_due}</label><input id="l-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
          <div className="full"><label htmlFor="l-note">{t.note}</label><input id="l-note" value={note} onChange={(e) => setNote(e.target.value)} /></div>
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

function PayForm({ loan, onClose }: { loan: Loan; onClose: () => void }) {
  const { t, settings, setLoans } = useStore();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [error, setError] = useState('');
  const left = outstanding(loan);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const a = Number(amount);
    if (!(a > 0)) { setError(t.required); return; }
    if (a > left) { setError(t.loan_amount_over); return; }
    setLoans((p) => p.map((l) => (l.id === loan.id ? { ...l, payments: [...l.payments, { id: crypto.randomUUID(), amount: a, date }] } : l)));
    onClose();
  }
  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" role="dialog" aria-modal="true" aria-label={t.loan_pay} onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{t.loan_pay}</h2>
        <p className="muted">{loan.lender} · {t.loan_debt}: {formatMoney(left, loan.currency, settings.lang)}</p>
        <div className="form-grid">
          <div><label htmlFor="p-amount">{t.amount} ({loan.currency})</label><input id="p-amount" type="number" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus /></div>
          <div><label htmlFor="p-date">{t.date}</label><input id="p-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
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

export default function LoansPage() {
  const { t, loans, setLoans, settings, rates } = useStore();
  const { fmt } = useMoney();
  const [adding, setAdding] = useState(false);
  const [paying, setPaying] = useState<Loan | null>(null);
  const lt = useMemo(() => loanTotals(loans, settings.currency, rates), [loans, settings.currency, rates]);
  const sorted = useMemo(() => [...loans].sort((a, b) => b.date.localeCompare(a.date)), [loans]);

  return (
    <>
      <div className="page-head">
        <div><h1>{t.nav_loans}</h1><span className="muted">{t.loan_note_balance}</span></div>
        <button className="btn primary" onClick={() => setAdding(true)}>+ {t.loan_add}</button>
      </div>
      <div className="grid-kpi" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="card"><div className="kpi-label">{t.loan_borrowed}</div><div className="kpi-value" data-testid="loan-borrowed">{fmt(lt.borrowed)}</div></div>
        <div className="card"><div className="kpi-label">{t.loan_paid}</div><div className="kpi-value pos">{fmt(lt.paid)}</div></div>
        <div className="card"><div className="kpi-label">{t.loan_debt}</div><div className="kpi-value neg" data-testid="loan-debt">{fmt(lt.debt)}</div></div>
      </div>
      <div className="card">
        {!sorted.length ? <p className="muted">{t.loan_empty}</p> : (
          <div className="table-wrap"><table>
            <thead><tr><th>{t.date}</th><th>{t.loan_lender}</th><th className="num">{t.amount}</th><th className="num">{t.loan_debt}</th><th>{t.loan_due}</th><th /></tr></thead>
            <tbody>{sorted.map((l) => {
              const left = outstanding(l);
              return (
                <tr key={l.id} data-testid="loan-row">
                  <td>{l.date}</td>
                  <td>{l.lender}{l.note ? <span className="muted"> · {l.note}</span> : null}
                    {repaid(l) > 0 && <div className="badge">{t.loan_payments}: {l.payments.length}</div>}</td>
                  <td className="num">{formatMoney(l.amount, l.currency, settings.lang)}
                    {l.currency !== settings.currency && <div className="badge">{fmt(convert(l.amount, l.currency, settings.currency, rates))}</div>}</td>
                  <td className={`num ${left > 0 ? 'neg' : 'pos'}`}>{left > 0 ? formatMoney(left, l.currency, settings.lang) : t.loan_closed}</td>
                  <td className={isOverdue(l) ? 'neg' : ''}>{l.dueDate ?? '—'}{isOverdue(l) ? ` · ${t.loan_overdue}` : ''}</td>
                  <td className="num" style={{ whiteSpace: 'nowrap' }}>
                    {left > 0 && <button className="btn" onClick={() => setPaying(l)}>{t.loan_pay}</button>}{' '}
                    <button className="btn danger" onClick={() => setLoans((p) => p.filter((x) => x.id !== l.id))}>{t.delete}</button>
                  </td>
                </tr>
              );
            })}</tbody>
          </table></div>
        )}
      </div>
      {adding && <LoanForm onClose={() => setAdding(false)} />}
      {paying && <PayForm loan={paying} onClose={() => setPaying(null)} />}
    </>
  );
}
