import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/utils';
import {
  getPublishedArticles,
  getPublishedVarieties,
} from '@/lib/services/data-service';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    '',
    '/about',
    '/market-prices',
    '/market-updates',
    '/varieties',
    '/quality-specifications',
    '/products',
    '/global-trade',
    '/insights',
    '/contact',
    '/enquiry',
    '/privacy-policy',
    '/terms',
  ];

  const [varieties, articles] = await Promise.all([
    getPublishedVarieties(),
    getPublishedArticles({ limit: 100 }),
  ]);

  const now = new Date();
  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: route === '/market-prices' ? ('daily' as const) : ('weekly' as const),
      priority: route === '' ? 1 : route === '/market-prices' ? 0.95 : 0.8,
    })),
    ...varieties.map((v) => ({
      url: `${baseUrl}/varieties/${v.slug}`,
      lastModified: v.updatedAt ? new Date(v.updatedAt) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...articles.map((a) => ({
      url: `${baseUrl}/insights/${a.slug}`,
      lastModified: a.publishedAt ? new Date(a.publishedAt) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
