'use client';
import { useMemo, useState } from 'react';
import { byCategory, byMonth, inRange, totals } from '@/lib/analytics';
import { categoryLabel } from '@/lib/i18n';
import { monthLabel, useMoney } from '@/lib/hooks';
import { useStore } from '@/lib/store';

function Bars({ data, color }: { data: { label: string; total: number }[]; color: string }) {
  const { fmt } = useMoney();
  const max = Math.max(1, ...data.map((d) => d.total));
  if (!data.length) return <p className="muted">—</p>;
  return (
    <div className="bars">
      {data.map((d) => (
        <div className="bar-row" key={d.label}>
          <span>{d.label}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(d.total / max) * 100}%`, background: color }} /></div>
          <span style={{ textAlign: 'right' }}>{fmt(d.total)}</span>
        </div>
      ))}
    </div>
  );
}

export default function Reports() {
  const { t, txs, settings, rates } = useStore();
  const { fmt } = useMoney();
  const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const rows = useMemo(() => txs.filter((x) => inRange(x, from || undefined, to || undefined)), [txs, from, to]);
  const cur = settings.currency;
  const tot = totals(rows, cur, rates);
  const months = byMonth(rows, cur, rates);
  const exp = byCategory(rows, 'expense', cur, rates).map((c) => ({ label: categoryLabel(t, c.category), total: c.total }));
  const inc = byCategory(rows, 'income', cur, rates).map((c) => ({ label: categoryLabel(t, c.category), total: c.total }));
  return (
    <>
      <div className="page-head"><h1>{t.nav_reports}</h1></div>
      <div className="toolbar">
        <div><label htmlFor="rf">{t.from}</label><input id="rf" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label htmlFor="rt">{t.to}</label><input id="rt" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
      </div>
      <div className="grid-kpi">
        <div className="card"><div className="kpi-label">{t.income}</div><div className="kpi-value pos">{fmt(tot.income)}</div></div>
        <div className="card"><div className="kpi-label">{t.expense}</div><div className="kpi-value neg">{fmt(tot.expense)}</div></div>
        <div className="card"><div className="kpi-label">{t.profit}</div><div className={`kpi-value ${tot.profit >= 0 ? 'pos' : 'neg'}`}>{fmt(tot.profit)}</div></div>
        <div className="card"><div className="kpi-label">{t.total}</div><div className="kpi-value">{rows.length}</div></div>
      </div>
      <div className="two-col" style={{ marginBottom: 12 }}>
        <div className="card"><h2>{t.by_category_expense}</h2><Bars data={exp} color="var(--neg)" /></div>
        <div className="card"><h2>{t.by_category_income}</h2><Bars data={inc} color="var(--pos)" /></div>
      </div>
      <div className="card">
        <h2>{t.by_month}</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>{t.period}</th><th className="num">{t.income}</th><th className="num">{t.expense}</th><th className="num">{t.profit}</th></tr></thead>
          <tbody>{months.map((m) => (
            <tr key={m.month}><td>{monthLabel(m.month, settings.lang)}</td><td className="num">{fmt(m.income)}</td><td className="num">{fmt(m.expense)}</td>
              <td className={`num ${m.profit >= 0 ? 'pos' : 'neg'}`}>{fmt(m.profit)}</td></tr>))}</tbody>
        </table></div>
      </div>
    </>
  );
}
