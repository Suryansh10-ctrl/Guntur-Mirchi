import type { Metadata } from 'next';
import { Besley } from 'next/font/google';

// Used only by direction B on the comparison pages.
const besley = Besley({ subsets: ['latin'], variable: '--font-besley', display: 'swap', preload: false });

/** For the team, designers and printers. Reachable by address, never in search results. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function BrandLayout({ children }: { children: React.ReactNode }) {
  return <div className={besley.variable}>{children}</div>;
}
