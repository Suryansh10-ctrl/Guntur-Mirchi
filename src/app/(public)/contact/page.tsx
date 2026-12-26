import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact details and verified trading-desk location for Guntur Mirchi in Guntur, Andhra Pradesh, India.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">Contact</p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
            Guntur Trading Desk
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl">
            For bulk quotations, export queries, or sample requests, use the Business
            Enquiry form for tracked response handling.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl text-dark">Verified Desk Details</h2>
              <dl className="divide-y divide-ivory-border border-y border-ivory-border text-sm">
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="text-muted-umber font-medium">Region</dt>
                  <dd className="col-span-2 text-dark">Guntur, Andhra Pradesh, India</dd>
                </div>
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="text-muted-umber font-medium">Address</dt>
                  <dd className="col-span-2 text-dark">
                    {settings.address ?? 'Pending owner verification (see CONTENT_NEEDED.md)'}
                  </dd>
                </div>
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="text-muted-umber font-medium">Phone</dt>
                  <dd className="col-span-2 text-dark tabular-nums">
                    {settings.phone ? (
                      <a href={`tel:${settings.phone}`} className="hover:text-chilli underline underline-offset-4">
                        {settings.phone}
                      </a>
                    ) : (
                      'Pending owner verification'
                    )}
                  </dd>
                </div>
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="text-muted-umber font-medium">Email</dt>
                  <dd className="col-span-2 text-dark">
                    {settings.email ? (
                      <a href={`mailto:${settings.email}`} className="hover:text-chilli underline underline-offset-4">
                        {settings.email}
                      </a>
                    ) : (
                      'Pending owner verification'
                    )}
                  </dd>
                </div>
                <div className="py-4 grid grid-cols-3 gap-4">
                  <dt className="text-muted-umber font-medium">Hours</dt>
                  <dd className="col-span-2 text-dark">
                    {settings.businessHours ?? 'Pending confirmation (IST)'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6 border border-ivory-border bg-white/75 p-6 sm:p-8 space-y-5 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.18em] text-copper-dark font-medium">
                  Fastest Commercial Route
                </p>
                <h2 className="font-display text-3xl text-dark">
                  Submit a Qualified Business Enquiry
                </h2>
                <p className="text-sm text-muted-umber leading-relaxed">
                  Share variety, grade preference, estimated volume, packing expectations,
                  and destination city or port so the desk receives complete details
                  upfront.
                </p>
              </div>
              <Link
                href="/enquiry"
                className="inline-block self-start bg-chilli hover:bg-chilli-hover text-ivory px-6 py-3.5 text-xs uppercase tracking-[0.16em]"
              >
                Open Business Enquiry Form
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
