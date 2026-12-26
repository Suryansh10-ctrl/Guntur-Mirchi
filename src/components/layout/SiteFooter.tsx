import Link from 'next/link';
import { BrandLogo } from '@/components/brand/Logo';
import type { SiteSettingsDTO } from '@/lib/types';

export function SiteFooter({ settings }: { settings: SiteSettingsDTO }) {
  const activeSocials = Object.entries(settings.socialLinks).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  return (
    <footer className="bg-obsidian text-ivory border-t border-charcoal-border">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-18">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block" aria-label="Guntur Mirchi home">
              <BrandLogo variant="light-on-dark" showSubtitle />
            </Link>
            <p className="text-sm leading-relaxed text-neutral-warm max-w-sm">
              Spice and commodity trading information, variety reference, and B2B
              enquiry desk rooted in Guntur, Andhra Pradesh, India.
            </p>
            {settings.foundingLabel && (
              <p className="text-xs uppercase tracking-[0.16em] text-copper-light">
                {settings.foundingLabel}
              </p>
            )}
            {settings.legalEntity && (
              <p className="text-xs text-neutral-warm">Entity: {settings.legalEntity}</p>
            )}
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.18em] text-copper-light font-medium">
              Explore
            </h2>
            <ul className="space-y-2.5 text-sm text-neutral-warm">
              <li><Link href="/" className="hover:text-ivory transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-ivory transition-colors">About</Link></li>
              <li><Link href="/market-prices" className="hover:text-ivory transition-colors">Market Prices</Link></li>
              <li><Link href="/market-updates" className="hover:text-ivory transition-colors">Daily Updates</Link></li>
              <li><Link href="/global-trade" className="hover:text-ivory transition-colors">Global Trade</Link></li>
              <li><Link href="/insights" className="hover:text-ivory transition-colors">Insights</Link></li>
            </ul>
          </div>

          {/* Varieties & Products */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.18em] text-copper-light font-medium">
              Varieties &amp; Products
            </h2>
            <ul className="space-y-2.5 text-sm text-neutral-warm">
              <li><Link href="/varieties/teja-s17" className="hover:text-ivory transition-colors">Teja (S17)</Link></li>
              <li><Link href="/varieties/sannam-334" className="hover:text-ivory transition-colors">Sannam 334</Link></li>
              <li><Link href="/varieties/341" className="hover:text-ivory transition-colors">341 Variety</Link></li>
              <li><Link href="/varieties/byadgi" className="hover:text-ivory transition-colors">Byadgi</Link></li>
              <li><Link href="/varieties/devanur-deluxe" className="hover:text-ivory transition-colors">Devanur Deluxe (DD)</Link></li>
              <li><Link href="/products" className="hover:text-ivory transition-colors">Chilli Powder &amp; Products</Link></li>
              <li><Link href="/quality-specifications" className="hover:text-ivory transition-colors">Quality &amp; Specifications</Link></li>
            </ul>
          </div>

          {/* Verified Contacts */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs uppercase tracking-[0.18em] text-copper-light font-medium">
              Trading Desk
            </h2>
            <div className="space-y-2 text-sm text-neutral-warm leading-relaxed">
              <p>Guntur, Andhra Pradesh, India</p>
              {settings.address ? (
                <p>{settings.address}</p>
              ) : (
                <p className="text-xs italic text-neutral-warm/80">
                  Verified street address pending confirmation.
                </p>
              )}
              {settings.phone && (
                <p className="tabular-nums">
                  Tel:{' '}
                  <a href={`tel:${settings.phone}`} className="text-ivory hover:text-copper-light">
                    {settings.phone}
                  </a>
                </p>
              )}
              {settings.email && (
                <p>
                  Email:{' '}
                  <a href={`mailto:${settings.email}`} className="text-ivory hover:text-copper-light">
                    {settings.email}
                  </a>
                </p>
              )}
              {settings.businessHours && <p className="text-xs">{settings.businessHours}</p>}
            </div>

            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {activeSocials.map(([network, url]) => (
                  <a
                    key={network}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-charcoal-border px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] text-neutral-warm hover:text-ivory hover:border-copper-light transition-colors"
                  >
                    {network}
                  </a>
                ))}
              </div>
            )}

            <div className="pt-2">
              <Link
                href="/enquiry"
                className="inline-block bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors"
              >
                Submit Business Enquiry
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 pt-6 border-t border-charcoal-border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-neutral-warm">
          <p>
            © {new Date().getFullYear()} {settings.legalEntity || settings.brandName}. All
            market rates published are informational unless confirmed in writing.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-ivory transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-ivory transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/contact" className="hover:text-ivory transition-colors">
              Contact
            </Link>
            <Link href="/admin/login" className="hover:text-copper-light transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
