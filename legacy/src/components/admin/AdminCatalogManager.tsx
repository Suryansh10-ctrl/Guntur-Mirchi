'use client';

import { useEffect, useState } from 'react';
import type { ProductDTO, VarietyDTO } from '@/lib/types';

export function AdminCatalogManager() {
  const [varieties, setVarieties] = useState<VarietyDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const [vRes, pRes] = await Promise.all([
      fetch('/api/admin/varieties'),
      fetch('/api/admin/products'),
    ]);
    setVarieties((await vRes.json()).items ?? []);
    setProducts((await pRes.json()).items ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  const saveVariety = async (v: VarietyDTO) => {
    setMsg(null);
    const resp = await fetch(`/api/admin/varieties/${v.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tagline: v.tagline,
        description: v.description,
        specs: v.specs,
        status: v.status,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    setMsg(resp.ok ? `Saved ${v.name}.` : json.error || 'Failed to save variety.');
  };

  const saveProduct = async (p: ProductDTO) => {
    setMsg(null);
    const resp = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        summary: p.summary,
        description: p.description,
        moqNote: p.moqNote,
        status: p.status,
      }),
    });
    const json = await resp.json().catch(() => ({}));
    setMsg(resp.ok ? `Saved ${p.name}.` : json.error || 'Failed to save product.');
  };

  return (
    <div className="space-y-10">
      {msg && (
        <div role="status" className="border-l-2 border-copper-dark bg-ivory-surface px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-2xl text-dark">Chilli Varieties ({varieties.length})</h2>
        <div className="space-y-4">
          {varieties.map((v, idx) => (
            <div key={v.id} className="border border-ivory-border bg-white/85 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl text-dark">{v.name}</h3>
                <button
                  type="button"
                  onClick={() => void saveVariety(v)}
                  className="bg-chilli hover:bg-chilli-hover text-ivory px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] cursor-pointer"
                >
                  Save
                </button>
              </div>
              <textarea
                rows={2}
                value={v.tagline}
                onChange={(e) => {
                  const next = [...varieties];
                  next[idx] = { ...v, tagline: e.target.value };
                  setVarieties(next);
                }}
                className="w-full border border-ivory-border bg-white px-3 py-2 text-xs text-dark"
                aria-label={`${v.name} tagline`}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="SHU Source (required to publish SHU)"
                  value={v.specs.shuSource ?? ''}
                  onChange={(e) => {
                    const next = [...varieties];
                    next[idx] = { ...v, specs: { ...v.specs, shuSource: e.target.value || null } };
                    setVarieties(next);
                  }}
                  className="border border-ivory-border bg-white px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="SHU Min"
                  value={v.specs.shuMin ?? ''}
                  onChange={(e) => {
                    const next = [...varieties];
                    next[idx] = {
                      ...v,
                      specs: { ...v.specs, shuMin: e.target.value === '' ? null : Number(e.target.value) },
                    };
                    setVarieties(next);
                  }}
                  className="border border-ivory-border bg-white px-3 py-2 tabular-nums"
                />
                <input
                  type="number"
                  placeholder="SHU Max"
                  value={v.specs.shuMax ?? ''}
                  onChange={(e) => {
                    const next = [...varieties];
                    next[idx] = {
                      ...v,
                      specs: { ...v.specs, shuMax: e.target.value === '' ? null : Number(e.target.value) },
                    };
                    setVarieties(next);
                  }}
                  className="border border-ivory-border bg-white px-3 py-2 tabular-nums"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl text-dark">Products ({products.length})</h2>
        <div className="space-y-4">
          {products.map((p, idx) => (
            <div key={p.id} className="border border-ivory-border bg-white/85 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl text-dark">{p.name}</h3>
                <button
                  type="button"
                  onClick={() => void saveProduct(p)}
                  className="bg-dark hover:bg-chilli text-ivory px-3.5 py-1.5 text-xs uppercase tracking-[0.14em] cursor-pointer"
                >
                  Save
                </button>
              </div>
              <input
                type="text"
                value={p.summary}
                onChange={(e) => {
                  const next = [...products];
                  next[idx] = { ...p, summary: e.target.value };
                  setProducts(next);
                }}
                className="w-full border border-ivory-border bg-white px-3 py-2 text-xs text-dark"
                aria-label={`${p.name} summary`}
              />
              <input
                type="text"
                placeholder="MOQ note (verified only)"
                value={p.moqNote ?? ''}
                onChange={(e) => {
                  const next = [...products];
                  next[idx] = { ...p, moqNote: e.target.value || null };
                  setProducts(next);
                }}
                className="w-full border border-ivory-border bg-white px-3 py-2 text-xs text-dark"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
