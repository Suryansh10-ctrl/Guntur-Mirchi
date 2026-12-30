import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'About',
  description:
    'About Guntur Mirchi — our origin context in Guntur, Andhra Pradesh, trading principles, and approach to transparent spice market data.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      {/* Dark Editorial Header */}
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-5">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">About</p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04] max-w-4xl">
            Grounded in Guntur&apos;s chilli heritage. Built around factual trade.
          </h1>
          <p className="text-base sm:text-lg text-neutral-warm max-w-2xl leading-relaxed">
            Guntur Mirchi connects market-yard visibility with disciplined commercial
            enquiries for buyers across spice processing, wholesale, and distribution.
          </p>
        </div>
      </section>

      {/* Main Editorial Narrative */}
      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-4">
              <h2 className="font-display text-3xl text-dark">Company Record</h2>
              <dl className="divide-y divide-ivory-border border-y border-ivory-border text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted-umber">Trading Origin</dt>
                  <dd className="font-medium text-right">Guntur, AP, India</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted-umber">Legal Entity</dt>
                  <dd className="font-medium text-right">
                    {settings.legalEntity ?? 'Pending confirmation'}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-muted-umber">Founding Year</dt>
                  <dd className="font-medium text-right">
                    {settings.foundingLabel ?? 'Pending confirmation'}
                  </dd>
                </div>
              </dl>
              {settings.relatedBrandNote && settings.relatedBrandUrl && (
                <p className="text-xs text-muted-umber leading-relaxed pt-2">
                  Related digital brand:{' '}
                  <a
                    href={settings.relatedBrandUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-chilli underline underline-offset-4"
                  >
                    {settings.relatedBrandNote}
                  </a>
                </p>
              )}
            </div>

            <div className="lg:col-span-8 space-y-6 text-base text-muted-umber leading-relaxed max-w-3xl">
              <h2 className="font-display text-3xl sm:text-4xl text-dark">
                Why credibility starts with honest information
              </h2>
              <p>
                Global and domestic chilli buyers face noisy pricing, recycled brochures,
                and inconsistent specifications. Rather than publishing unverified claims or
                generic stock stats, this platform commits to documenting every figure —
                from daily yard rates to laboratory parameters — with a clear source and
                verification status.
              </p>
              <p>
                As the owner confirms legal entity details, historical milestones,
                certifications, and product-level lab certificates, they are published
                directly through the administrative catalog so every statement on this
                site stays current and verifiable.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-ivory-border">
                <div className="space-y-2">
                  <h3 className="font-display text-2xl text-dark">For Bulk &amp; Trade Buyers</h3>
                  <p className="text-sm leading-relaxed">
                    Structured variety dossiers, grading taxonomy, and enquiry capture
                    designed to qualify real quantities, stem preferences, and testing
                    needs quickly.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-2xl text-dark">For Farmers &amp; Local Traders</h3>
                  <p className="text-sm leading-relaxed">
                    High-contrast ivory market sheets readable outdoors on mobile screens,
                    clear units (₹ per quintal), IST timestamps, and honest stale-data
                    warnings.
                  </p>
                </div>
              </div>
              <div className="pt-4 flex flex-wrap gap-3">
                <Link
                  href="/market-prices"
                  className="bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em]"
                >
                  Open Market Prices
                </Link>
                <Link
                  href="/enquiry"
                  className="border border-dark px-5 py-3 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory"
                >
                  Business Enquiry
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
