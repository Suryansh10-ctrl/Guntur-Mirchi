import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SpecimenPlate } from '@/components/editorial/SpecimenPlate';
import { getVarietyBySlug } from '@/lib/services/data-service';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const variety = await getVarietyBySlug(slug);
  if (!variety) return { title: 'Variety Not Found' };
  return {
    title: `${variety.name} Specifications & Market Reference`,
    description: variety.tagline,
    alternates: { canonical: `/varieties/${variety.slug}` },
  };
}

export default async function VarietyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const variety = await getVarietyBySlug(slug);
  if (!variety) notFound();

  const specRows: { label: string; value: string; source?: string | null }[] = [
    { label: 'Trade Code', value: variety.tradeCode ?? 'Standard yard listing' },
    { label: 'Origin Belt', value: variety.origin },
    {
      label: 'Pod Length',
      value: variety.specs.podLength ?? 'Pending verified specification',
    },
    {
      label: 'Skin Texture',
      value: variety.specs.skinTexture ?? 'Confirmed per arriving lot',
    },
    {
      label: 'Stem Options',
      value: variety.specs.stemOptions ?? 'With stem / stemless — confirm per lot',
    },
    {
      label: 'Moisture Tolerance',
      value: variety.specs.moistureMax ?? 'Confirmed per buyer contract & COA',
    },
    {
      label: 'Heat Value (SHU)',
      value:
        variety.specs.shuMin !== null &&
        variety.specs.shuMax !== null &&
        variety.specs.shuSource
          ? `${variety.specs.shuMin.toLocaleString('en-IN')} – ${variety.specs.shuMax.toLocaleString('en-IN')} SHU`
          : 'Not published until lab source is confirmed',
      source: variety.specs.shuSource,
    },
    {
      label: 'Colour Value (ASTA)',
      value:
        variety.specs.astaMin !== null &&
        variety.specs.astaMax !== null &&
        variety.specs.astaSource
          ? `${variety.specs.astaMin} – ${variety.specs.astaMax} ASTA`
          : 'Not published until lab source is confirmed',
      source: variety.specs.astaSource,
    },
    {
      label: 'Foreign Matter Max',
      value: variety.specs.foreignMatterMax ?? 'Confirmed per lot inspection',
    },
    {
      label: 'Broken / Loose Seed',
      value: variety.specs.brokenSeedMax ?? 'Confirmed per grade & lot sample',
    },
  ];

  return (
    <div>
      {/* Dark Header */}
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-8">
          <Link
            href="/varieties"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-neutral-warm hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Varieties
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                Variety Dossier {variety.tradeCode ? `· ${variety.tradeCode}` : ''}
              </p>
              <h1 className="font-display text-4xl sm:text-6xl leading-[1.03]">
                {variety.name}
              </h1>
              <p className="text-base sm:text-lg text-neutral-warm max-w-2xl leading-relaxed">
                {variety.tagline}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/enquiry?variety=${variety.slug}`}
                  className="inline-flex items-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs font-medium uppercase tracking-[0.16em]"
                >
                  Enquire About {variety.shortName}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/market-prices?variety=${variety.slug}`}
                  className="inline-flex items-center gap-2 border border-charcoal-border hover:border-copper-light text-ivory px-5 py-3 text-xs font-medium uppercase tracking-[0.16em]"
                >
                  View Price History
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <SpecimenPlate
                title={variety.name}
                code={variety.tradeCode}
                aspect="editorial"
                tone="burgundy"
                photoUrl={variety.image.url}
                photoAlt={variety.image.alt}
                photoCredit={variety.image.credit}
                isNeutralPlaceholder={variety.image.isNeutralPlaceholder}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Ivory Specification Sheet */}
      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Narrative, Characteristics & Applications */}
            <div className="lg:col-span-6 space-y-10">
              <div className="space-y-3">
                <h2 className="font-display text-3xl text-dark">Overview</h2>
                <p className="text-sm sm:text-base text-muted-umber leading-relaxed">
                  {variety.description}
                </p>
              </div>

              <div className="space-y-3 pt-6 border-t border-ivory-border">
                <h2 className="font-display text-2xl text-dark">
                  Physical Characteristics
                </h2>
                <ul className="space-y-2 text-sm text-muted-umber list-disc pl-5">
                  {variety.physicalCharacteristics.map((trait) => (
                    <li key={trait}>{trait}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-6 border-t border-ivory-border">
                <h2 className="font-display text-2xl text-dark">Commercial Applications</h2>
                <ul className="space-y-2 text-sm text-muted-umber list-disc pl-5">
                  {variety.applications.map((app) => (
                    <li key={app}>{app}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Specification Ledger */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-end justify-between border-b border-dark pb-3">
                <h2 className="font-display text-3xl text-dark">Specification Sheet</h2>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-umber">
                  Source-Gated
                </span>
              </div>
              <dl className="divide-y divide-ivory-border border-b border-ivory-border bg-white/60">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-4 py-3.5 text-sm"
                  >
                    <dt className="sm:col-span-5 text-muted-umber font-medium">
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-7 text-dark">
                      <div>{row.value}</div>
                      {row.source && (
                        <div className="text-[11px] text-copper-dark mt-0.5">
                          Source: {row.source}
                        </div>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-muted-umber leading-relaxed">
                Exact lot chemistry (SHU pungency, ASTA colour, moisture, aflatoxin, and
                residue tests) varies by crop season and storage. Request a lot-specific
                Certificate of Analysis (COA) with your enquiry.
              </p>
              <div className="pt-4">
                <Link
                  href={`/enquiry?variety=${variety.slug}`}
                  className="inline-flex items-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs uppercase tracking-[0.16em]"
                >
                  Request Lot Spec &amp; Quotation
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
