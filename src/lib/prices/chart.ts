import type { PriceSeries } from './board';
import { addDays, daysBetween } from './clock';
import { type Copy, copy } from './copy';
import { dateParts } from './format';

/** Chart geometry. Kept apart from the drawing so it can be tested. */

export const periods = [
  { id: 'week', days: 7, label: '1 week' },
  { id: 'month', days: 30, label: '1 month' },
  { id: 'quarter', days: 91, label: '3 months' },
  { id: 'year', days: 365, label: '1 year' },
] as const;
export type Period = (typeof periods)[number];

export interface Point {
  date: string;
  /** Whole days from the left edge. Each market day fills the space from `day` to `day + 1`. */
  day: number;
  low: number;
  high: number;
}

/** Market days of one line in the period that ends on the last market day. */
export function pointsFor(series: PriceSeries, id: string, days: number): Point[] {
  const last = series.dates.at(-1);
  const values = series.lines[id];
  if (!last || !values) return [];
  const start = addDays(last, 1 - days);
  return series.dates.flatMap((date, i) => {
    const day = daysBetween(start, date);
    const value = values[i];
    return day >= 0 && value ? [{ date, day, low: value[0], high: value[1] }] : [];
  });
}

/** Splits points wherever a calendar day is missing. Nothing is ever drawn across a gap. */
export function runsOf(points: Point[]): Point[][] {
  const runs: Point[][] = [];
  for (const point of points) {
    const run = runs.at(-1);
    if (run && run.at(-1)!.day + 1 === point.day) run.push(point);
    else runs.push([point]);
  }
  return runs;
}

const middle = (p: Point) => (p.low + p.high) / 2;

/** One closed shape per run: along the highs, then back along the lows. */
export const bandPath = (runs: Point[][], y: (price: number) => number) =>
  runs
    .map((run) => {
      const top = run.map((p) => `L${p.day} ${y(p.high)}H${p.day + 1}`).join('');
      const bottom = [...run]
        .reverse()
        .map((p) => `L${p.day + 1} ${y(p.low)}H${p.day}`)
        .join('');
      return `M${top.slice(1)}${bottom}Z`;
    })
    .join('');

/** The middle of each day's range. One stroke per run. */
export const middlePath = (runs: Point[][], y: (price: number) => number) =>
  runs.map((run) => `M${run.map((p) => `L${p.day} ${y(middle(p))}H${p.day + 1}`).join('').slice(1)}`).join('');

export interface DateTick {
  /** Days from the left edge. */
  day: number;
  label: string;
  /** Hidden on narrow screens. */
  minor: boolean;
}

export function dateTicks(last: string, days: number, words: Copy = copy.en): DateTick[] {
  const short = words.format.shortDate;
  const start = addDays(last, 1 - days);
  const all = Array.from({ length: days }, (_, day) => ({ day, date: addDays(start, day) }));
  if (days <= 7) {
    return all.map(({ day, date }, i) => {
      const { d } = dateParts(date);
      return { day, label: i === 0 || d === 1 ? short(date) : String(d), minor: false };
    });
  }
  if (days <= 31) {
    return all
      .filter(({ day }) => (days - 1 - day) % 7 === 0)
      .map(({ day, date }, i) => ({ day, label: short(date), minor: i % 2 === 1 }));
  }
  return all
    .filter(({ date, day }) => dateParts(date).d === 1 && day < days - 6)
    .map(({ day, date }, i) => {
      const { m, y } = dateParts(date);
      const name = short(date).replace(/^1 /, '');
      return { day, label: days > 100 && m === 1 ? `${name} ${y}` : name, minor: days > 100 && i % 2 === 1 };
    });
}

/** The market day closest to a position on the chart. */
export function nearest(points: Point[], day: number): number {
  let best = 0;
  points.forEach((p, i) => {
    if (Math.abs(p.day + 0.5 - day) < Math.abs(points[best]!.day + 0.5 - day)) best = i;
  });
  return best;
}
