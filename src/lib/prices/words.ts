import type { Bags, Sentiment } from './types';

/**
 * The team writes arrivals and comments as free text. These readers return a
 * value only when the words are clear. Otherwise they return null and the site
 * shows the original words.
 */

/** 50,000 or 1,00,000 or 4000. Not 70,0000 and not 50.000. */
const bagCount = /^(?:\d{1,3}(?:,\d{2})*,\d{3}|\d+)$/;
const nothing = /^(?:nil|zero|no (?:new )?(?:bags )?arrivals)$/i;
const noKind = (part: string) => /^no (?:new )?ac arrivals$/i.test(part);

export function readBags(text: string | null): Bags | null {
  if (!text) return null;
  const out: Bags = [];
  for (const raw of text.split(/\s*&\s*/)) {
    const part = raw.trim();
    if (nothing.test(part)) {
      out.push({ kind: /new/i.test(part) ? 'new' : 'any', bags: 0 });
      continue;
    }
    if (noKind(part)) {
      out.push({ kind: 'cold', bags: 0 });
      continue;
    }
    const m = part.match(/^([\d,.]+)\s*(.*)$/);
    if (!m || !bagCount.test(m[1]!)) return null;
    // Only plain arrivals count. "Balance stock" or "for sale" is something else.
    const words = m[2]!.replace(/\b(?:bags|arr?ivals?|stock arrivals)\b/gi, '').replace(/acarrivals/i, 'AC').trim();
    const kind = words === '' ? 'any' : /^new$/i.test(words) ? 'new' : /^ac$/i.test(words) ? 'cold' : null;
    if (!kind) return null;
    out.push({ kind, bags: Number(m[1]!.replace(/,/g, '')) });
  }
  return new Set(out.map((b) => b.kind)).size === out.length ? out : null;
}

const firm = /\b(?:speed|tight|rising|raising|raise|strong|bullish|firm)\b/i;
const weak = /\b(?:slow|(?<!lock-?\s?)down|weak|falling|dull)\b/i;
const steady = /\b(?:steady|stable)\b/i;
/** Words that mean the comment treats varieties or grades differently, or qualifies itself. */
const split = /\b(?:others?|except|but|medium|deluxe|best|qualit(?:y|ies)|teja|s-?17|s-?10|sannam|s4|334|341|b[ay]*dy?gi|dd|armoor|fatki|non-ac|ac)\b/i;

export function readSentiment(text: string | null): Sentiment | null {
  if (!text || split.test(text)) return null;
  const found: Sentiment[] = [];
  if (firm.test(text)) found.push('Firm');
  if (steady.test(text)) found.push('Steady');
  if (weak.test(text)) found.push('Weak');
  return found.length === 1 ? found[0]! : null;
}

export const saysClosed = (...texts: (string | null)[]) =>
  texts.some((t) => t && /\b(?:closed|holiday|re-?opens?|lock-?\s?down)\b/i.test(t));

/**
 * A time from an optional "Published at" column: "11:40", "11:40 AM" or
 * "12/28/2026 11:40:00". Read as Indian time on the market date.
 */
export function readPublishedAt(marketDate: string, text: string | undefined): string | null {
  const m = text?.trim().match(/(?:^|\s)(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?\.?m?\.?$/i);
  if (!m) return null;
  let hour = Number(m[1]);
  const half = m[3]?.toLowerCase();
  if (half && (hour < 1 || hour > 12)) return null;
  if (half) hour = (hour % 12) + (half === 'p' ? 12 : 0);
  if (hour > 23 || Number(m[2]) > 59) return null;
  return `${marketDate}T${String(hour).padStart(2, '0')}:${m[2]}:00+05:30`;
}
