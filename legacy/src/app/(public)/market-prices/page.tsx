import type { Metadata } from 'next';
import Link from 'next/link';
import { MarketDashboard } from '@/components/market/MarketDashboard';
import {
  getMarketSummary,
  getPublishedVarieties,
  queryMarketPrices,
} from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Market Prices Dashboard',
  description:
    'Daily variety-wise minimum, maximum, modal, and arrival tracking for Guntur Mirchi Yard in ₹ per quintal with source attribution and IST timestamps.',
  alternates: { canonical: '/market-prices' },
};

export default async function MarketPricesPage({
  searchParams,
}: {
  searchParams: Promise<{ variety?: string }>;
}) {
  const sp = await searchParams;
  const [summary, initialList, varieties] = await Promise.all([
    getMarketSummary(),
    queryMarketPrices({
      variety: sp.variety,
      dataStatus: 'verified_and_historical',
      limit: 150,
    }),
    getPublishedVarieties(),
  ]);

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
              Commodity Intelligence · ₹ / Quintal
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.04]">
              Guntur Mirchi Market Prices
            </h1>
            <p className="text-sm sm:text-base text-neutral-warm leading-relaxed">
              Verified and historical dry red chilli records separated strictly from
              demonstration data. No rates are labelled &ldquo;live&rdquo; unless backed
              by a verified feed.
            </p>
          </div>
          <Link
            href="/market-updates"
            className="border border-charcoal-border hover:border-copper-light px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-ivory self-start md:self-auto whitespace-nowrap"
          >
            Daily Market Updates
          </Link>
        </div>
      </section>

      <section className="bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
          <MarketDashboard
            initialSummary={summary}
            initialRecords={initialList.items}
            initialVariety={sp.variety || 'all'}
            varieties={varieties.map((v) => ({ slug: v.slug, name: v.name }))}
          />
        </div>
      </section>
    </div>
  );
}
