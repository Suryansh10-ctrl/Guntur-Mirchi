import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/AdminShell';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import {
  ArticleModel,
  EnquiryModel,
  MarketPriceModel,
  PriceAuditLogModel,
} from '@/lib/db/models';
import { getMarketSummary } from '@/lib/services/data-service';
import { formatIstDateTime } from '@/lib/market/utils';
import { DataStatusBadge, StaleDataBanner } from '@/components/ui/DataStatusBadge';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login?next=/admin');

  let newEnquiries = 0;
  let totalPrices = 0;
  let totalArticles = 0;
  let recentLogs: { id: string; summary: string; actorEmail: string; createdAt: string }[] = [];

  const summary = await getMarketSummary();

  if (isDbConfigured()) {
    await connectToDatabase();
    const [enqCount, priceCount, artCount, logs] = await Promise.all([
      EnquiryModel.countDocuments({ status: 'new' }),
      MarketPriceModel.countDocuments(),
      ArticleModel.countDocuments(),
      PriceAuditLogModel.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);
    newEnquiries = enqCount;
    totalPrices = priceCount;
    totalArticles = artCount;
    recentLogs = logs.map((l) => ({
      id: String(l._id),
      summary: l.summary,
      actorEmail: l.actorEmail,
      createdAt: new Date(l.createdAt).toISOString(),
    }));
  }

  return (
    <AdminShell session={session}>
      <div className="space-y-8">
        <header className="border-b border-ivory-border pb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-copper-dark">
              Operations Console
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-dark">Overview</h1>
          </div>
          <DataStatusBadge status={summary.dataStatus} surface="ivory" />
        </header>

        {summary.isStale && summary.staleReason && (
          <StaleDataBanner reason={summary.staleReason} surface="ivory" />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/admin/enquiries"
            className="border border-ivory-border bg-white/80 p-5 hover:border-chilli transition-colors"
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              New Enquiries
            </span>
            <p className="font-display text-4xl text-dark mt-2 tabular-nums">
              {newEnquiries}
            </p>
          </Link>
          <Link
            href="/admin/prices"
            className="border border-ivory-border bg-white/80 p-5 hover:border-chilli transition-colors"
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Price Records Stored
            </span>
            <p className="font-display text-4xl text-dark mt-2 tabular-nums">
              {totalPrices}
            </p>
          </Link>
          <Link
            href="/admin/articles"
            className="border border-ivory-border bg-white/80 p-5 hover:border-chilli transition-colors"
          >
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
              Articles (All Statuses)
            </span>
            <p className="font-display text-4xl text-dark mt-2 tabular-nums">
              {totalArticles}
            </p>
          </Link>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-2xl text-dark">Recent Price Audit Log</h2>
          {recentLogs.length > 0 ? (
            <div className="border border-ivory-border bg-white/80 divide-y divide-ivory-border">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <span className="text-dark">{log.summary}</span>
                  <span className="text-muted-umber whitespace-nowrap tabular-nums">
                    {log.actorEmail} · {formatIstDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-umber border border-ivory-border bg-white/60 p-5">
              No price changes logged yet.
            </p>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
