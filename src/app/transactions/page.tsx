'use client';
import { useMemo, useRef, useState } from 'react';
import { inRange } from '@/lib/analytics';
import { download } from '@/lib/download';
import { fromCsv, toCsv } from '@/lib/csv';
import { categoryLabel } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import type { Transaction } from '@/lib/types';
import { TxForm } from '@/components/TxForm';
import { TxTable } from '@/components/TxTable';

export default function Transactions() {
  const { t, txs, replaceTxs } = useStore();
  const [q, setQ] = useState(''); const [type, setType] = useState('all');
  const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const [editing, setEditing] = useState<Transaction | null>(null); const [adding, setAdding] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return txs.filter((x) => inRange(x, from || undefined, to || undefined) && (type === 'all' || x.type === type) &&
      (!s || `${x.counterparty ?? ''} ${x.note ?? ''} ${categoryLabel(t, x.category)}`.toLowerCase().includes(s)))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [txs, q, type, from, to, t]);

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const imported = fromCsv(await f.text());
    if (imported.length) replaceTxs([...imported, ...txs.filter((x) => !imported.some((i) => i.id === x.id))]);
    e.target.value = '';
  }

  return (
    <>
      <div className="page-head">
        <h1>{t.nav_transactions}</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => download('transactions.csv', toCsv(rows), 'text/csv')}>{t.export_csv}</button>
          <button className="btn" onClick={() => file.current?.click()}>{t.import_csv}</button>
          <input ref={file} type="file" accept=".csv,text/csv" hidden onChange={onImport} data-testid="csv-input" />
          <button className="btn primary" onClick={() => setAdding(true)}>+ {t.add_tx}</button>
        </div>
      </div>
      <div className="toolbar">
        <div><label htmlFor="q">{t.search}</label><input id="q" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div><label htmlFor="ty">{t.type}</label>
          <select id="ty" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">{t.all}</option><option value="income">{t.income}</option><option value="expense">{t.expense}</option>
          </select></div>
        <div><label htmlFor="fr">{t.from}</label><input id="fr" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label htmlFor="to">{t.to}</label><input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
      </div>
      <div className="card"><TxTable rows={rows} onEdit={setEditing} /></div>
      {(adding || editing) && <TxForm initial={editing ?? undefined} onClose={() => { setAdding(false); setEditing(null); }} />}
    </>
  );
}
