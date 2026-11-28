'use client';
import { categoryLabel } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { formatMoney } from '@/lib/currency';
import { useMoney } from '@/lib/hooks';
import type { Transaction } from '@/lib/types';

export function TxTable({ rows, onEdit }: { rows: Transaction[]; onEdit?: (t: Transaction) => void }) {
  const { t, settings, removeTx } = useStore();
  const { toDisplay, fmt } = useMoney();
  if (!rows.length) return <p className="muted">{t.empty_list}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>{t.date}</th><th>{t.category}</th><th>{t.counterparty}</th><th className="num">{t.amount}</th>{onEdit && <th />}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} data-testid="tx-row">
              <td>{r.date}</td>
              <td>{categoryLabel(t, r.category)}</td>
              <td>{r.counterparty ?? '—'}{r.note ? <span className="muted"> · {r.note}</span> : null}</td>
              <td className={`num ${r.type === 'income' ? 'pos' : 'neg'}`}>
                {r.type === 'income' ? '+' : '−'}{fmt(toDisplay(r))}
                {r.currency !== settings.currency && <div className="badge">{formatMoney(r.amount, r.currency, settings.lang)}</div>}
              </td>
              {onEdit && (
                <td className="num" style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn" onClick={() => onEdit(r)}>{t.edit}</button>{' '}
                  <button className="btn danger" onClick={() => removeTx(r.id)}>{t.delete}</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
