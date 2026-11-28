'use client';
import { useId, useState } from 'react';
import { formatCompact } from '@/lib/currency';

export interface Series { name: string; color: string; values: number[] }

export function LineAreaChart({ labels, series, lang }: { labels: string[]; series: Series[]; lang: string }) {
  const gid = useId();
  const [hover, setHover] = useState<number | null>(null);
  const W = 720, H = 240, L = 52, R = 12, T = 12, B = 28;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const n = labels.length;
  const x = (i: number) => (n <= 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const ticks = [0, 0.5, 1].map((p) => p * max);
  return (
    <div style={{ position: 'relative' }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="chart" onMouseLeave={() => setHover(null)}>
        <defs>
          {series.map((s, k) => (
            <linearGradient key={k} id={`${gid}-${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity=".25" /><stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((tv, i) => (
          <g key={i}>
            <line x1={L} x2={W - R} y1={y(tv)} y2={y(tv)} stroke="var(--border)" />
            <text x={L - 6} y={y(tv) + 4} textAnchor="end">{formatCompact(tv, lang)}</text>
          </g>
        ))}
        {series.map((s, k) => {
          const pts = s.values.map((v, i) => `${x(i)},${y(v)}`);
          const area = `M${x(0)},${y(0)} L${pts.join(' L')} L${x(n - 1)},${y(0)} Z`;
          return (
            <g key={k}>
              <path d={area} fill={`url(#${gid}-${k})`} />
              <polyline points={pts.join(' ')} fill="none" stroke={s.color} strokeWidth="2" />
              {hover !== null && <circle cx={x(hover)} cy={y(s.values[hover])} r="4" fill={s.color} />}
            </g>
          );
        })}
        {labels.map((l, i) => (
          <g key={i}>
            <text x={x(i)} y={H - 8} textAnchor="middle">{l}</text>
            <rect x={x(i) - 20} y={T} width="40" height={H - T - B} fill="transparent" onMouseEnter={() => setHover(i)} />
          </g>
        ))}
      </svg>
      {hover !== null && (
        <div className="card" style={{ position: 'absolute', top: 0, right: 0, padding: '6px 10px', fontSize: 12 }}>
          <strong>{labels[hover]}</strong>
          {series.map((s) => <div key={s.name} style={{ color: s.color }}>{s.name}: {formatCompact(s.values[hover], lang)}</div>)}
        </div>
      )}
      <div style={{ display: 'flex', gap: 14, fontSize: 12 }} className="muted">
        {series.map((s) => <span key={s.name}><span style={{ color: s.color }}>●</span> {s.name}</span>)}
      </div>
    </div>
  );
}
