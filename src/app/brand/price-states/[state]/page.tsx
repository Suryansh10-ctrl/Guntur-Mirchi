import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NoRates } from '@/components/prices/no-rates';
import { PriceBoard } from '@/components/prices/price-board';
import { priceBook } from '@/lib/prices/source';
import { propsFor, type State, states } from '../states';

type Props = { params: Promise<{ state: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(states).map((state) => ({ state }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state } = await params;
  return { title: `${states[state as State] ?? 'State'}, for review` };
}

export default async function StatePage({ params }: Props) {
  const state = (await params).state as State;
  if (!(state in states)) notFound();
  return (
    <main id="main">
      <p className="flex flex-wrap items-center gap-x-6 bg-soil px-[var(--gutter)] py-2 text-base text-husk">
        For review: {states[state].toLowerCase()}. The clock or the data is changed to show it.
        <Link href="/brand/price-states" className="inline-flex min-h-11 items-center link">
          All states
        </Link>
      </p>
      {state === 'empty' ? <NoRates /> : <PriceBoard {...propsFor(state, await priceBook())} />}
    </main>
  );
}
