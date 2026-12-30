import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

/** Until launch nothing may be indexed: the pages still show open questions. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_LAUNCH !== 'true') return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site.url}/sitemap.xml` };
}
