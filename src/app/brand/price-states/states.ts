import type { BoardProps } from '@/components/prices/price-board';
import { boardAt, seriesUntil } from '@/lib/prices/board';
import type { PriceBook } from '@/lib/prices/source';

/**
 * Every state of the price board, for review. The prices are the real ones of
 * the last market day. Only the clock, the connection or one line is changed.
 */
export const states = {
  today: 'Updated today, with a publish time',
  recent: 'One or two days old',
  stale: 'Older than two days',
  closed: 'The sheet says the market is closed',
  unquoted: 'A variety without a price',
  offline: 'The sheet cannot be reached',
  loading: 'Another day is opening',
  empty: 'No data at all',
} as const;
export type State = keyof typeof states;

const plus = (iso: string, days: number) => {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export function propsFor(state: Exclude<State, 'empty'>, book: PriceBook): BoardProps {
  const last = book.days.at(-1)!;
  const days =
    state === 'unquoted'
      ? book.days.map((d) => (d === last ? { ...d, rows: d.rows.filter((r) => !/byadgi|teja-fatki/.test(r.varietyId)) } : d))
      : book.days;
  const board = boardAt(days);
  const day = plus(last.marketDate, { today: 0, stale: 4, closed: 3 }[state as string] ?? 2);
  return {
    board: state === 'today' ? { ...board, publishedAt: `${last.marketDate}T11:40:00+05:30` } : board,
    series: seriesUntil(days),
    dates: days.map((d) => d.marketDate),
    readAt: `${day}T12:10:00+05:30`,
    connected: state !== 'offline',
    renderedOn: day,
    today: day,
    closure: state === 'closed' ? 'Market closed' : null,
    opening: state === 'loading' ? '2026-12-10' : undefined,
  };
}
