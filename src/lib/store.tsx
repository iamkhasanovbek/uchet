'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { FALLBACK_RATES } from './currency';
import { dictionaries, type Dict } from './i18n';
import type { Loan, Rates, Settings, Transaction } from './types';

const TX_KEY = 'uchet.tx.v1';
const LOAN_KEY = 'uchet.loans.v1';
const SET_KEY = 'uchet.settings.v1';
const DEFAULT_SETTINGS: Settings = { lang: 'ru', currency: 'UZS', theme: 'auto' };

interface Ctx {
  ready: boolean;
  txs: Transaction[];
  loans: Loan[];
  setLoans: (l: Loan[] | ((p: Loan[]) => Loan[])) => void;
  settings: Settings;
  rates: Rates;
  ratesMeta: { updated?: string; source?: string };
  t: Dict;
  addTx: (t: Omit<Transaction, 'id'>) => void;
  updateTx: (t: Transaction) => void;
  removeTx: (id: string) => void;
  replaceTxs: (t: Transaction[]) => void;
  setSettings: (s: Partial<Settings>) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [rates, setRates] = useState<Rates>(FALLBACK_RATES);
  const [ratesMeta, setRatesMeta] = useState<{ updated?: string; source?: string }>({});

  useEffect(() => {
    setTxs(load<Transaction[]>(TX_KEY, []));
    setLoans(load<Loan[]>(LOAN_KEY, []));
    setSettingsState({ ...DEFAULT_SETTINGS, ...load<Partial<Settings>>(SET_KEY, {}) });
    setReady(true);
    fetch('/api/rates').then((r) => r.json()).then((d) => {
      if (d?.rates) { setRates({ ...FALLBACK_RATES, ...d.rates }); setRatesMeta({ updated: d.updated, source: d.source }); }
    }).catch(() => {});
  }, []);

  useEffect(() => { if (ready) localStorage.setItem(TX_KEY, JSON.stringify(txs)); }, [txs, ready]);
  useEffect(() => { if (ready) localStorage.setItem(LOAN_KEY, JSON.stringify(loans)); }, [loans, ready]);
  useEffect(() => { if (ready) localStorage.setItem(SET_KEY, JSON.stringify(settings)); }, [settings, ready]);

  useEffect(() => {
    document.documentElement.lang = settings.lang;
    if (settings.theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.lang, settings.theme]);

  const addTx = useCallback((t: Omit<Transaction, 'id'>) => setTxs((p) => [{ ...t, id: crypto.randomUUID() }, ...p]), []);
  const updateTx = useCallback((t: Transaction) => setTxs((p) => p.map((x) => (x.id === t.id ? t : x))), []);
  const removeTx = useCallback((id: string) => setTxs((p) => p.filter((x) => x.id !== id)), []);
  const replaceTxs = useCallback((t: Transaction[]) => setTxs(t), []);
  const setSettings = useCallback((s: Partial<Settings>) => setSettingsState((p) => ({ ...p, ...s })), []);

  const value = useMemo<Ctx>(() => ({
    ready, txs, loans, setLoans, settings, rates, ratesMeta, t: dictionaries[settings.lang],
    addTx, updateTx, removeTx, replaceTxs, setSettings,
  }), [ready, txs, loans, settings, rates, ratesMeta, addTx, updateTx, removeTx, replaceTxs, setSettings]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
}
