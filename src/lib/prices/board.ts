import { addDays } from './clock';
import { type Copy, copy } from './copy';
import type { Bags, Grade, MarketDay, Sentiment } from './types';

/** The five varieties with their own page, in the order the site lists them. */
export const mainVarietyIds = ['teja-s17', '334-sannam', '341', 'byadgi', 'devanur-deluxe'] as const;
export const otherIds = ['armoor', 'no-5', 'teja-fatki', '334-fatki', 'seed-variety'];
/** The fatki line that belongs to a variety. */
export const fatkiOf: Record<string, string> = { 'teja-s17': 'teja-fatki', '334-sannam': '334-fatki' };

export type Change =
  /** Same prices as the previous market day. `since` is the first day they were set. */
  | { kind: 'same'; since: string }
  /** Every grade that moved went the same way, by between `least` and `most`. */
  | { kind: 'up' | 'down'; least: number; most: number }
  /** Some grades rose and some fell. */
  | { kind: 'mixed' };

export interface GradePrice {
  grade: Grade;
  price: number;
  /** Rupees since the previous market day. Null when there is nothing to compare with. */
  move: number | null;
}

export interface BoardLine {
  id: string;
  name: string;
  grades: GradePrice[];
  low: number;
  high: number;
  /** Null when there is no earlier market day to compare with. */
  change: Change | null;
}

/** A line the sheet has priced before, but not on this day. */
export interface UnquotedLine {
  id: string;
  name: string;
  lastQuoted: string;
}

export interface Board {
  marketDate: string;
  previousDate: string | null;
  nextDate: string | null;
  publishedAt: string | null;
  source: string;
  arrivals: string | null;
  bags: Bags | null;
  note: string | null;
  sentiment: Sentiment | null;
  correctedFrom: string | null;
  isSample: boolean;
  main: BoardLine[];
  others: BoardLine[];
  unquoted: UnquotedLine[];
}

function gradesOf(day: MarketDay | undefined, id: string) {
  return (day?.rows ?? []).flatMap((r) => (r.varietyId === id && r.grade ? [{ grade: r.grade, price: r.max }] : []));
}

const same = (a: { price: number }[], b: { price: number }[]) =>
  a.length === b.length && a.every((g, i) => g.price === b[i]?.price);

function changeOf(days: MarketDay[], at: number, id: string): Change | null {
  const now = gradesOf(days[at], id);
  const before = gradesOf(days[at - 1], id);
  if (!before.length || before.length !== now.length) return null;
  if (same(now, before)) {
    let i = at;
    while (i > 0 && same(now, gradesOf(days[i - 1], id))) i--;
    return { kind: 'same', since: days[i]!.marketDate };
  }
  const moves = now.map((g, i) => g.price - before[i]!.price).filter((m) => m !== 0);
  const sizes = moves.map(Math.abs);
  const range = { least: Math.min(...sizes), most: Math.max(...sizes) };
  if (moves.every((m) => m > 0)) return { kind: 'up', ...range };
  if (moves.every((m) => m < 0)) return { kind: 'down', ...range };
  return { kind: 'mixed' };
}

/** The board for one market day. `days` must be in date order. */
export function boardAt(days: MarketDay[], at = days.length - 1): Board {
  const day = days[at];
  if (!day) throw new Error('No market day to show');
  const unquoted: UnquotedLine[] = [];
  const line = (id: string): BoardLine[] => {
    const name = copy.en.names[id] ?? id;
    const grades = gradesOf(day, id);
    if (!grades.length) {
      for (let i = at - 1; i >= 0; i--) {
        if (days[i]!.rows.some((r) => r.varietyId === id)) {
          unquoted.push({ id, name, lastQuoted: days[i]!.marketDate });
          break;
        }
      }
      return [];
    }
    const before = gradesOf(days[at - 1], id);
    const prices = grades.map((g) => g.price);
    return [
      {
        id,
        name,
        grades: grades.map((g) => {
          const was = before.find((b) => b.grade === g.grade)?.price;
          return { ...g, move: was === undefined ? null : g.price - was };
        }),
        low: Math.min(...prices),
        high: Math.max(...prices),
        change: changeOf(days, at, id),
      },
    ];
  };
  return {
    marketDate: day.marketDate,
    previousDate: days[at - 1]?.marketDate ?? null,
    nextDate: days[at + 1]?.marketDate ?? null,
    publishedAt: day.publishedAt,
    source: day.source,
    arrivals: day.arrivals,
    bags: day.bags,
    note: day.note,
    sentiment: day.sentiment,
    correctedFrom: day.correctedFrom,
    isSample: day.isSample,
    main: mainVarietyIds.flatMap(line),
    others: otherIds.flatMap(line),
    unquoted,
  };
}

/** Direction in words, never by colour: a rise is good for a farmer and bad for a buyer. */
export const changeWords = (change: Change | null, words: Copy = copy.en) => (change ? words.change(change) : null);

/** Round steps that split a price range into at most four parts. */
export function niceTicks(low: number, high: number): number[] {
  const steps = [100, 200, 250, 500, 1000, 2000, 2500, 4000, 5000, 10000, 20000];
  const step = steps.find((s) => Math.ceil(high / s) - Math.floor(low / s) <= 4) ?? 50000;
  const start = Math.floor(low / step) * step;
  const end = Math.max(Math.ceil(high / step) * step, start + step);
  return Array.from({ length: (end - start) / step + 1 }, (_, i) => start + i * step);
}

/** A shared scale for the range bars. */
export function scaleFor(lines: { low: number; high: number }[]) {
  const ticks = niceTicks(Math.min(...lines.map((l) => l.low)), Math.max(...lines.map((l) => l.high)));
  const [start, end] = [ticks[0]!, ticks.at(-1)!];
  return { ticks, at: (price: number) => ((price - start) / (end - start)) * 100 };
}
export type Scale = ReturnType<typeof scaleFor>;

/** Lowest and highest price of each line on each market day, for the trend lines and charts. */
export interface PriceSeries {
  /** Market days, oldest first. */
  dates: string[];
  lines: Record<string, ([low: number, high: number] | null)[]>;
}

/** The last year up to and including one market day. */
export function seriesUntil(days: MarketDay[], at = days.length - 1, span = 365): PriceSeries {
  const last = days[at]?.marketDate;
  if (!last) return { dates: [], lines: {} };
  const from = addDays(last, 1 - span);
  const used = days.slice(0, at + 1).filter((d) => d.marketDate >= from);
  const lines: PriceSeries['lines'] = {};
  for (const id of [...mainVarietyIds, ...otherIds]) {
    const values = used.map((d): [number, number] | null => {
      const prices = gradesOf(d, id).map((g) => g.price);
      return prices.length ? [Math.min(...prices), Math.max(...prices)] : null;
    });
    if (values.some(Boolean)) lines[id] = values;
  }
  return { dates: used.map((d) => d.marketDate), lines };
}

export interface DayUpdate {
  marketDate: string;
  headline: string;
  text: string;
}

/** Arrivals and comment exactly as the team wrote them, for example "On the sheet: 50,000 New Arrivals, Market Steady." */
export function sheetWords(board: Pick<Board, 'arrivals' | 'note'>): string {
  const words = [board.arrivals, board.note].filter(Boolean).join(', ');
  return words ? `On the sheet: ${words.replace(/\.$/, '')}.` : '';
}

const counting = ['no', 'one', 'two', 'three', 'four', 'five'];

/** A daily update written only from that day's numbers and the sheet's own words. */
export function updateFor(board: Board): DayUpdate {
  const { joinWords, rupees, shortDate } = copy.en.format;
  const pick = (kind: Change['kind']) => board.main.filter((l) => l.change?.kind === kind);
  const [up, down, mixed] = [pick('up'), pick('down'), pick('mixed')];
  const moved = [...up, ...down, ...mixed];
  const group = (lines: BoardLine[], word: string) => {
    if (!lines.length) return [];
    const first = lines[0]!;
    if (lines.length === 1) return [word ? `${first.name} ${changeWords(first.change)!.toLowerCase()}` : `${first.name} mixed`];
    if (lines.length === 2) return [`${joinWords(lines.map((l) => l.name))} ${word || 'mixed'}`];
    if (lines.length === board.main.length) return [`All ${counting[lines.length]} varieties ${word || 'mixed'}`];
    return [`${counting[lines.length]} varieties ${word || 'mixed'}`];
  };
  const first = !board.previousDate;
  const headline = moved.length
    ? [...group(up, 'up'), ...group(down, 'down'), ...group(mixed, '')].join(', ')
    : first
      ? 'The first day on the sheet'
      : 'All five varieties hold their price';

  const mover = latestMover(board.main);
  const detail = moved.length
    ? moved.map((l) => `${l.name}: ${changeWords(l.change)!.toLowerCase()}, now ${rupees(l.low)} to ${rupees(l.high)}.`)
    : first
      ? []
      : [
          `No rate has moved since the last market day, ${shortDate(board.previousDate!)}.`,
          mover?.change?.kind === 'same' ? `The last to move was ${mover.name}, on ${shortDate(mover.change.since)}.` : '',
        ];
  return {
    marketDate: board.marketDate,
    headline: headline.charAt(0).toUpperCase() + headline.slice(1),
    text: [...detail, sheetWords(board)].filter(Boolean).join(' '),
  };
}

function latestMover(lines: BoardLine[]): BoardLine | undefined {
  return [...lines].sort((a, b) =>
    (b.change?.kind === 'same' ? b.change.since : '').localeCompare(a.change?.kind === 'same' ? a.change.since : ''),
  )[0];
}

/** The most recent days on which a main variety changed price, newest first. */
export function recentMoves(days: MarketDay[], count: number, before = days.length): DayUpdate[] {
  const updates: DayUpdate[] = [];
  for (let i = before - 1; i > 0 && updates.length < count; i--) {
    const board = boardAt(days, i);
    if (board.main.some((l) => l.change && l.change.kind !== 'same')) updates.push(updateFor(board));
  }
  return updates;
}

/** The latest day, then the most recent earlier days on which a price moved. */
export const recentUpdates = (days: MarketDay[], count = 4): DayUpdate[] => [
  updateFor(boardAt(days)),
  ...recentMoves(days, count - 1, days.length - 1),
];
