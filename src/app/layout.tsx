import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, DM_Sans } from 'next/font/google';
import './globals.css';
import { getSiteUrl } from '@/lib/utils';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#141211',
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Guntur Mirchi — Spice & Commodity Trading House',
    template: '%s | Guntur Mirchi',
  },
  description:
    'Chilli market price intelligence, benchmark variety specifications, and B2B spice trading enquiries rooted in Guntur, Andhra Pradesh, India.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Guntur Mirchi',
    title: 'Guntur Mirchi — Spice & Commodity Trading House',
    description:
      'Connecting the heritage of India’s chilli capital with disciplined market data and commercial B2B spice enquiries.',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/brand/favicon.svg',
    shortcut: '/brand/favicon.svg',
    apple: '/brand/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen bg-obsidian text-ivory font-sans antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
