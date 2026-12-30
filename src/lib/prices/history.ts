import { mainVarietyIds } from './board';
import { daysBetween } from './clock';
import type { MarketDay } from './types';

/** Figures for the articles. Everything is worked out from the rate sheet, so nothing is typed in by hand. */

const deluxe = (day: MarketDay, id: string) => day.rows.find((r) => r.varietyId === id && r.grade === 'Deluxe')?.max ?? null;

export interface YearRange {
  year: number;
  low: number;
  high: number;
  /** Half the market days were above it and half below. */
  middle: number;
}

/** Lowest, highest and middle Deluxe price of one variety in each year. */
export function yearRanges(days: MarketDay[], id: string): YearRange[] {
  const years = new Map<number, number[]>();
  for (const day of days) {
    const price = deluxe(day, id);
    if (price === null) continue;
    const year = Number(day.marketDate.slice(0, 4));
    years.set(year, [...(years.get(year) ?? []), price]);
  }
  return [...years].map(([year, prices]) => {
    const sorted = [...prices].sort((a, b) => a - b);
    const half = sorted.length >> 1;
    const middle = sorted.length % 2 ? sorted[half]! : (sorted[half - 1]! + sorted[half]!) / 2;
    return { year, low: sorted[0]!, high: sorted.at(-1)!, middle };
  });
}

export interface Closing {
  year: number;
  lastRates: string;
  firstRates: string;
  days: number;
  /** Deluxe before and after, for each main variety that was quoted on both days. */
  prices: { id: string; before: number; after: number }[];
}

/** The summer closing of each year: a gap of 25 days or more that starts in April or May. */
export function summerClosings(days: MarketDay[], since = 2022): Closing[] {
  return days.flatMap((after, i) => {
    const before = days[i - 1];
    if (!before) return [];
    const [year, month] = before.marketDate.split('-').map(Number) as [number, number];
    const gap = daysBetween(before.marketDate, after.marketDate);
    if (year < since || gap < 25 || month < 4 || month > 5) return [];
    const prices = mainVarietyIds.flatMap((id) => {
      const [from, to] = [deluxe(before, id), deluxe(after, id)];
      return from !== null && to !== null ? [{ id, before: from, after: to }] : [];
    });
    return [{ year, lastRates: before.marketDate, firstRates: after.marketDate, days: gap, prices }];
  });
}

/** How often the price after a closing was higher, the same or lower. */
export function closingTally(closings: Closing[]) {
  const all = closings.flatMap((c) => c.prices);
  return {
    all: all.length,
    higher: all.filter((p) => p.after > p.before).length,
    same: all.filter((p) => p.after === p.before).length,
    lower: all.filter((p) => p.after < p.before).length,
  };
}
