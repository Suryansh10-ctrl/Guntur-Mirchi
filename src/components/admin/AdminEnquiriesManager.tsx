'use client';

import { useEffect, useState } from 'react';
import {
  ENQUIRY_TYPE_LABELS,
  formatIstDateTime,
  QUANTITY_UNIT_LABELS,
} from '@/lib/market/utils';
import type { EnquiryDTO, EnquiryStatus } from '@/lib/types';

export function AdminEnquiriesManager() {
  const [items, setItems] = useState<EnquiryDTO[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | EnquiryStatus>('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async (status: 'all' | EnquiryStatus) => {
    setLoading(true);
    try {
      const qs = status === 'all' ? '' : `?status=${status}`;
      const resp = await fetch(`/api/admin/enquiries${qs}`);
      const json = await resp.json();
      setItems(json.items ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(filterStatus);
  }, [filterStatus]);

  const updateEnquiry = async (id: string, status: EnquiryStatus, internalNotes: string) => {
    setNotice(null);
    const resp = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, internalNotes }),
    });
    if (resp.ok) {
      setNotice('Enquiry updated.');
      await load(filterStatus);
    } else {
      setNotice('Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'in_review', 'quoted', 'closed', 'spam'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.12em] border cursor-pointer ${
                filterStatus === s
                  ? 'bg-dark text-ivory border-dark'
                  : 'border-ivory-border text-dark hover:border-dark'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>
        {notice && <span className="text-xs text-[#2e6b46] font-medium">{notice}</span>}
      </div>

      {loading ? (
        <p className="text-sm text-muted-umber">Loading enquiries…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-umber border border-ivory-border bg-white/70 p-6">
          No enquiries match this filter.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((enq) => (
            <EnquiryRowCard key={enq.id} enquiry={enq} onSave={updateEnquiry} />
          ))}
        </div>
      )}
    </div>
  );
}

function EnquiryRowCard({
  enquiry,
  onSave,
}: {
  enquiry: EnquiryDTO;
  onSave: (id: string, status: EnquiryStatus, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [notes, setNotes] = useState(enquiry.internalNotes);
  const [saving, setSaving] = useState(false);

  return (
    <article className="border border-ivory-border bg-white/85 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ivory-border pb-3">
        <div>
          <div className="text-xs font-mono text-copper-dark">{enquiry.referenceCode}</div>
          <h2 className="font-display text-2xl text-dark">
            {enquiry.fullName} · {enquiry.company}
          </h2>
          <p className="text-xs text-muted-umber mt-0.5">
            {ENQUIRY_TYPE_LABELS[enquiry.enquiryType]} · {enquiry.country} ·{' '}
            {formatIstDateTime(enquiry.createdAt)}
          </p>
        </div>
        <span className="border border-dark px-2.5 py-1 text-[11px] uppercase tracking-[0.14em]">
          {enquiry.status.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div>
          <span className="text-muted-umber uppercase tracking-[0.12em] block">Contact</span>
          <div>{enquiry.email}</div>
          <div className="tabular-nums">{enquiry.phone}</div>
        </div>
        <div>
          <span className="text-muted-umber uppercase tracking-[0.12em] block">Requirement</span>
          <div className="font-medium">{enquiry.productOrVariety}</div>
          <div className="tabular-nums">
            {enquiry.estimatedQuantity} {QUANTITY_UNIT_LABELS[enquiry.quantityUnit]}
          </div>
        </div>
        <div>
          <span className="text-muted-umber uppercase tracking-[0.12em] block">Message</span>
          <p className="text-dark leading-relaxed whitespace-pre-wrap">{enquiry.message}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-ivory-border flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div>
          <label className="block text-[10px] uppercase tracking-[0.14em] text-muted-umber mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
            className="border border-ivory-border bg-white px-3 py-2 text-xs text-dark"
          >
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="quoted">Quoted</option>
            <option value="closed">Closed</option>
            <option value="spam">Spam</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-[10px] uppercase tracking-[0.14em] text-muted-umber mb-1">
            Internal Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Follow-up status, quote ref, etc."
            className="w-full border border-ivory-border bg-white px-3 py-2 text-xs text-dark"
          />
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave(enquiry.id, status, notes);
            setSaving(false);
          }}
          className="bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2 text-xs uppercase tracking-[0.14em] cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </article>
  );
}
