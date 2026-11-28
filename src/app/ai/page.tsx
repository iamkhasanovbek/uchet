'use client';
import { useState } from 'react';
import { buildSummary } from '@/lib/analytics';
import { loanTotals } from '@/lib/loans';
import { useStore } from '@/lib/store';

interface Msg { role: 'user' | 'ai'; text: string; source?: string }

export default function AiPage() {
  const { t, txs, loans, settings, rates } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  async function ask(mode: 'insights' | 'chat', question?: string) {
    if (!txs.length) { setMsgs((m) => [...m, { role: 'ai', text: t.ai_empty }]); return; }
    if (question) setMsgs((m) => [...m, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, question, lang: settings.lang, summary: { ...buildSummary(txs, settings.currency, rates), loans: loanTotals(loans, settings.currency, rates) } }),
      });
      const d = await res.json();
      setMsgs((m) => [...m, { role: 'ai', text: d.text ?? d.error ?? 'Error', source: d.source }]);
    } catch {
      setMsgs((m) => [...m, { role: 'ai', text: 'Network error' }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <div className="page-head">
        <div><h1>{t.ai_title}</h1><span className="muted">{t.ai_sub}</span></div>
        <button className="btn primary" disabled={loading} onClick={() => ask('insights')}>{t.ai_generate}</button>
      </div>
      <p className="badge">{t.ai_privacy}</p>
      <div className="chat" aria-live="polite" data-testid="chat">
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`} data-testid={`msg-${m.role}`}>
            {m.text}
            {m.source && <div className="badge" style={{ marginTop: 8 }}>{m.source === 'gemini' ? t.ai_gemini : t.ai_local}</div>}
          </div>
        ))}
        {loading && <div className="muted">{t.ai_loading}</div>}
      </div>
      <form style={{ display: 'flex', gap: 8, marginTop: 16 }} onSubmit={(e) => { e.preventDefault(); if (q.trim()) { ask('chat', q.trim()); setQ(''); } }}>
        <input aria-label={t.ai_ask} placeholder={t.ai_ask} value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} />
        <button className="btn primary" disabled={loading || !q.trim()}>{t.ai_send}</button>
      </form>
    </>
  );
}
