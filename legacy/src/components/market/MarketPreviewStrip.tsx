import Link from 'next/link';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react';
import {
  formatDisplayDate,
  formatInr,
  formatNumberIN,
} from '@/lib/market/utils';
import { DataStatusBadge, StaleDataBanner } from '@/components/ui/DataStatusBadge';
import type { MarketSummaryDTO } from '@/lib/types';

export function MarketPreviewStrip({ summary }: { summary: MarketSummaryDTO }) {
  return (
    <section className="surface-ivory bg-ivory text-dark border-y border-ivory-border">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-ivory-border pb-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-copper-dark font-medium">
              Market Intelligence · {summary.marketName}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-[1.08] text-dark">
              Daily Chilli Price Desk
            </h2>
            <p className="text-sm text-muted-umber leading-relaxed">
              Variety-wise minimum and maximum rates denominated in{' '}
              <span className="font-medium text-dark">₹ per quintal (100 kg)</span>. Every
              published entry carries source attribution, IST timestamp, and verification
              status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DataStatusBadge status={summary.dataStatus} surface="ivory" />
            <Link
              href="/market-prices"
              className="inline-flex items-center gap-2 border border-dark px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory transition-colors"
            >
              Open Full Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Metadata Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-ivory-border border border-ivory-border">
          <div className="bg-ivory p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Trading Date
            </span>
            <p className="text-base sm:text-lg font-medium tabular-nums">
              {formatDisplayDate(summary.latestTradingDate)}
            </p>
          </div>
          <div className="bg-ivory p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Reported Arrivals
            </span>
            <p className="text-base sm:text-lg font-medium tabular-nums">
              {summary.totalArrivalBags !== null
                ? `${formatNumberIN(summary.totalArrivalBags)} bags`
                : 'Unavailable'}
            </p>
          </div>
          <div className="bg-ivory p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Last Updated (IST)
            </span>
            <p className="text-sm sm:text-base font-medium tabular-nums">
              {summary.lastUpdatedIstLabel ?? 'Not yet published'}
            </p>
          </div>
          <div className="bg-ivory p-4 space-y-1">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Source
            </span>
            <p className="text-sm sm:text-base font-medium truncate">
              {summary.sourceName ?? 'Awaiting verified feed'}
            </p>
          </div>
        </div>

        {summary.isStale && summary.staleReason && (
          <StaleDataBanner reason={summary.staleReason} surface="ivory" />
        )}

        {/* Data Rows or Honest Empty State */}
        {summary.rows.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto border border-ivory-border bg-white/60">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-surface text-[11px] uppercase tracking-[0.16em] text-muted-umber">
                    <th className="py-3.5 px-4 font-medium">Variety</th>
                    <th className="py-3.5 px-4 font-medium text-right">Min (₹/q)</th>
                    <th className="py-3.5 px-4 font-medium text-right">Max (₹/q)</th>
                    <th className="py-3.5 px-4 font-medium text-right">Arrivals (Bags)</th>
                    <th className="py-3.5 px-4 font-medium text-right">Move (Max)</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border tabular-nums">
                  {summary.rows.slice(0, 6).map((row) => (
                    <tr key={`${row.varietySlug}-${row.tableType}`} className="hover:bg-ivory/70">
                      <td className="py-3.5 px-4 font-medium">
                        <Link
                          href={`/varieties/${row.varietySlug}`}
                          className="hover:text-chilli underline-offset-4 hover:underline"
                        >
                          {row.varietyName}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-right">{formatInr(row.minPrice)}</td>
                      <td className="py-3.5 px-4 text-right font-semibold">{formatInr(row.maxPrice)}</td>
                      <td className="py-3.5 px-4 text-right">
                        {formatNumberIN(row.arrivalBags)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {row.trend === 'unavailable' ? (
                          <span className="text-muted-umber text-xs">No prior day</span>
                        ) : row.trend === 'up' ? (
                          <span className="inline-flex items-center gap-1 text-signal-up-light font-medium">
                            <ArrowUpRight className="h-3.5 w-3.5" />+{formatInr(row.maxChange)}
                          </span>
                        ) : row.trend === 'down' ? (
                          <span className="inline-flex items-center gap-1 text-signal-down-light font-medium">
                            <ArrowDownRight className="h-3.5 w-3.5" />
                            {formatInr(row.maxChange)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-muted-umber">
                            <Minus className="h-3.5 w-3.5" />
                            Flat
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <DataStatusBadge status={row.dataStatus} surface="ivory" compact />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stack */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {summary.rows.slice(0, 6).map((row) => (
                <div
                  key={`${row.varietySlug}-${row.tableType}`}
                  className="border border-ivory-border bg-white/70 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/varieties/${row.varietySlug}`}
                      className="font-medium text-base text-dark"
                    >
                      {row.varietyName}
                    </Link>
                    <DataStatusBadge status={row.dataStatus} surface="ivory" compact />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-ivory-border tabular-nums text-sm">
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.12em] text-muted-umber block">
                        Min – Max (₹/q)
                      </span>
                      <span className="font-semibold">
                        {formatInr(row.minPrice)} – {formatInr(row.maxPrice)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-muted-umber block">
                        Arrivals
                      </span>
                      <span>
                        {row.arrivalBags !== null
                          ? `${formatNumberIN(row.arrivalBags)} bags`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="border border-ivory-border bg-white/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h3 className="font-display text-2xl text-dark">
                No Verified Market Rates Published Yet
              </h3>
              <p className="text-sm text-muted-umber leading-relaxed">
                To protect market accuracy, cached third-party snapshots are never
                displayed as live prices. Once verified trading-yard figures are added or
                imported via CSV in the Admin Panel, variety-wise min/max prices, arrivals,
                and historical charts will appear here automatically.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/market-prices"
                className="border border-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory transition-colors"
              >
                Inspect Price Platform
              </Link>
              <Link
                href="/enquiry"
                className="bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors"
              >
                Request Desk Quote
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
