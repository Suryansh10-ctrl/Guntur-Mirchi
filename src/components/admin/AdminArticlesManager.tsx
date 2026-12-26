'use client';

import { useEffect, useState } from 'react';
import { slugify } from '@/lib/utils';
import {
  ARTICLE_CATEGORY_LABELS,
  formatDisplayDate,
  getTodayIstIsoDate,
} from '@/lib/market/utils';
import type {
  ArticleCategory,
  ArticleDTO,
  DataStatus,
  MarketSentiment,
  MarketUpdateDTO,
  PublicationStatus,
} from '@/lib/types';

export function AdminArticlesManager({ role }: { role: 'admin' | 'editor' }) {
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [updates, setUpdates] = useState<MarketUpdateDTO[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  // Article form
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<ArticleCategory>('market');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<PublicationStatus>('draft');
  const [dataStatus, setDataStatus] = useState<DataStatus>('verified');

  // Market update form
  const [uTitle, setUTitle] = useState('');
  const [uDate, setUDate] = useState(getTodayIstIsoDate());
  const [uSummary, setUSummary] = useState('');
  const [uBody, setUBody] = useState('');
  const [uBags, setUBags] = useState('');
  const [uSentiment, setUSentiment] = useState<MarketSentiment>('steady');
  const [uSource, setUSource] = useState('Trading Desk');
  const [uStatus, setUStatus] = useState<PublicationStatus>('published');

  const loadAll = async () => {
    const [aRes, uRes] = await Promise.all([
      fetch('/api/admin/articles'),
      fetch('/api/admin/market-updates'),
    ]);
    setArticles((await aRes.json()).items ?? []);
    setUpdates((await uRes.json()).items ?? []);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const createArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const resp = await fetch('/api/admin/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        slug: slug || slugify(title),
        category,
        excerpt,
        content,
        status,
        dataStatus,
        authorName: 'Trading Desk',
        readTimeMinutes: Math.max(1, Math.round(content.split(/\s+/).length / 200)),
      }),
    });
    const json = await resp.json().catch(() => ({}));
    if (resp.ok) {
      setMsg('Article saved.');
      setTitle('');
      setSlug('');
      setExcerpt('');
      setContent('');
      await loadAll();
    } else {
      setMsg(json.error || 'Could not save article.');
    }
  };

  const createUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const resp = await fetch('/api/admin/market-updates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: uTitle,
        slug: slugify(`${uDate}-${uTitle}`),
        tradingDate: uDate,
        summary: uSummary,
        body: uBody,
        marketName: 'Guntur Mirchi Yard',
        totalArrivalsBags: uBags === '' ? null : Number(uBags),
        totalArrivalsQuintals: null,
        sentiment: uSentiment,
        sourceName: uSource,
        dataStatus: 'verified',
        status: uStatus,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    if (resp.ok) {
      setMsg('Market update saved.');
      setUTitle('');
      setUSummary('');
      setUBody('');
      setUBags('');
      await loadAll();
    } else {
      setMsg(json.error || 'Could not save market update.');
    }
  };

  const deleteArticle = async (id: string) => {
    if (!confirm('Delete this article?')) return;
    await fetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  const inputCls =
    'w-full border border-ivory-border bg-white px-3 py-2 text-sm text-dark focus:border-chilli focus:outline-none';
  const lblCls =
    'block text-[11px] uppercase tracking-[0.14em] text-muted-umber mb-1';

  return (
    <div className="space-y-10">
      {msg && (
        <div role="status" className="border-l-2 border-copper-dark bg-ivory-surface px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      {/* Publish Insights Article */}
      <section className="border border-ivory-border bg-white/85 p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl text-dark">Create Insights Article</h2>
        <form onSubmit={(e) => void createArticle(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={lblCls}>Title *</label>
            <input type="text" required value={title} onChange={(e) => { setTitle(e.target.value); if (!slug) setSlug(slugify(e.target.value)); }} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Slug *</label>
            <input type="text" required value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className={`${inputCls} font-mono`} />
          </div>
          <div>
            <label className={lblCls}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as ArticleCategory)} className={inputCls}>
              {Object.entries(ARTICLE_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lblCls}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as PublicationStatus)} className={inputCls}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className={lblCls}>Data Tag</label>
              <select value={dataStatus} onChange={(e) => setDataStatus(e.target.value as DataStatus)} className={inputCls}>
                <option value="verified">Verified</option>
                <option value="historical">Historical</option>
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className={lblCls}>Excerpt *</label>
            <input type="text" required value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={lblCls}>Body Content *</label>
            <textarea rows={5} required value={content} onChange={(e) => setContent(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" className="bg-chilli hover:bg-chilli-hover text-ivory px-5 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer">
              Save Article
            </button>
          </div>
        </form>
      </section>

      {/* Daily Market Update Form */}
      <section className="border border-ivory-border bg-white/85 p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl text-dark">Publish Daily Market Update</h2>
        <form onSubmit={(e) => void createUpdate(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className={lblCls}>Headline *</label>
            <input type="text" required value={uTitle} onChange={(e) => setUTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Trading Date *</label>
            <input type="date" required value={uDate} onChange={(e) => setUDate(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Arrivals (Bags)</label>
            <input type="number" min="0" value={uBags} onChange={(e) => setUBags(e.target.value)} className={`${inputCls} tabular-nums`} />
          </div>
          <div>
            <label className={lblCls}>Sentiment</label>
            <select value={uSentiment} onChange={(e) => setUSentiment(e.target.value as MarketSentiment)} className={inputCls}>
              <option value="steady">Steady</option>
              <option value="firm">Firm</option>
              <option value="soft">Soft</option>
              <option value="closed">Market Closed</option>
              <option value="unknown">Not Reported</option>
            </select>
          </div>
          <div>
            <label className={lblCls}>Source Attribution *</label>
            <input type="text" required value={uSource} onChange={(e) => setUSource(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={lblCls}>Status</label>
            <select value={uStatus} onChange={(e) => setUStatus(e.target.value as PublicationStatus)} className={inputCls}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className={lblCls}>Summary *</label>
            <input type="text" required value={uSummary} onChange={(e) => setUSummary(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className={lblCls}>Dispatch Body *</label>
            <textarea rows={4} required value={uBody} onChange={(e) => setUBody(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
            <button type="submit" className="bg-dark hover:bg-chilli text-ivory px-5 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer">
              Save Daily Update
            </button>
          </div>
        </form>
      </section>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="space-y-3">
          <h3 className="font-display text-2xl">Articles ({articles.length})</h3>
          <div className="border border-ivory-border bg-white/85 divide-y divide-ivory-border text-xs">
            {articles.length === 0 ? (
              <p className="p-4 text-muted-umber">No articles yet.</p>
            ) : (
              articles.map((a) => (
                <div key={a.id} className="p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm text-dark">{a.title}</div>
                    <div className="text-muted-umber">{a.category} · {a.status}</div>
                  </div>
                  {role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => void deleteArticle(a.id)}
                      className="text-chilli underline cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="font-display text-2xl">Market Updates ({updates.length})</h3>
          <div className="border border-ivory-border bg-white/85 divide-y divide-ivory-border text-xs">
            {updates.length === 0 ? (
              <p className="p-4 text-muted-umber">No market updates yet.</p>
            ) : (
              updates.map((u) => (
                <div key={u.id} className="p-3.5">
                  <div className="font-medium text-sm text-dark">{u.title}</div>
                  <div className="text-muted-umber">
                    {formatDisplayDate(u.tradingDate)} · {u.status} · {u.sourceName}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
