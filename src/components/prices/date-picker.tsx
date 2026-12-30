'use client';

import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { ArrowIcon, ChevronIcon, CloseIcon } from '@/components/icons';
import { addDays } from '@/lib/prices/clock';
import type { Copy } from '@/lib/prices/copy';
import { months } from '@/lib/prices/format';

const pad = (n: number) => String(n).padStart(2, '0');
const step = 'flex size-12 items-center justify-center border border-current';

/** Moves between market days. Only days with prices can be chosen. */
export function DatePicker({
  date,
  previous,
  next,
  dates,
  words,
  opening,
  onOpen,
}: {
  date: string;
  previous: string | null;
  next: string | null;
  /** Every market day, oldest first. */
  dates: string[];
  words: Copy;
  /** The day that is being loaded, while the board still shows the last one. */
  opening: string | null;
  onOpen: (date: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [month, setMonth] = useState(date.slice(0, 7));
  const known = useMemo(() => new Set(dates), [dates]);
  const [first, last] = [dates[0]?.slice(0, 7) ?? month, dates.at(-1)?.slice(0, 7) ?? month];
  const [year, monthNumber] = month.split('-').map(Number) as [number, number];
  const years = Array.from({ length: Number(last.slice(0, 4)) - Number(first.slice(0, 4)) + 1 }, (_, i) => Number(last.slice(0, 4)) - i);

  const go = (to: string) => setMonth(to < first ? first : to > last ? last : to);
  const shift = (by: number) => {
    const at = new Date(Date.UTC(year, monthNumber - 1 + by, 1));
    go(at.toISOString().slice(0, 7));
  };

  const start = `${month}-01`;
  const length = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  // Weeks start on Monday.
  const lead = (new Date(`${start}T00:00:00Z`).getUTCDay() + 6) % 7;

  /** An ordinary link, so it can be opened in a new tab. A plain click keeps this board in view until the next is ready. */
  const dayLink = (to: string) => ({
    href: `/prices/${to}`,
    onNavigate: (event: { preventDefault: () => void }) => {
      event.preventDefault();
      onOpen(to);
    },
  });

  const arrow = (to: string | null, label: string, flip: boolean) =>
    to ? (
      <Link {...dayLink(to)} aria-label={`${label}, ${words.format.longDate(to)}`} className={step}>
        <ArrowIcon className={flip ? 'size-5 rotate-180' : 'size-5'} />
      </Link>
    ) : (
      <span className={`${step} opacity-35`} aria-hidden="true">
        <ArrowIcon className={flip ? 'size-5 rotate-180' : 'size-5'} />
      </span>
    );

  return (
    <div className="flex max-md:w-full">
      {arrow(previous, words.previousDay, true)}
      <button
        type="button"
        aria-haspopup="dialog"
        data-date-button
        onClick={() => {
          setMonth(date.slice(0, 7));
          dialog.current?.showModal();
        }}
        className="-mx-px flex min-h-12 min-w-[13.25rem] lg:min-w-[15.5rem] cursor-pointer items-center justify-between gap-4 border border-current px-4 font-medium max-md:min-w-0 max-md:flex-1"
      >
        <span className="cap" aria-live="polite">
          {opening ? (
            words.opening(opening)
          ) : (
            <>
              <span className="sr-only">{words.chooseDate}. </span>
              {words.format.longDate(date)}
            </>
          )}
        </span>
        <ChevronIcon className="size-5" />
      </button>
      {arrow(next, words.nextDay, false)}

      <dialog
        ref={dialog}
        aria-label={words.chooseDate}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest('a')) dialog.current?.close();
        }}
        className="m-auto w-[min(26rem,100vw-1rem)] bg-paper text-soil backdrop:bg-soil/70"
      >
        <div className="p-3 pb-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="type-name">{words.chooseDate}</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="-mr-2 flex size-11 cursor-pointer items-center justify-center"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-[2.75rem_1fr_auto_2.75rem] items-center gap-2">
            <button
              type="button"
              aria-label="Previous month"
              disabled={month <= first}
              onClick={() => shift(-1)}
              className="flex size-11 cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-35"
            >
              <ArrowIcon className="size-5 rotate-180" />
            </button>
            <label className="relative">
              <span className="sr-only">Month</span>
              <select
                value={monthNumber}
                onChange={(e) => go(`${year}-${pad(Number(e.target.value))}`)}
                className="field min-h-11 pr-6"
              >
                {months.map((_, i) => {
                  const value = `${year}-${pad(i + 1)}`;
                  return (
                    <option key={value} value={i + 1} disabled={value < first || value > last}>
                      {words.format.longDate(`${value}-01`).split(' ')[1]}
                    </option>
                  );
                })}
              </select>
              <ChevronIcon className="pointer-events-none absolute top-3 right-0 size-5" />
            </label>
            <label className="relative">
              <span className="sr-only">Year</span>
              <select
                value={year}
                onChange={(e) => go(`${e.target.value}-${pad(monthNumber)}`)}
                className="field figures min-h-11 pr-7"
              >
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
              <ChevronIcon className="pointer-events-none absolute top-3 right-0 size-5" />
            </label>
            <button
              type="button"
              aria-label="Next month"
              disabled={month >= last}
              onClick={() => shift(1)}
              className="flex size-11 cursor-pointer items-center justify-center disabled:cursor-default disabled:opacity-35"
            >
              <ArrowIcon className="size-5" />
            </button>
          </div>
          <div aria-hidden="true" className="mt-4 grid grid-cols-7 border-b border-soil/25 pb-1 text-center type-small text-umber">
            {words.weekdays.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <ol className="figures mt-1 grid grid-cols-7">
            {Array.from({ length }, (_, i) => {
              const day = addDays(start, i);
              const place = i === 0 ? { gridColumnStart: lead + 1 } : undefined;
              const cell = 'flex h-12 items-center justify-center';
              return (
                <li key={day} style={place}>
                  {known.has(day) ? (
                    <Link
                      {...dayLink(day)}
                      prefetch={false}
                      aria-label={words.format.longDate(day)}
                      aria-current={day === date ? 'date' : undefined}
                      className={`${cell} font-medium hover:bg-husk aria-[current=date]:bg-chilli aria-[current=date]:text-husk`}
                    >
                      {i + 1}
                    </Link>
                  ) : (
                    <span className={`${cell} text-umber line-through decoration-umber/60`} aria-hidden="true">
                      {i + 1}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-3 px-1 type-small text-umber">{words.noRateDays}</p>
        </div>
      </dialog>
    </div>
  );
}
