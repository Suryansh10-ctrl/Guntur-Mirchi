'use client';

import { useEffect, useState } from 'react';
import { Trash2, Upload, Plus, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  CSV_TEMPLATE_SAMPLE,
  formatDisplayDate,
  formatInr,
  formatIstDateTime,
  GRADE_LABELS,
  getTodayIstIsoDate,
} from '@/lib/market/utils';
import { DataStatusBadge } from '@/components/ui/DataStatusBadge';
import type {
  DataStatus,
  MarketPriceDTO,
  PriceAuditLogDTO,
  PriceGrade,
  PriceTableType,
} from '@/lib/types';

interface Props {
  role: 'admin' | 'editor';
  varieties: { slug: string; name: string }[];
}

export function AdminPricesManager({ role, varieties }: Props) {
  const [items, setItems] = useState<MarketPriceDTO[]>([]);
  const [logs, setLogs] = useState<PriceAuditLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Manual entry form state
  const [tradingDate, setTradingDate] = useState(getTodayIstIsoDate());
  const [marketName, setMarketName] = useState('Guntur Mirchi Yard');
  const [varietySlug, setVarietySlug] = useState(varieties[0]?.slug ?? 'teja-s17');
  const [varietyName, setVarietyName] = useState(varieties[0]?.name ?? 'Teja (S17)');
  const [tableType, setTableType] = useState<PriceTableType>('general');
  const [grade, setGrade] = useState<PriceGrade>('best');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [modalPrice, setModalPrice] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [arrivalBags, setArrivalBags] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [dataStatus, setDataStatus] = useState<DataStatus>('verified');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // CSV importer state
  const [csvText, setCsvText] = useState('');
  const [csvSource, setCsvSource] = useState('Verified Market Sheet CSV');
  const [csvStatus, setCsvStatus] = useState<DataStatus>('verified');
  const [preview, setPreview] = useState<{
    totalRows: number;
    validNewCount: number;
    invalidCount: number;
    duplicateInFileCount: number;
    duplicateInDbCount: number;
    invalidRows: { rowNumber: number; errors: string[] }[];
  } | null>(null);
  const [importing, setImporting] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, lRes] = await Promise.all([
        fetch('/api/admin/prices?limit=150'),
        fetch('/api/admin/price-audit'),
      ]);
      const pJson = await pRes.json();
      const lJson = await lRes.json();
      setItems(pJson.items ?? []);
      setLogs(lJson.items ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleVarietyChange = (slug: string) => {
    setVarietySlug(slug);
    const match = varieties.find((v) => v.slug === slug);
    if (match) setVarietyName(match.name);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);
    try {
      const resp = await fetch('/api/admin/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tradingDate,
          marketName,
          varietySlug,
          varietyName,
          tableType,
          grade,
          minPrice: Number(minPrice),
          maxPrice: Number(maxPrice),
          modalPrice: modalPrice === '' ? null : Number(modalPrice),
          avgPrice: avgPrice === '' ? null : Number(avgPrice),
          arrivalBags: arrivalBags === '' ? null : Number(arrivalBags),
          arrivalQuintals: null,
          sourceName,
          sourceType: 'manual',
          dataStatus,
          notes,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMessage({ kind: 'err', text: json.error || 'Could not save price record.' });
      } else {
        setMessage({ kind: 'ok', text: 'Price record saved and logged.' });
        setMinPrice('');
        setMaxPrice('');
        setModalPrice('');
        setAvgPrice('');
        setArrivalBags('');
        setNotes('');
        await loadAll();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this price record? This action is recorded in the audit log.')) return;
    const resp = await fetch(`/api/admin/prices/${id}`, { method: 'DELETE' });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      setMessage({ kind: 'err', text: json.error || 'Delete failed.' });
    } else {
      setMessage({ kind: 'ok', text: 'Record deleted.' });
      await loadAll();
    }
  };

  const runCsvImport = async (mode: 'preview' | 'commit') => {
    setMessage(null);
    setImporting(true);
    try {
      const resp = await fetch('/api/admin/prices/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csvText,
          mode,
          defaultSourceName: csvSource,
          defaultDataStatus: csvStatus,
          defaultMarketName: marketName,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMessage({
          kind: 'err',
          text:
            json.headerErrors?.join(' | ') || json.error || 'CSV import request failed.',
        });
        return;
      }
      if (mode === 'preview') {
        setPreview(json);
        setMessage({
          kind: 'ok',
          text: `Preview complete: ${json.validNewCount} new valid row(s), ${json.duplicateInDbCount + json.duplicateInFileCount} duplicate(s), ${json.invalidCount} invalid.`,
        });
      } else {
        setPreview(null);
        setCsvText('');
        setMessage({
          kind: 'ok',
          text: `Imported ${json.insertedCount} record(s). Skipped ${json.skippedDuplicates} duplicate(s) and ${json.invalidCount} invalid row(s).`,
        });
        await loadAll();
      }
    } finally {
      setImporting(false);
    }
  };

  const inputCls =
    'w-full border border-ivory-border bg-white px-3 py-2 text-sm text-dark focus:border-chilli focus:outline-none';
  const lblCls =
    'block text-[11px] uppercase tracking-[0.14em] text-muted-umber mb-1';

  return (
    <div className="space-y-10">
      {message && (
        <div
          role={message.kind === 'err' ? 'alert' : 'status'}
          className={`flex items-start gap-2 border-l-2 px-4 py-3 text-sm ${
            message.kind === 'ok'
              ? 'border-[#2e6b46] bg-[#2e6b46]/10 text-[#1e5233]'
              : 'border-chilli bg-chilli/10 text-[#661921]'
          }`}
        >
          {message.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Manual Entry Form */}
      <section className="border border-ivory-border bg-white/85 p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl text-dark flex items-center gap-2">
          <Plus className="h-5 w-5 text-chilli" /> Add Verified Price Record
        </h2>
        <form onSubmit={(e) => void handleCreate(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={lblCls}>Trading Date *</label>
            <input type="date" required value={tradingDate} onChange={(e) => setTradingDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Market Name *</label>
            <input type="text" required value={marketName} onChange={(e) => setMarketName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Variety *</label>
            <select value={varietySlug} onChange={(e) => handleVarietyChange(e.target.value)} className={inputCls}>
              {varieties.map((v) => (
                <option key={v.slug} value={v.slug}>{v.name}</option>
              ))}
              <option value="teja-fatki">Teja Fatki</option>
              <option value="334-s10-fatki">334 S/10 Fatki</option>
              <option value="seed-variety">Seed Variety</option>
            </select>
          </div>
          <div>
            <label className={lblCls}>Variety Display Name *</label>
            <input type="text" required value={varietyName} onChange={(e) => setVarietyName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Table Type *</label>
            <select value={tableType} onChange={(e) => setTableType(e.target.value as PriceTableType)} className={inputCls}>
              <option value="general">General / Farmer Market</option>
              <option value="fatki">Fatki / Seed Table</option>
            </select>
          </div>
          <div>
            <label className={lblCls}>Grade *</label>
            <select value={grade} onChange={(e) => setGrade(e.target.value as PriceGrade)} className={inputCls}>
              {Object.entries(GRADE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={lblCls}>Min Price (₹/q) *</label>
            <input type="number" required min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Max Price (₹/q) *</label>
            <input type="number" required min="1" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Modal Price (optional)</label>
            <input type="number" min="0" value={modalPrice} onChange={(e) => setModalPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Avg Price (optional)</label>
            <input type="number" min="0" value={avgPrice} onChange={(e) => setAvgPrice(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Arrival Bags (optional)</label>
            <input type="number" min="0" step="1" value={arrivalBags} onChange={(e) => setArrivalBags(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Data Status *</label>
            <select value={dataStatus} onChange={(e) => setDataStatus(e.target.value as DataStatus)} className={inputCls}>
              <option value="verified">Verified</option>
              <option value="historical">Historical Archive</option>
              <option value="demonstration">Demonstration Only</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={lblCls}>Source Attribution *</label>
            <input type="text" required placeholder="e.g. Guntur AMC Desk Bulletin" value={sourceName} onChange={(e) => setSourceName(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={lblCls}>Notes (optional)</label>
            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-5 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Price Record
            </button>
          </div>
        </form>
      </section>

      {/* CSV Importer */}
      <section className="border border-ivory-border bg-white/85 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-dark flex items-center gap-2">
            <Upload className="h-5 w-5 text-copper-dark" /> CSV Bulk Import
          </h2>
          <button
            type="button"
            onClick={() => setCsvText(CSV_TEMPLATE_SAMPLE)}
            className="text-xs underline underline-offset-4 text-chilli cursor-pointer"
          >
            Load CSV Header Template
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={lblCls}>Default Source Name</label>
            <input type="text" value={csvSource} onChange={(e) => setCsvSource(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Default Data Status</label>
            <select value={csvStatus} onChange={(e) => setCsvStatus(e.target.value as DataStatus)} className={inputCls}>
              <option value="verified">Verified</option>
              <option value="historical">Historical Archive</option>
              <option value="demonstration">Demonstration Only</option>
            </select>
          </div>
        </div>
        <textarea
          rows={6}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Paste CSV rows here (required columns: tradingDate, varietySlug, varietyName, grade, minPrice, maxPrice)"
          className={`${inputCls} font-mono text-xs`}
        />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={importing || !csvText.trim()}
            onClick={() => void runCsvImport('preview')}
            className="border border-dark text-dark hover:bg-dark hover:text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50"
          >
            Validate &amp; Preview
          </button>
          <button
            type="button"
            disabled={importing || !preview || preview.validNewCount === 0}
            onClick={() => void runCsvImport('commit')}
            className="bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50"
          >
            Commit Valid New Rows
          </button>
        </div>

        {preview && (
          <div className="border border-ivory-border bg-ivory p-4 text-xs space-y-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div>Total: <strong>{preview.totalRows}</strong></div>
              <div>Valid New: <strong className="text-[#2e6b46]">{preview.validNewCount}</strong></div>
              <div>Duplicates: <strong>{preview.duplicateInDbCount + preview.duplicateInFileCount}</strong></div>
              <div>Invalid: <strong className="text-chilli">{preview.invalidCount}</strong></div>
            </div>
            {preview.invalidRows.length > 0 && (
              <ul className="list-disc pl-5 text-chilli space-y-1 pt-2 border-t border-ivory-border">
                {preview.invalidRows.slice(0, 10).map((r) => (
                  <li key={r.rowNumber}>
                    Row {r.rowNumber}: {r.errors.join('; ')}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Records Table */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl text-dark">Stored Records ({items.length})</h2>
        {loading ? (
          <p className="text-sm text-muted-umber">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-umber border border-ivory-border bg-white/70 p-5">
            No price records stored yet.
          </p>
        ) : (
          <div className="overflow-x-auto border border-ivory-border bg-white/85">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-ivory-surface border-b border-ivory-border text-[11px] uppercase tracking-[0.12em] text-muted-umber">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Variety</th>
                  <th className="py-3 px-3">Grade</th>
                  <th className="py-3 px-3 text-right">Min–Max</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Source</th>
                  {role === 'admin' && <th className="py-3 px-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-border tabular-nums">
                {items.map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 px-3 whitespace-nowrap">{formatDisplayDate(row.tradingDate)}</td>
                    <td className="py-2.5 px-3 font-medium">{row.varietyName}</td>
                    <td className="py-2.5 px-3">{GRADE_LABELS[row.grade]} ({row.tableType})</td>
                    <td className="py-2.5 px-3 text-right">{formatInr(row.minPrice)} – {formatInr(row.maxPrice)}</td>
                    <td className="py-2.5 px-3"><DataStatusBadge status={row.dataStatus} surface="ivory" compact /></td>
                    <td className="py-2.5 px-3 text-muted-umber">{row.sourceName}</td>
                    {role === 'admin' && (
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDelete(row.id)}
                          aria-label={`Delete ${row.varietyName} record`}
                          className="text-chilli hover:text-dark cursor-pointer p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Change Log */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl text-dark">Change Log</h2>
        <div className="border border-ivory-border bg-white/85 divide-y divide-ivory-border text-xs">
          {logs.length === 0 ? (
            <p className="p-4 text-muted-umber">No audit events recorded yet.</p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  <strong className="uppercase tracking-[0.12em] mr-2">{l.action}</strong>
                  {l.summary}
                </span>
                <span className="text-muted-umber whitespace-nowrap tabular-nums">
                  {l.actorEmail} · {formatIstDateTime(l.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
