import type { Metadata, Viewport } from 'next';
import { Anek_Telugu, Newsreader } from 'next/font/google';
import { social } from '@/lib/site';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-newsreader',
  display: 'swap',
});

// Only the Latin file is preloaded. The Telugu file is 400KB, so the browser
// fetches it only on pages that show Telugu text. The logo is outlined.
const anek = Anek_Telugu({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-anek',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://gunturmirchi.in'),
  title: { default: 'Guntur Mirchi', template: '%s | Guntur Mirchi' },
  description: 'Dried red chillies from Guntur, with market rates published for everyone to see.',
  openGraph: social,
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#8f1d18' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${anek.variable}`}>
      <body>
        <a href="#main" className="btn fixed top-2 left-2 z-50 bg-soil text-husk not-focus:sr-only">
          Skip the menu
        </a>
        {children}
      </body>
    </html>
  );
}
