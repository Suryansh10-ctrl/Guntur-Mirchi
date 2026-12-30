import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { unstable_cache } from 'next/cache';
import { cache } from 'react';
import { boardAt, recentUpdates } from './board';
import { type PriceHistory, readSheet, type SheetTabs, tabNames } from './sheet';

/**
 * The only file that knows where prices come from: the Google Sheet the team
 * fills in every market day. It is read on the server, without a key.
 *
 * - The sheet is checked again at most every 10 minutes.
 * - If Google does not answer, or the columns are not the ones we know, the
 *   last good copy stays in use and the board says so.
 * - If there has never been a good copy, content/prices/archive is used. It was
 *   saved from the same sheet on 30 Dec 2026.
 */
const sheetUrl =
  process.env.PRICES_SHEET_URL ??
  'https://docs.google.com/spreadsheets/d/1dwhlEIQ_H0NcAIT-SSg1sM_ZpsT2KZNUvc2fqWI9lYU/gviz/tq';
const sheetTab = { prices: 'Consolidated Prices', arrivals: 'Daily Snapshot', fatki: 'Fatki Table' };
const recheckSeconds = Number(process.env.PRICES_RECHECK_SECONDS ?? 600);
const archiveSavedAt = '2026-12-30T14:07:00+05:30';

interface Copy {
  tabs: SheetTabs;
  readAt: string;
}

async function download(tab: string): Promise<string> {
  const url = `${sheetUrl}?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`The rate sheet answered ${response.status} for "${tab}"`);
  return response.text();
}

/** Throws on any problem. Next.js then keeps serving the last copy that worked. */
const sheetCopy = unstable_cache(
  async (): Promise<Copy> => {
    const [prices, arrivals, fatki] = await Promise.all([
      download(sheetTab.prices),
      download(sheetTab.arrivals),
      download(sheetTab.fatki),
    ]);
    const tabs = { prices, arrivals, fatki };
    if (!readSheet(tabs).days.length) throw new Error('The rate sheet has no prices');
    return { tabs, readAt: new Date().toISOString() };
  },
  ['rate-sheet-v1', sheetUrl],
  { revalidate: recheckSeconds, tags: ['prices'] },
);

function archiveCopy(): Copy {
  const read = (tab: string) => readFileSync(path.join(process.cwd(), 'content/prices/archive', `${tab}.csv`), 'utf8');
  const [prices, arrivals, fatki] = tabNames.map(read) as [string, string, string];
  return { tabs: { prices, arrivals, fatki }, readAt: archiveSavedAt };
}

export interface PriceBook extends PriceHistory {
  /** When this copy of the sheet was read. */
  readAt: string;
  /** False when the last attempt to read the sheet failed. */
  connected: boolean;
}

let parsed: { readAt: string; history: PriceHistory } | undefined;

export const priceBook = cache(async (): Promise<PriceBook> => {
  const copy = await sheetCopy().catch((error: unknown) => {
    console.error('Rate sheet not available, using the saved archive.', error);
    return archiveCopy();
  });
  if (parsed?.readAt !== copy.readAt) parsed = { readAt: copy.readAt, history: readSheet(copy.tabs) };
  const { history } = parsed;
  if (process.env.NODE_ENV === 'production' && history.days.some((d) => d.isSample)) {
    throw new Error('Sample prices must never reach a production build');
  }
  // A copy older than the recheck time means the recheck failed.
  const age = Date.now() - Date.parse(copy.readAt);
  return { ...history, readAt: copy.readAt, connected: age < (recheckSeconds + 60) * 1000 };
});

/** The sheet's words when it says the market closed after the last day with rates. */
export function closureAfter({ days, quiet }: PriceHistory): string | null {
  const last = quiet.at(-1);
  if (!last?.closed || last.marketDate <= (days.at(-1)?.marketDate ?? '')) return null;
  return last.note ?? last.arrivals;
}

export const latestBoard = cache(async () => boardAt((await priceBook()).days));
export const latestUpdates = cache(async () => recentUpdates((await priceBook()).days));
