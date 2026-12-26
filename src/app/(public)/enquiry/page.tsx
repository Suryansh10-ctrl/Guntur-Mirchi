import type { Metadata } from 'next';
import { BusinessEnquiryForm } from '@/components/forms/BusinessEnquiryForm';
import { getPublishedVarieties } from '@/lib/services/data-service';
import type { EnquiryType } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Business Enquiry',
  description:
    'Submit a qualified bulk purchase, export, import, distribution, or general trade enquiry to Guntur Mirchi.',
  alternates: { canonical: '/enquiry' },
};

const VALID_TYPES: EnquiryType[] = [
  'bulk_purchase',
  'export',
  'import',
  'distribution',
  'general',
];

export default async function EnquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ variety?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const varieties = await getPublishedVarieties();
  const defaultType: EnquiryType =
    sp.type && VALID_TYPES.includes(sp.type as EnquiryType)
      ? (sp.type as EnquiryType)
      : 'bulk_purchase';

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Trade Desk Intake
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
            Business Enquiry
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl leading-relaxed">
            For bulk purchases, export/import lots, distribution partnerships, and general
            trade questions. Every submission receives a unique reference ID.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 border border-ivory-border bg-white/75 p-5 sm:p-8 lg:p-10">
              <BusinessEnquiryForm
                defaultVariety={sp.variety}
                defaultType={defaultType}
                varietyOptions={varieties.map((v) => ({ slug: v.slug, name: v.name }))}
              />
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="border-t border-dark pt-5 space-y-3">
                <h2 className="font-display text-2xl text-dark">What Helps Us Respond Faster</h2>
                <ul className="space-y-2 text-sm text-muted-umber list-disc pl-5">
                  <li>Specific variety &amp; grade preference (e.g., Teja S17, Sannam 334)</li>
                  <li>Whole with-stem, stemless, crushed, or ground format</li>
                  <li>Estimated volume and target packing weight</li>
                  <li>Required lab certifications or destination-market testing</li>
                  <li>Delivery city or destination port</li>
                </ul>
              </div>
              <div className="border-t border-ivory-border pt-5 text-xs text-muted-umber leading-relaxed">
                Submitted details are used solely to review and respond to your enquiry.
                We do not sell contact information to third parties.
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
