import type { MetadataRoute } from 'next';
import { articles } from '@/lib/articles';
import { policies } from '@/lib/policies';
import { priceBook } from '@/lib/prices/source';
import { site } from '@/lib/site';
import { varieties } from '@/lib/varieties';

export const revalidate = 3600;

/** Every page a buyer can find in a search. Dates are given only where they are real. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { days } = await priceBook();
  const latest = days.at(-1)?.marketDate;
  const page = (path: string, lastModified?: string) => ({
    url: `${site.url}${path}`,
    ...(lastModified ? { lastModified } : {}),
  });
  return [
    page('', latest),
    page('/prices', latest),
    page('/varieties'),
    ...varieties.map((v) => page(`/varieties/${v.id}`, latest)),
    ...['/quality', '/products', '/export', '/about', '/enquiry', '/contact'].map((path) => page(path)),
    page('/insights', latest),
    ...articles.map((a) => page(`/insights/${a.slug}`, a.published)),
    ...policies.map((p) => page(`/${p.slug}`)),
    ...[...days].reverse().map((d) => page(`/prices/${d.marketDate}`, d.marketDate)),
  ];
}
