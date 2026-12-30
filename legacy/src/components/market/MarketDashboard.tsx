'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ArrowUpDown,
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  formatDisplayDate,
  formatInr,
  formatIstDateTime,
  formatNumberIN,
  GRADE_LABELS,
  TABLE_TYPE_LABELS,
} from '@/lib/market/utils';
import { DataStatusBadge, StaleDataBanner } from '@/components/ui/DataStatusBadge';
import type {
  MarketPriceDTO,
  MarketSummaryDTO,
  PriceGrade,
  PriceTableType,
} from '@/lib/types';

interface MarketDashboardProps {
  initialSummary: MarketSummaryDTO;
  initialRecords: MarketPriceDTO[];
  initialVariety?: string;
  varieties: { slug: string; name: string }[];
}

type SortKey =
  | 'tradingDate'
  | 'varietyName'
  | 'minPrice'
  | 'maxPrice'
  | 'arrivalBags';

const CHART_COLORS = ['#761e27', '#8a5232', '#2e6b46', '#191716', '#5c524a', '#a66b46'];

export function MarketDashboard({
  initialSummary,
  initialRecords,
  initialVariety = 'all',
  varieties,
}: MarketDashboardProps) {
  const [summary, setSummary] = useState<MarketSummaryDTO>(initialSummary);
  const [records, setRecords] = useState<MarketPriceDTO[]>(initialRecords);
  const [seriesMode, setSeriesMode] = useState<'verified_and_historical' | 'demonstration'>(
    'verified_and_historical'
  );
  const [varietyFilter, setVarietyFilter] = useState(initialVariety);
  const [tableTypeFilter, setTableTypeFilter] = useState<'all' | PriceTableType>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | PriceGrade>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('tradingDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<MarketPriceDTO[]>(initialRecords);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      qs.set('dataStatus', seriesMode);
      if (varietyFilter !== 'all') qs.set('variety', varietyFilter);
      if (tableTypeFilter !== 'all') qs.set('tableType', tableTypeFilter);
      if (gradeFilter !== 'all') qs.set('grade', gradeFilter);
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);
      if (search.trim()) qs.set('search', search.trim());
      qs.set('sort', sortBy);
      qs.set('order', sortOrder);
      qs.set('limit', '150');

      const histQs = new URLSearchParams();
      histQs.set('series', seriesMode);
      if (varietyFilter !== 'all') histQs.set('variety', varietyFilter);
      if (gradeFilter !== 'all') histQs.set('grade', gradeFilter);
      if (fromDate) histQs.set('from', fromDate);
      if (toDate) histQs.set('to', toDate);

      const [sumRes, recRes, histRes] = await Promise.all([
        fetch('/api/prices/summary'),
        fetch(`/api/prices?${qs.toString()}`),
        fetch(`/api/prices/history?${histQs.toString()}`),
      ]);

      if (!sumRes.ok || !recRes.ok || !histRes.ok) {
        throw new Error('Unable to load market records.');
      }

      const [sumJson, recJson, histJson] = await Promise.all([
        sumRes.json(),
        recRes.json(),
        histRes.json(),
      ]);

      setSummary(sumJson);
      setRecords(recJson.items ?? []);
      setHistoryData(histJson.items ?? []);
    } catch {
      setError('Could not refresh market data. Showing previously loaded information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Re-fetch when filters change after initial render
    const timer = setTimeout(() => {
      void fetchData();
    }, 180);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seriesMode, varietyFilter, tableTypeFilter, gradeFilter, fromDate, toDate, search, sortBy, sortOrder]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder(key === 'varietyName' ? 'asc' : 'desc');
    }
  };

  // Price history chart series (grouped strictly by tradingDate, NO gap interpolation!)
  const { priceChartRows, activeSeriesVarieties, arrivalChartRows, comparisonRows } =
    useMemo(() => {
      const byDate = new Map<string, Record<string, string | number | null>>();
      const arrivalByDate = new Map<string, { tradingDate: string; bags: number }>();
      const varietySet = new Set<string>();
      const latestByVariety = new Map<
        string,
        { varietyName: string; tradingDate: string; minPrice: number; maxPrice: number }
      >();

      for (const r of historyData) {
        varietySet.add(r.varietyName);
        const point = byDate.get(r.tradingDate) ?? { tradingDate: r.tradingDate };
        const prevMax = point[r.varietyName];
        point[r.varietyName] =
          typeof prevMax === 'number' ? Math.max(prevMax, r.maxPrice) : r.maxPrice;
        byDate.set(r.tradingDate, point);

        if (r.arrivalBags !== null) {
          const cur = arrivalByDate.get(r.tradingDate) ?? {
            tradingDate: r.tradingDate,
            bags: 0,
          };
          cur.bags += r.arrivalBags;
          arrivalByDate.set(r.tradingDate, cur);
        }

        const existing = latestByVariety.get(r.varietySlug);
        if (!existing || r.tradingDate > existing.tradingDate) {
          latestByVariety.set(r.varietySlug, {
            varietyName: r.varietyName,
            tradingDate: r.tradingDate,
            minPrice: r.minPrice,
            maxPrice: r.maxPrice,
          });
        } else if (r.tradingDate === existing.tradingDate) {
          existing.minPrice = Math.min(existing.minPrice, r.minPrice);
          existing.maxPrice = Math.max(existing.maxPrice, r.maxPrice);
        }
      }

      const sortedDates = [...byDate.keys()].sort();
      return {
        priceChartRows: sortedDates.map((d) => byDate.get(d)!),
        activeSeriesVarieties: [...varietySet].slice(0, 6),
        arrivalChartRows: [...arrivalByDate.values()].sort((a, b) =>
          a.tradingDate.localeCompare(b.tradingDate)
        ),
        comparisonRows: [...latestByVariety.values()].sort((a, b) =>
          a.varietyName.localeCompare(b.varietyName)
        ),
      };
    }, [historyData]);

  const inputBase =
    'w-full border border-ivory-border bg-white/90 px-3 py-2 text-xs sm:text-sm text-dark focus:border-chilli focus:outline-none';

  return (
    <div className="surface-ivory space-y-8">
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-ivory-border border border-ivory-border">
        <div className="bg-white/75 p-4 sm:p-5 space-y-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
            Active Market
          </span>
          <p className="font-display text-xl sm:text-2xl text-dark">{summary.marketName}</p>
          <p className="text-xs text-muted-umber">Unit: ₹ / quintal (100 kg)</p>
        </div>
        <div className="bg-white/75 p-4 sm:p-5 space-y-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
            Latest Trading Date
          </span>
          <p className="font-display text-xl sm:text-2xl text-dark tabular-nums">
            {formatDisplayDate(summary.latestTradingDate)}
          </p>
          <DataStatusBadge status={summary.dataStatus} surface="ivory" compact />
        </div>
        <div className="bg-white/75 p-4 sm:p-5 space-y-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
            Reported Arrivals
          </span>
          <p className="font-display text-xl sm:text-2xl text-dark tabular-nums">
            {summary.totalArrivalBags !== null
              ? `${formatNumberIN(summary.totalArrivalBags)} bags`
              : 'Unavailable'}
          </p>
          <p className="text-xs text-muted-umber tabular-nums">
            {summary.totalArrivalQuintals !== null
              ? `${formatNumberIN(summary.totalArrivalQuintals)} quintals`
              : 'Quintals not reported'}
          </p>
        </div>
        <div className="bg-white/75 p-4 sm:p-5 space-y-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
            Last Updated (IST)
          </span>
          <p className="text-sm sm:text-base font-medium text-dark tabular-nums">
            {summary.lastUpdatedIstLabel ?? 'Awaiting update'}
          </p>
          <p className="text-xs text-muted-umber truncate">
            Source: {summary.sourceName ?? 'Not yet published'}
          </p>
        </div>
      </div>

      {/* Explicit Data Integrity & Staleness Notice */}
      {seriesMode === 'demonstration' ? (
        <div
          role="status"
          className="border-l-2 border-[#8a5232] bg-[#a66b46]/15 px-4 py-3 text-xs sm:text-sm text-[#4a2b14]"
        >
          <strong className="uppercase tracking-[0.14em] mr-2">Demonstration Series Only:</strong>
          These records are isolated from verified and historical charts. Never cite
          demonstration rows for trading or contracting decisions.
        </div>
      ) : (
        summary.isStale &&
        summary.staleReason && (
          <StaleDataBanner reason={summary.staleReason} surface="ivory" />
        )
      )}

      {/* Filter Toolbar */}
      <div className="border border-ivory-border bg-ivory-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber mr-1">
              Data Series:
            </span>
            <button
              type="button"
              onClick={() => setSeriesMode('verified_and_historical')}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.12em] border cursor-pointer transition-colors ${
                seriesMode === 'verified_and_historical'
                  ? 'bg-dark text-ivory border-dark'
                  : 'bg-ivory text-dark border-ivory-border hover:border-dark'
              }`}
            >
              Verified &amp; Historical
            </button>
            <button
              type="button"
              onClick={() => setSeriesMode('demonstration')}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.12em] border cursor-pointer transition-colors ${
                seriesMode === 'demonstration'
                  ? 'bg-[#8a5232] text-ivory border-[#8a5232]'
                  : 'bg-ivory text-dark border-ivory-border hover:border-[#8a5232]'
              }`}
            >
              Demo Series (Isolated)
            </button>
          </div>
          <button
            type="button"
            onClick={() => void fetchData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 border border-ivory-border bg-white/80 px-3 py-1.5 text-xs text-dark hover:border-dark cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-muted-umber absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search variety, market, or source…"
              aria-label="Search market price records"
              className={`${inputBase} pl-9`}
            />
          </div>

          <select
            aria-label="Filter by variety"
            value={varietyFilter}
            onChange={(e) => setVarietyFilter(e.target.value)}
            className={inputBase}
          >
            <option value="all">All Varieties</option>
            {varieties.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by table type"
            value={tableTypeFilter}
            onChange={(e) => setTableTypeFilter(e.target.value as 'all' | PriceTableType)}
            className={inputBase}
          >
            <option value="all">All Tables</option>
            <option value="general">{TABLE_TYPE_LABELS.general}</option>
            <option value="fatki">{TABLE_TYPE_LABELS.fatki}</option>
          </select>

          <select
            aria-label="Filter by grade"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value as 'all' | PriceGrade)}
            className={inputBase}
          >
            <option value="all">All Grades</option>
            {Object.entries(GRADE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              aria-label="From date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={inputBase}
            />
            <input
              type="date"
              aria-label="To date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={inputBase}
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 border-l-2 border-chilli bg-chilli/10 px-4 py-3 text-sm text-[#661921]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Records Section — Responsive Table on Desktop, Dedicated Cards on Mobile */}
      <section aria-labelledby="price-table-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="price-table-heading" className="font-display text-2xl sm:text-3xl text-dark">
            Recorded Prices ({records.length})
          </h2>
          <span className="text-xs text-muted-umber">
            All prices shown in ₹ per quintal (100 kg) · Missing days are never interpolated
          </span>
        </div>

        {loading && records.length === 0 ? (
          <div className="border border-ivory-border bg-white/70 p-10 text-center text-sm text-muted-umber flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading market records…
          </div>
        ) : records.length === 0 ? (
          <div className="border border-ivory-border bg-white/70 p-8 sm:p-10 text-center space-y-3">
            <DataStatusBadge status="unavailable" surface="ivory" />
            <h3 className="font-display text-2xl text-dark">
              No Matching Records Found
            </h3>
            <p className="text-sm text-muted-umber max-w-xl mx-auto leading-relaxed">
              {!summary.configured
                ? 'MongoDB Atlas (MONGODB_URI) is not configured in this environment yet. Once connected, verified prices entered or imported through the Admin Panel will appear here.'
                : seriesMode === 'verified_and_historical'
                  ? 'No verified or historical price records match these filters. Authorized editors can add or import records inside /admin/prices.'
                  : 'No demonstration records exist. Use the optional seed script (npm run seed:demo) only if you wish to test charts with explicitly labelled sample data.'}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/enquiry"
                className="bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
              >
                Request Direct Quote
              </Link>
              <Link
                href="/market-updates"
                className="border border-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory"
              >
                Daily Market Updates
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Data Table */}
            <div className="hidden md:block overflow-x-auto border border-ivory-border bg-white/80">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-ivory-border bg-ivory-surface text-[11px] uppercase tracking-[0.14em] text-muted-umber">
                    <th className="py-3 px-3.5 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('tradingDate')}
                        className="inline-flex items-center gap-1 cursor-pointer hover:text-dark"
                      >
                        Date <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3.5 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort('varietyName')}
                        className="inline-flex items-center gap-1 cursor-pointer hover:text-dark"
                      >
                        Variety <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3.5 font-medium">Table / Grade</th>
                    <th className="py-3 px-3.5 font-medium text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('minPrice')}
                        className="inline-flex items-center gap-1 cursor-pointer hover:text-dark"
                      >
                        Min <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3.5 font-medium text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('maxPrice')}
                        className="inline-flex items-center gap-1 cursor-pointer hover:text-dark"
                      >
                        Max <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="py-3 px-3.5 font-medium text-right">Modal / Avg</th>
                    <th className="py-3 px-3.5 font-medium text-right">Arrivals</th>
                    <th className="py-3 px-3.5 font-medium">Source &amp; Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-border tabular-nums">
                  {records.map((r) => (
                    <tr key={r.id} className="hover:bg-ivory/60">
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div>{formatDisplayDate(r.tradingDate)}</div>
                        <div className="text-[11px] text-muted-umber">{r.marketName}</div>
                      </td>
                      <td className="py-3 px-3.5 font-medium">
                        <Link
                          href={`/varieties/${r.varietySlug}`}
                          className="hover:text-chilli hover:underline underline-offset-4"
                        >
                          {r.varietyName}
                        </Link>
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="text-dark">{GRADE_LABELS[r.grade]}</div>
                        <div className="text-[11px] text-muted-umber">
                          {r.tableType === 'fatki' ? 'Fatki Table' : 'General'}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 text-right">{formatInr(r.minPrice)}</td>
                      <td className="py-3 px-3.5 text-right font-semibold">
                        {formatInr(r.maxPrice)}
                      </td>
                      <td className="py-3 px-3.5 text-right text-muted-umber">
                        {r.modalPrice !== null
                          ? formatInr(r.modalPrice)
                          : r.avgPrice !== null
                            ? `${formatInr(r.avgPrice)} (avg)`
                            : '—'}
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        {r.arrivalBags !== null ? `${formatNumberIN(r.arrivalBags)} bags` : '—'}
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <DataStatusBadge status={r.dataStatus} surface="ivory" compact />
                          <span className="text-[11px] text-muted-umber">
                            {r.sourceName} · {formatIstDateTime(r.recordedAtIst)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile-Designed Cards (no horizontal shrinkage) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {records.map((r) => (
                <article
                  key={r.id}
                  className="border border-ivory-border bg-white/85 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-base text-dark">{r.varietyName}</h3>
                      <p className="text-xs text-muted-umber">
                        {GRADE_LABELS[r.grade]} ·{' '}
                        {r.tableType === 'fatki' ? 'Fatki' : 'General'} ·{' '}
                        {formatDisplayDate(r.tradingDate)}
                      </p>
                    </div>
                    <DataStatusBadge status={r.dataStatus} surface="ivory" compact />
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-ivory-border tabular-nums text-sm">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-umber block">
                        Min
                      </span>
                      <span>{formatInr(r.minPrice)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-umber block">
                        Max
                      </span>
                      <span className="font-semibold">{formatInr(r.maxPrice)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase tracking-[0.12em] text-muted-umber block">
                        Arrivals
                      </span>
                      <span>
                        {r.arrivalBags !== null ? `${formatNumberIN(r.arrivalBags)}` : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-umber pt-2 border-t border-ivory-border/70">
                    {r.sourceName} · {formatIstDateTime(r.recordedAtIst)}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Price History Line Chart */}
        <section className="border border-ivory-border bg-white/80 p-4 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl text-dark">Price History (Max ₹/q)</h3>
              <p className="text-xs text-muted-umber">
                Missing dates remain unlinked gaps — never estimated.
              </p>
            </div>
            <DataStatusBadge
              status={
                seriesMode === 'demonstration' ? 'demonstration' : summary.dataStatus
              }
              surface="ivory"
              compact
            />
          </div>
          {priceChartRows.length > 0 ? (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceChartRows} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5cbb9" />
                  <XAxis
                    dataKey="tradingDate"
                    tick={{ fontSize: 11, fill: '#5c524a' }}
                    tickFormatter={(v: string) => v.slice(5)}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#5c524a' }} width={52} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {activeSeriesVarieties.map((name, i) => (
                    <Line
                      key={name}
                      type="monotone"
                      dataKey={name}
                      stroke={CHART_COLORS[i % CHART_COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      connectNulls={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[200px] border border-dashed border-ivory-border flex items-center justify-center text-xs text-muted-umber px-4 text-center">
              Price history chart renders automatically once dated records are published.
            </div>
          )}
        </section>

        {/* Variety Comparison Bar Chart */}
        <section className="border border-ivory-border bg-white/80 p-4 sm:p-6 space-y-4">
          <div>
            <h3 className="font-display text-2xl text-dark">Variety Comparison (Min vs Max)</h3>
            <p className="text-xs text-muted-umber">
              Latest available session range per variety in ₹ per quintal.
            </p>
          </div>
          {comparisonRows.length > 0 ? (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonRows} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5cbb9" />
                  <XAxis dataKey="varietyName" tick={{ fontSize: 11, fill: '#5c524a' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#5c524a' }} width={52} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="minPrice" name="Min (₹/q)" fill="#b8aa99" />
                  <Bar dataKey="maxPrice" name="Max (₹/q)" fill="#761e27" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[200px] border border-dashed border-ivory-border flex items-center justify-center text-xs text-muted-umber px-4 text-center">
              Variety comparison chart requires at least one recorded trading session.
            </div>
          )}
        </section>

        {/* Daily Arrival Trends */}
        <section className="lg:col-span-2 border border-ivory-border bg-white/80 p-4 sm:p-6 space-y-4">
          <div>
            <h3 className="font-display text-2xl text-dark">Daily Arrival Trends (Bags)</h3>
            <p className="text-xs text-muted-umber">
              Total reported bags across selected filters. Days without arrival reporting
              are omitted.
            </p>
          </div>
          {arrivalChartRows.length > 0 ? (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={arrivalChartRows} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d5cbb9" />
                  <XAxis
                    dataKey="tradingDate"
                    tick={{ fontSize: 11, fill: '#5c524a' }}
                    tickFormatter={(v: string) => v.slice(5)}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#5c524a' }} width={56} />
                  <Tooltip />
                  <Bar dataKey="bags" name="Reported Bags" fill="#8a5232" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[180px] border border-dashed border-ivory-border flex items-center justify-center text-xs text-muted-umber px-4 text-center">
              Arrival trend bars appear once bag-count arrivals are entered for trading sessions.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
