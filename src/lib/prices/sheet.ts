import corrections from '../../../content/prices/corrections.json';
import { type Grade, gradeNames, type MarketDay, marketDaySchema, type PriceRow, priceRowSchema } from './types';
import { readBags, readPublishedAt, readSentiment, saysClosed } from './words';

/** Reads the three tabs of the team's rate sheet, as CSV, into market days. */

export interface SheetTabs {
  prices: string;
  arrivals: string;
  fatki: string;
}
export const tabNames = ['prices', 'arrivals', 'fatki'] as const;

export interface PriceHistory {
  /** Days with prices, oldest first. */
  days: MarketDay[];
  /** Days on the sheet without prices: closures, and days with arrivals only. */
  quiet: MarketDay[];
}

/** Column names on the sheet, before the grade. */
const lineByColumn: Record<string, string> = {
  teja: 'teja-s17',
  '334/sannam': '334-sannam',
  byadgi: 'byadgi',
  '341': '341',
  dd: 'devanur-deluxe',
  armoor: 'armoor',
  'no 5': 'no-5',
  'teja fatki': 'teja-fatki',
  '334/s10 fatki': '334-fatki',
  'seed variety': 'seed-variety',
};
const requiredLines = ['teja-s17', '334-sannam', 'byadgi', '341', 'devanur-deluxe'];

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

/** The sheet writes 12/28/2026. Returns null for anything else. */
export function sheetDate(text: string | undefined): string | null {
  const m = text?.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const [month, day, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return check.toISOString().slice(0, 10);
}

interface Tab {
  header: string[];
  rows: Map<string, { cells: string[]; correctedFrom: string | null }>;
}

function readTab(name: (typeof tabNames)[number], csv: string): Tab {
  const [header = [], ...body] = parseCsv(csv);
  const rows: Tab['rows'] = new Map();
  for (const cells of body) {
    const written = cells[0]?.trim();
    const fix = corrections.dates.find((d) => d.written === written && d.tabs.includes(name));
    const date = fix?.readAs ?? sheetDate(written);
    if (date) rows.set(date, { cells, correctedFrom: fix ? fix.written : null });
  }
  return { header: header.map((h) => h.trim()), rows };
}

const fatkiLines = ['teja-fatki', '334-fatki', 'seed-variety'];

interface PriceColumn {
  at: number;
  varietyId: string;
  grade: Grade;
}

/** Finds price columns by name, so a new or moved column can never shift prices onto another variety. */
function priceColumns(header: string[]): PriceColumn[] {
  return header.flatMap((text, at) => {
    // "Medum" is how some columns are spelled on the sheet.
    const m = text.match(/^(.+?)\s+(Medi?um Best|Medi?um|Best|Deluxe)$/i);
    const varietyId = m && lineByColumn[m[1]!.toLowerCase().replace(/^no\.?\s*5$/, 'no 5')];
    if (!m || !varietyId) return [];
    const word = m[2]!.toLowerCase().replace('medum', 'medium');
    const grade = ({ medium: 'Medium', 'medium best': 'Medium Best', best: 'Best', deluxe: 'Deluxe' } as const)[word];
    return grade ? [{ at, varietyId, grade }] : [];
  });
}

/** Google answers a wrong tab name with a different tab, so the headings are checked before anything is read. */
function check(tabs: Record<(typeof tabNames)[number], Tab>, columns: PriceColumn[], fatki: PriceColumn[]) {
  // A missing grade would quietly turn "minimum" into the price of another grade.
  const missing = (found: PriceColumn[], ids: string[], grades: readonly Grade[]) =>
    ids.flatMap((id) =>
      grades.filter((grade) => !found.some((c) => c.varietyId === id && c.grade === grade)).map((grade) => `${id} ${grade}`),
    );
  const lost = missing(columns, requiredLines, gradeNames);
  if (lost.length) throw new Error(`The price tab has no columns for: ${lost.join(', ')}`);
  if (!/^arrivals/i.test(tabs.arrivals.header[1] ?? '')) throw new Error('The arrivals tab has no Arrivals column');
  const lostFatki = missing(fatki, fatkiLines, ['Medium', 'Best']);
  if (lostFatki.length) throw new Error(`The fatki tab has no columns for: ${lostFatki.join(', ')}`);
}

function readRows(cells: string[] | undefined, columns: PriceColumn[], form: PriceRow['form']): PriceRow[] {
  return columns.flatMap(({ at, varietyId, grade }) => {
    const price = Number((cells?.[at] ?? '').replace(/,/g, ''));
    const row = priceRowSchema.safeParse({ varietyId, form, grade, min: price, max: price });
    return row.success ? [row.data] : [];
  });
}

const words = (text: string | undefined) => text?.replace(/\s+/g, ' ').trim() || null;

export function readSheet(csv: SheetTabs): PriceHistory {
  const tabs = {
    prices: readTab('prices', csv.prices),
    arrivals: readTab('arrivals', csv.arrivals),
    fatki: readTab('fatki', csv.fatki),
  };
  // Each tab gives only its own kind of line, so one tab can never stand in for the other.
  const isFatki = (c: PriceColumn) => fatkiLines.includes(c.varietyId);
  const columns = priceColumns(tabs.prices.header).filter((c) => !isFatki(c));
  const fatki = priceColumns(tabs.fatki.header).filter(isFatki);
  check(tabs, columns, fatki);
  const publishedAt = tabs.arrivals.header.findIndex((h) => /^published/i.test(h));

  const all = [...new Set([...tabs.prices.rows.keys(), ...tabs.arrivals.rows.keys()])].sort().map((marketDate) => {
    const price = tabs.prices.rows.get(marketDate);
    const day = tabs.arrivals.rows.get(marketDate);
    const arrivals = words(day?.cells[1]);
    const note = words(day?.cells[2]);
    const main = readRows(price?.cells, columns, null);
    return marketDaySchema.parse({
      marketDate,
      publishedAt: publishedAt > 0 ? readPublishedAt(marketDate, day?.cells[publishedAt]) : null,
      source: 'Guntur Mirchi daily rate sheet',
      arrivals,
      bags: readBags(arrivals),
      note,
      sentiment: readSentiment(note),
      closed: !main.length && saysClosed(arrivals, note),
      correctedFrom: price?.correctedFrom ?? day?.correctedFrom ?? null,
      rows: main.length ? [...main, ...readRows(tabs.fatki.rows.get(marketDate)?.cells, fatki, 'fatki')] : [],
      isSample: false,
    });
  });
  return { days: all.filter((d) => d.rows.length), quiet: all.filter((d) => !d.rows.length) };
}
