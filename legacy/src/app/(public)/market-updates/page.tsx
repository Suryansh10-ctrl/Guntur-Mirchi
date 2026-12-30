import type { Metadata } from 'next';
import Link from 'next/link';
import { DataStatusBadge } from '@/components/ui/DataStatusBadge';
import { formatDisplayDate, formatNumberIN } from '@/lib/market/utils';
import { getPublishedMarketUpdates } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Daily Market Updates',
  description:
    'Chronological market dispatches covering reported Guntur Mirchi Yard arrivals, tone, and source-attributed trading notes.',
  alternates: { canonical: '/market-updates' },
};

export default async function MarketUpdatesPage() {
  const updates = await getPublishedMarketUpdates(40);

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Trading Desk Dispatches
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.04]">
            Daily Market Updates
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl">
            Session summaries, reported arrival bags, and source-attributed market tone
            notes published by authorized desk editors.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-8">
          {updates.length > 0 ? (
            <div className="divide-y divide-ivory-border border-y border-ivory-border">
              {updates.map((item) => (
                <article key={item.id} className="py-8 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-muted-umber tabular-nums">
                      <span>{formatDisplayDate(item.tradingDate)}</span>
                      <span>·</span>
                      <span>{item.marketName}</span>
                      {item.sentiment !== 'unknown' && (
                        <>
                          <span>·</span>
                          <span className="text-copper-dark font-medium">
                            Tone: {item.sentiment}
                          </span>
                        </>
                      )}
                    </div>
                    <DataStatusBadge status={item.dataStatus} surface="ivory" compact />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl text-dark">
                    {item.title}
                  </h2>
                  <p className="text-sm sm:text-base text-muted-umber leading-relaxed">
                    {item.summary}
                  </p>
                  <div className="text-sm text-dark/90 whitespace-pre-line leading-relaxed pt-1">
                    {item.body}
                  </div>
                  <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-muted-umber tabular-nums">
                    {item.totalArrivalsBags !== null && (
                      <span>Arrivals: {formatNumberIN(item.totalArrivalsBags)} bags</span>
                    )}
                    {item.totalArrivalsQuintals !== null && (
                      <span>({formatNumberIN(item.totalArrivalsQuintals)} quintals)</span>
                    )}
                    <span>Source: {item.sourceName}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-ivory-border bg-white/70 p-8 sm:p-10 space-y-4">
              <DataStatusBadge status="unavailable" surface="ivory" />
              <h2 className="font-display text-3xl text-dark">
                No Daily Updates Published Yet
              </h2>
              <p className="text-sm text-muted-umber max-w-xl leading-relaxed">
                Authorized trading desk editors can compose and publish verified daily
                dispatches in the Admin Panel. Unverified or scraped market notes are
                never posted automatically.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/market-prices"
                  className="bg-dark text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
                >
                  Open Market Dashboard
                </Link>
                <Link
                  href="/enquiry"
                  className="border border-dark text-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] hover:bg-dark hover:text-ivory"
                >
                  Contact Trading Desk
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
