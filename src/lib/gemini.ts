import type { Summary } from './analytics';

export const DEFAULT_MODEL = 'gemini-3.1-flash-lite';

export function buildPrompt(mode: 'insights' | 'chat', summary: Summary, lang: 'ru' | 'en', question?: string): string {
  const language = lang === 'ru' ? 'русском' : 'English';
  const role = `You are a financial analyst for a small business / sole proprietor. Answer in ${language}. Be concise (max ~180 words), use short bullet points, point out anomalies and give 2-3 concrete recommendations. Do not invent numbers that are not in the data. Amounts are in ${summary.currency}.`;
  const task = mode === 'insights' ? 'Task: produce key insights, anomalies and recommendations for this data.' : `User question: ${question ?? ''}`;
  return `${role}\n\nData summary (JSON):\n${JSON.stringify(summary)}\n\n${task}`;
}

export async function callGemini(prompt: string, apiKey: string, model = DEFAULT_MODEL): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 700 } }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('');
  if (!text) throw new Error('Gemini empty response');
  return text;
}

export function localAnalysis(summary: Summary, lang: 'ru' | 'en'): string {
  const { totals, topExpenses, months, currency } = summary;
  const fmt = (n: number) => `${new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { maximumFractionDigits: 0 }).format(n)} ${currency}`;
  const margin = totals.income > 0 ? (totals.profit / totals.income) * 100 : 0;
  const lines: string[] = [];
  const ru = lang === 'ru';
  lines.push(ru ? `• Доход: ${fmt(totals.income)}, расход: ${fmt(totals.expense)}, прибыль: ${fmt(totals.profit)} (маржа ${margin.toFixed(1)}%).`
    : `• Income: ${fmt(totals.income)}, expenses: ${fmt(totals.expense)}, profit: ${fmt(totals.profit)} (margin ${margin.toFixed(1)}%).`);
  if (topExpenses[0] && totals.expense > 0) {
    const share = (topExpenses[0].total / totals.expense) * 100;
    lines.push(ru ? `• Крупнейшая статья расходов — «${topExpenses[0].category}» (${share.toFixed(0)}% всех расходов).`
      : `• Largest expense category is “${topExpenses[0].category}” (${share.toFixed(0)}% of expenses).`);
  }
  if (months.length >= 2) {
    const last = months[months.length - 1], prev = months[months.length - 2];
    if (prev.expense > 0) {
      const ch = ((last.expense - prev.expense) / prev.expense) * 100;
      lines.push(ru ? `• Расходы за последний месяц ${ch >= 0 ? 'выросли' : 'снизились'} на ${Math.abs(ch).toFixed(0)}% к предыдущему.`
        : `• Expenses last month ${ch >= 0 ? 'rose' : 'fell'} ${Math.abs(ch).toFixed(0)}% vs the previous month.`);
    }
  }
  lines.push(margin < 15
    ? (ru ? '• Рекомендация: маржа низкая — пересмотрите крупнейшие расходы и цены.' : '• Recommendation: margin is low — review the largest costs and pricing.')
    : (ru ? '• Рекомендация: маржа здоровая — рассмотрите резерв на налоги и развитие.' : '• Recommendation: margin is healthy — consider a tax reserve and growth investment.'));
  return lines.join('\n');
}
