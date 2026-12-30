import path from 'node:path';
import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import { oldPages } from './src/lib/old-links';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [50, 60, 75] },
  // The saved copy of the rate sheet is read while the site runs, so it has to be deployed too.
  outputFileTracingIncludes: { '/**': ['./content/prices/**'] },
  turbopack: { root: path.resolve(__dirname) },
  /** Addresses of the old site. Its hash links are handled on the homepage. */
  async redirects() {
    return Object.entries(oldPages).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      // The logo files under /brand stay open to search engines, the pages do not.
      ...['/brand', '/brand/applications/:path*', '/brand/directions/:path*', '/brand/price-states/:path*', '/design-system', '/presentation', '/spec-sheet'].map(
        (source) => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }),
      ),
    ];
  },
};

/** Articles and policies in content/ are written in MDX. */
export default createMDX({})(nextConfig);
