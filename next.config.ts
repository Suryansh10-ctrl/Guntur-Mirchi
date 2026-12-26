import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: true,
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
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      {
        source: '/api/admin/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ];
  },
  async redirects() {
    /**
     * [TO CONFIRM: Legacy URL Redirects]
     * Once the owner supplies the existing sitemap.xml / URL inventory from gunturmirchi.in,
     * map every changed legacy path here as a permanent (301/308) redirect.
     */
    return [
      { source: '/prices', destination: '/market-prices', permanent: true },
      { source: '/live-prices', destination: '/market-prices', permanent: true },
      { source: '/daily-prices', destination: '/market-prices', permanent: true },
      { source: '/rates', destination: '/market-prices', permanent: true },
      { source: '/chilli-varieties', destination: '/varieties', permanent: true },
      { source: '/export', destination: '/global-trade', permanent: true },
      { source: '/blog', destination: '/insights', permanent: true },
      { source: '/privacy', destination: '/privacy-policy', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
    ];
  },
};

export default nextConfig;
