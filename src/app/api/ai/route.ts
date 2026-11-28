import { NextResponse } from 'next/server';
import { buildPrompt, callGemini, DEFAULT_MODEL, localAnalysis } from '@/lib/gemini';
import type { Summary } from '@/lib/analytics';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 20000) return NextResponse.json({ error: 'payload too large' }, { status: 413 });
  let body: { mode?: string; question?: string; summary?: Summary; lang?: string };
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: 'invalid json' }, { status: 400 }); }
  const { mode, summary } = body;
  const lang = body.lang === 'en' ? 'en' : 'ru';
  if ((mode !== 'insights' && mode !== 'chat') || !summary || typeof summary !== 'object' || !summary.totals) {
    return NextResponse.json({ error: 'invalid input' }, { status: 400 });
  }
  const question = typeof body.question === 'string' ? body.question.slice(0, 500) : undefined;
  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const text = await callGemini(buildPrompt(mode, summary, lang, question), key, process.env.GEMINI_MODEL || DEFAULT_MODEL);
      return NextResponse.json({ text, source: 'gemini' });
    } catch { /* fall through to local */ }
  }
  return NextResponse.json({ text: localAnalysis(summary, lang), source: 'local' });
}
