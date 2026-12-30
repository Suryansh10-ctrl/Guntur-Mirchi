'use client';

import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { ChevronIcon } from '@/components/icons';
import { joinWords, longDate, rupees } from '@/lib/prices/format';
import { type Variety, varieties } from '@/lib/varieties';

export interface Rates {
  date: string;
  lines: Record<string, [low: number, high: number]>;
}

const rowsFor = (rates: Rates): { name: string; value: (v: Variety) => ReactNode }[] => [
  { name: 'Heat', value: (v) => <span className="figures">{v.heat}</span> },
  { name: 'Colour value', value: (v) => <span className="figures">{v.colour}</span> },
  { name: 'Colour of the pod', value: (v) => v.colourWord },
  { name: 'Skin', value: (v) => v.skin },
  { name: 'Grown in', value: (v) => v.grownIn },
  { name: 'Types and other names', value: (v) => (v.types.length ? joinWords(v.types) : 'None') },
  { name: 'Best used for', value: (v) => v.bestFor },
  {
    name: `Rates of ${longDate(rates.date)}, ₹ per quintal`,
    value: (v) => {
      const rate = rates.lines[v.id];
      return rate ? (
        <span className="figures font-medium">
          {rupees(rate[0])} to {rupees(rate[1])}
        </span>
      ) : (
        'Not quoted'
      );
    },
  },
];

function Sheet({ list, rates, pick }: { list: Variety[]; rates: Rates; pick?: (column: number, id: string) => void }) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">
        {pick ? 'Two varieties side by side' : 'The five varieties side by side'}
      </caption>
      <thead>
        <tr>
          {pick ? null : (
            <td className="w-[calc(var(--gutter)+9.5rem)] xl:w-[calc(var(--gutter)+12rem)]" />
          )}
          {list.map((v, column) => (
            <th key={v.id} scope="col" className={`${v.tone} border-l-12 border-husk p-0 align-bottom font-normal text-husk first:border-l-0`}>
              {pick ? (
                <span className="relative block">
                  <select
                    aria-label={column ? 'Second variety' : 'First variety'}
                    value={v.id}
                    onChange={(event) => pick(column, event.target.value)}
                    className="h-20 w-full cursor-pointer appearance-none bg-transparent pr-9 pl-4 font-serif text-[1.375rem] font-light text-ellipsis focus-visible:focus-ring-inside md:text-[2rem]"
                  >
                    {varieties.map((option) => (
                      <option key={option.id} value={option.id} className="bg-paper font-sans text-base text-soil">
                        {option.name}
                      </option>
                    ))}
                  </select>
                  <ChevronIcon className="pointer-events-none absolute top-1/2 right-2.5 size-5 -translate-y-1/2" />
                </span>
              ) : (
                <Link
                  href={`/varieties/${v.id}`}
                  className="flex min-h-40 flex-col justify-end px-4 pt-6 pb-4 type-name decoration-1 underline-offset-4 hover:underline focus-visible:focus-ring-inside xl:px-5"
                >
                  {v.name}
                </Link>
              )}
            </th>
          ))}
        </tr>
      </thead>
      {rowsFor(rates).map((row) => (
        <tbody key={row.name}>
          {pick ? (
            <tr>
              <th scope="rowgroup" colSpan={2} className="px-4 pt-4 type-small font-normal text-umber md:px-7">
                {row.name}
              </th>
            </tr>
          ) : null}
          <tr className="border-b border-soil/25">
            {pick ? null : (
              <th scope="row" className="py-5 pr-4 pl-[var(--gutter)] align-top text-base font-normal text-umber">
                {row.name}
              </th>
            )}
            {list.map((v) => (
              <td
                key={v.id}
                className={`align-top leading-[1.4] ${pick ? 'pt-1 pr-3 pb-4 pl-4 md:pl-7' : 'py-5 pr-3 pl-7 xl:pl-8'}`}
              >
                {row.value(v)}
              </td>
            ))}
          </tr>
        </tbody>
      ))}
    </table>
  );
}

/** All five on a wide screen. On a phone or tablet, any two: tap a name to change it. */
export function CompareVarieties({ rates }: { rates: Rates }) {
  const [pair, setPair] = useState<[string, string]>([varieties[0]!.id, varieties[3]!.id]);
  const pick = (column: number, id: string) =>
    setPair(([a, b]) => {
      // Choosing the variety that is already in the other column swaps the two.
      if (column === 0) return [id, id === b ? a : b];
      return [id === a ? b : a, id];
    });
  const chosen = pair.map((id) => varieties.find((v) => v.id === id)!);
  return (
    <>
      <div className="max-lg:hidden">
        <Sheet list={varieties} rates={rates} />
      </div>
      <div className="lg:hidden">
        <Sheet list={chosen} rates={rates} pick={pick} />
      </div>
    </>
  );
}
