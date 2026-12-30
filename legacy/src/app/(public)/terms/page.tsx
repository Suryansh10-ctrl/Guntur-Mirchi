import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms governing website access, informational market price records, and business enquiries.',
  alternates: { canonical: '/terms' },
};

export default async function TermsPage() {
  const settings = await getSiteSettings();
  return (
    <section className="surface-ivory bg-ivory text-dark">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-6">
        <p className="text-xs uppercase tracking-[0.22em] text-copper-dark font-medium">
          Legal · Draft Pending Owner Legal Review
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-dark">
          Terms and Conditions
        </h1>
        <p className="text-xs text-muted-umber">
          Entity: {settings.legalEntity ?? '[Pending Owner Legal Entity Confirmation]'}
        </p>
        <div className="space-y-5 text-sm text-muted-umber leading-relaxed border-t border-ivory-border pt-6">
          <h2 className="font-display text-2xl text-dark">1. Informational Market Data</h2>
          <p>
            Chilli prices, arrivals, and historical charts published on this platform are
            provided strictly for informational reference. They do not constitute binding
            quotations, offers to sell, or commodity trading advice. Any record marked
            &ldquo;demonstration&rdquo; or &ldquo;unavailable&rdquo; must never be relied
            upon for commercial contracting.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">2. Enquiries &amp; Contracts</h2>
          <p>
            Submitting a Business Enquiry does not create a binding purchase or supply
            agreement. Final pricing, specifications, moisture tolerances, inspection
            terms, packing, and shipping obligations apply only once agreed in writing.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">3. Specifications &amp; Imagery</h2>
          <p>
            Natural agricultural products vary across harvests, lots, and storage periods.
            Verified SHU, ASTA, and laboratory values apply strictly to the cited source or
            lot Certificate of Analysis.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">4. Jurisdiction</h2>
          <p>
            Governing law and jurisdiction clauses should be finalized by legal counsel in
            Andhra Pradesh, India prior to production launch.
          </p>
        </div>
      </div>
    </section>
  );
}
