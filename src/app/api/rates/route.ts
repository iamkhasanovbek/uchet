import { NextResponse } from 'next/server';
import { FALLBACK_RATES } from '@/lib/currency';

export const revalidate = 3600;

export async function GET() {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error('bad status');
    const d = await res.json();
    const r = d?.rates;
    if (!r?.UZS || !r?.RUB || !r?.EUR) throw new Error('bad payload');
    return NextResponse.json({ base: 'USD', rates: { USD: 1, UZS: r.UZS, RUB: r.RUB, EUR: r.EUR }, updated: d.time_last_update_utc ?? null, source: 'open.er-api.com' });
  } catch {
    return NextResponse.json({ base: 'USD', rates: FALLBACK_RATES, updated: null, source: 'fallback' });
  }
}
