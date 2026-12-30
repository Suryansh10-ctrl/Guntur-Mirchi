import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowIcon } from '@/components/icons';
import { states } from './states';

export const metadata: Metadata = { title: 'Price board states, for review' };

export default function StatesPage() {
  const pages = [
    ...Object.entries(states).map(([id, label]) => [`/brand/price-states/${id}`, label] as const),
    ['/prices/2026-12-25', 'A day with a note and no rates'],
    ['/prices/2021-01-05', 'A date that was corrected'],
    ['/prices/1999-01-01', 'A date that is not on the sheet'],
  ] as const;
  return (
    <main id="main" className="wrap py-14 md:py-24">
      <h1 className="type-page">Price board states</h1>
      <p className="mt-5 max-w-[60ch] type-lead">
        For review only. The launch build leaves these pages out. Prices are the real ones of the last market day; the
        clock, the connection or one line is changed to show the state.
      </p>
      <ul className="mt-12 border-t border-soil/25">
        {pages.map(([href, label]) => (
          <li key={href}>
            <Link
              href={href}
              prefetch={false}
              className="flex min-h-16 items-center justify-between gap-6 border-b border-soil/25 type-name"
            >
              {label} <ArrowIcon className="size-6" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
