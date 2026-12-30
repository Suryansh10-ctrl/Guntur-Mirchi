import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LedgerHero } from '@/components/directions/ledger-hero';
import { SectionHero } from '@/components/directions/section-hero';
import { Hero } from '@/components/home/hero';
import { latestBoard } from '@/lib/prices/source';

export const metadata: Metadata = { title: 'Hero concept' };

/** a: scrolls. a-open and a-split are the two still frames used on the comparison pages. */
const views = ['a', 'a-open', 'a-split', 'b', 'c'] as const;

export function generateStaticParams() {
  return views.map((direction) => ({ direction }));
}
export const dynamicParams = false;

export default async function HeroPage({ params }: { params: Promise<{ direction: string }> }) {
  const { direction } = await params;
  const board = await latestBoard();
  switch (direction) {
    case 'a':
      return <Hero board={board} />;
    case 'a-open':
      return <Hero board={board} still="open" />;
    case 'a-split':
      return <Hero board={board} still="split" />;
    case 'b':
      return <LedgerHero board={board} />;
    case 'c':
      return <SectionHero board={board} />;
    default:
      notFound();
  }
}
