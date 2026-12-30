import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

// Ensure cookies() throws/returns empty as an unauthenticated request
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => undefined,
  }),
}));

import { GET as getAdminPrices, POST as postAdminPrices } from '@/app/api/admin/prices/route';
import { POST as importAdminPrices } from '@/app/api/admin/prices/import/route';
import { GET as getAdminEnquiries } from '@/app/api/admin/enquiries/route';
import { GET as getAdminArticles, POST as postAdminArticles } from '@/app/api/admin/articles/route';
import { GET as getAdminSettings, PATCH as patchAdminSettings } from '@/app/api/admin/settings/route';
import { GET as getPriceAudit } from '@/app/api/admin/price-audit/route';
import { GET as getAdminVarieties } from '@/app/api/admin/varieties/route';
import { GET as getAdminProducts } from '@/app/api/admin/products/route';

function makeReq(url: string, method = 'GET', body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
}

describe('Protected Admin APIs reject unauthenticated callers (401)', () => {
  it('rejects GET /api/admin/prices', async () => {
    const res = await getAdminPrices(makeReq('http://localhost/api/admin/prices'));
    expect(res.status).toBe(401);
  });

  it('rejects POST /api/admin/prices', async () => {
    const res = await postAdminPrices(makeReq('http://localhost/api/admin/prices', 'POST', {}));
    expect(res.status).toBe(401);
  });

  it('rejects POST /api/admin/prices/import', async () => {
    const res = await importAdminPrices(
      makeReq('http://localhost/api/admin/prices/import', 'POST', { csvText: 'a,b\n1,2' })
    );
    expect(res.status).toBe(401);
  });

  it('rejects GET /api/admin/price-audit', async () => {
    const res = await getPriceAudit();
    expect(res.status).toBe(401);
  });

  it('rejects GET /api/admin/enquiries', async () => {
    const res = await getAdminEnquiries(makeReq('http://localhost/api/admin/enquiries'));
    expect(res.status).toBe(401);
  });

  it('rejects GET and POST /api/admin/articles', async () => {
    expect((await getAdminArticles()).status).toBe(401);
    expect((await postAdminArticles(makeReq('http://localhost/api/admin/articles', 'POST', {}))).status).toBe(401);
  });

  it('rejects GET and PATCH /api/admin/settings', async () => {
    expect((await getAdminSettings()).status).toBe(401);
    expect((await patchAdminSettings(makeReq('http://localhost/api/admin/settings', 'PATCH', {}))).status).toBe(401);
  });

  it('rejects GET /api/admin/varieties and /api/admin/products', async () => {
    expect((await getAdminVarieties()).status).toBe(401);
    expect((await getAdminProducts()).status).toBe(401);
  });
});
