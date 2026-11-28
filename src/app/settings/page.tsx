'use client';
import { useRef } from 'react';
import { useStore } from '@/lib/store';
import { demoTransactions } from '@/lib/demo';
import { CURRENCIES, type Currency, type Lang, type Theme, type Transaction } from '@/lib/types';
import { download } from '@/lib/download';

export default function SettingsPage() {
  const { t, settings, setSettings, txs, replaceTxs, rates, ratesMeta } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const themes: [Theme, string][] = [['auto', t.theme_auto], ['light', t.theme_light], ['dark', t.theme_dark]];

  async function importJson(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (Array.isArray(data)) replaceTxs(data as Transaction[]);
    } catch { /* ignore invalid file */ }
    e.target.value = '';
  }

  return (
    <>
      <div className="page-head"><h1>{t.nav_settings}</h1></div>
      <div className="card">
        <div className="setting"><span>{t.settings_lang}</span>
          <div className="seg">{(['ru', 'en'] as Lang[]).map((l) => <button key={l} aria-pressed={settings.lang === l} onClick={() => setSettings({ lang: l })}>{l === 'ru' ? 'Русский' : 'English'}</button>)}</div></div>
        <div className="setting"><span>{t.settings_currency}</span>
          <div className="seg">{CURRENCIES.map((c: Currency) => <button key={c} aria-pressed={settings.currency === c} onClick={() => setSettings({ currency: c })}>{c}</button>)}</div></div>
        <div className="setting"><span>{t.settings_theme}</span>
          <div className="seg">{themes.map(([v, l]) => <button key={v} aria-pressed={settings.theme === v} onClick={() => setSettings({ theme: v })}>{l}</button>)}</div></div>
        <div className="setting"><span>{t.rates}<div className="badge">{t.rates_source}: {ratesMeta.source ?? 'fallback'}{ratesMeta.updated ? ` · ${t.rates_updated}: ${ratesMeta.updated}` : ''}</div></span>
          <span className="muted">1 USD = {Math.round(rates.UZS)} UZS · {rates.RUB.toFixed(2)} RUB · {rates.EUR.toFixed(3)} EUR</span></div>
        <div className="setting"><span>{t.backup}</span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button className="btn" onClick={() => download('backup.json', JSON.stringify(txs, null, 2), 'application/json')}>{t.export_json}</button>
            <button className="btn" onClick={() => file.current?.click()}>{t.import_json}</button>
            <input ref={file} type="file" accept=".json,application/json" hidden onChange={importJson} />
          </span></div>
        <div className="setting"><span>{t.add_demo}</span><button className="btn" onClick={() => replaceTxs(demoTransactions())}>{t.add_demo}</button></div>
        <div className="setting" style={{ borderBottom: 0 }}><span>{t.clear_data}</span>
          <button className="btn danger" onClick={() => { if (confirm(t.confirm_clear)) replaceTxs([]); }}>{t.clear_data}</button></div>
      </div>
    </>
  );
}
