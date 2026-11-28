'use client';
import { useMemo, useState } from 'react';
import { loanTotals } from '@/lib/loans';
import { byMonth, totals } from '@/lib/analytics';
import { demoTransactions } from '@/lib/demo';
import { monthLabel, useMoney } from '@/lib/hooks';
import { useStore } from '@/lib/store';
import { LineAreaChart } from '@/components/LineAreaChart';
import { TxForm } from '@/components/TxForm';
import { TxTable } from '@/components/TxTable';

export default function Dashboard() {
  const { t, txs, loans, settings, rates, replaceTxs, ready } = useStore();
  const { fmt } = useMoney();
  const [adding, setAdding] = useState(false);
  const tot = useMemo(() => totals(txs, settings.currency, rates), [txs, settings.currency, rates]);
  const lt = useMemo(() => loanTotals(loans, settings.currency, rates), [loans, settings.currency, rates]);
  const months = useMemo(() => byMonth(txs, settings.currency, rates), [txs, settings.currency, rates]);
  const recent = useMemo(() => [...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6), [txs]);

  const kpis = [
    { label: t.income, value: tot.income, cls: 'pos' }, { label: t.expense, value: tot.expense, cls: 'neg' },
    { label: t.profit, value: tot.profit, cls: tot.profit >= 0 ? 'pos' : 'neg' }, { label: t.balance, value: tot.profit + lt.borrowed - lt.paid, cls: '' },
  ];
  return (
    <>
      <div className="page-head">
        <div><h1>{t.nav_dashboard}</h1><span className="muted">{t.tagline}</span></div>
        <button className="btn primary" onClick={() => setAdding(true)}>+ {t.add_tx}</button>
      </div>
      <div className="grid-kpi">
        {kpis.map((k) => (
          <div className="card" key={k.label} data-testid={`kpi-${k.label}`}>
            <div className="kpi-label">{k.label}</div><div className={`kpi-value ${k.cls}`}>{fmt(k.value)}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h2>{t.dynamics}</h2>
        {months.length ? (
          <LineAreaChart lang={settings.lang} labels={months.map((m) => monthLabel(m.month, settings.lang))}
            series={[{ name: t.income, color: 'var(--pos)', values: months.map((m) => m.income) }, { name: t.expense, color: 'var(--neg)', values: months.map((m) => m.expense) }]} />
        ) : (
          <div><p className="muted">{ready ? t.no_data : ''}</p><button className="btn" onClick={() => replaceTxs(demoTransactions())}>{t.add_demo}</button></div>
        )}
      </div>
      {lt.debt > 0 && <p className="muted" data-testid="debt-note">{t.loan_debt}: {fmt(lt.debt)} · {t.loan_note_balance}</p>}
      <div className="card"><h2>{t.recent}</h2><TxTable rows={recent} /></div>
      {adding && <TxForm onClose={() => setAdding(false)} />}
    </>
  );
}
