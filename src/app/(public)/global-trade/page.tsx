import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TradeSchematic } from '@/components/editorial/TradeSchematic';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Export & Global Trade',
  description:
    'B2B sourcing workflow, documentation enquiry readiness, and global trade desk routing from Guntur, Andhra Pradesh.',
  alternates: { canonical: '/global-trade' },
};

export default async function GlobalTradePage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                International &amp; Bulk Desk
              </p>
              <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
                Export &amp; Global Trade
              </h1>
              <p className="text-sm sm:text-base text-neutral-warm leading-relaxed max-w-xl">
                Structured enquiry pathways for importers, exporters, bulk traders, and
                spice manufacturers sourcing from Guntur. Confirmed export regions and
                regulatory certificates are listed only once verified by the owner.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/enquiry?type=export"
                  className="inline-flex items-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs uppercase tracking-[0.16em]"
                >
                  Open Export Enquiry <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/quality-specifications"
                  className="border border-charcoal-border hover:border-copper-light text-ivory px-5 py-3 text-xs uppercase tracking-[0.16em]"
                >
                  Quality &amp; Specs
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6">
              <TradeSchematic />
            </div>
          </div>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-14">
          <div className="grid grid-cols-1 md:grid-cols-4 border-t border-ivory-border">
            {[
              {
                step: '01',
                title: 'Requirement Brief',
                body: 'Share target variety, stem/stemless format, estimated volume, packing preference, and destination market.',
              },
              {
                step: '02',
                title: 'Lot & Spec Review',
                body: 'Confirm available seasonal lots, grading bracket, sample options, and testing requirements.',
              },
              {
                step: '03',
                title: 'Documentation Check',
                body: 'Align required certificates, phytosanitary inspection, COA, and shipping Incoterms prior to contracting.',
              },
              {
                step: '04',
                title: 'Contract & Dispatch',
                body: 'Finalise commercial terms in writing with confirmed pricing, packing list, and dispatch schedule.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="py-8 md:pr-6 border-b md:border-b-0 md:border-r last:md:border-r-0 border-ivory-border space-y-2.5"
              >
                <span className="text-xs tabular-nums uppercase tracking-[0.2em] text-copper-dark">
                  Step {s.step}
                </span>
                <h2 className="font-display text-2xl text-dark">{s.title}</h2>
                <p className="text-sm text-muted-umber leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 border-t border-ivory-border pt-10">
            <div className="space-y-3">
              <h2 className="font-display text-3xl text-dark">
                Verified Export Regions
              </h2>
              {settings.verifiedExportRegions.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-2">
                  {settings.verifiedExportRegions.map((region) => (
                    <span
                      key={region}
                      className="border border-ivory-border bg-white/75 px-3 py-1.5 text-sm text-dark"
                    >
                      {region}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-umber leading-relaxed">
                  Destination markets are intentionally not listed until confirmed with
                  verified shipping records by the owner. Use the enquiry form to check
                  serviceability for your destination port or country.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-3xl text-dark">Enquiry Types Supported</h2>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {[
                  { label: 'Export Enquiry', type: 'export' },
                  { label: 'Import Enquiry', type: 'import' },
                  { label: 'Bulk Purchase', type: 'bulk_purchase' },
                  { label: 'Distribution', type: 'distribution' },
                ].map((item) => (
                  <Link
                    key={item.type}
                    href={`/enquiry?type=${item.type}`}
                    className="border border-dark px-4 py-2 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
