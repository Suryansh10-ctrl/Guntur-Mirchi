import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SpecimenPlate } from '@/components/editorial/SpecimenPlate';
import { getPublishedVarieties } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Chilli Varieties',
  description:
    'Editorial dossier of benchmark Guntur red chilli varieties: Teja (S17), Sannam 334, 341, Byadgi, Devanur Deluxe (DD), and Armoor.',
  alternates: { canonical: '/varieties' },
};

export default async function VarietiesPage() {
  const varieties = await getPublishedVarieties();

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Chilli Portfolio
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
            Benchmark Varieties
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl leading-relaxed">
            Each variety dossier documents commercial traits, grading context, and
            applications. Heat (SHU) and colour (ASTA) figures are published strictly with
            source citations once verified lab records are provided.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 divide-y divide-ivory-border">
          {varieties.map((v, i) => (
            <article
              key={v.slug}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 lg:py-12 items-center"
            >
              <div className={i % 2 === 1 ? 'lg:col-span-5 lg:order-2' : 'lg:col-span-5'}>
                <SpecimenPlate
                  title={v.name}
                  code={v.tradeCode}
                  aspect="editorial"
                  tone={i % 2 === 0 ? 'ivory' : 'obsidian'}
                  photoUrl={v.image.url}
                  photoAlt={v.image.alt}
                  photoCredit={v.image.credit}
                  isNeutralPlaceholder={v.image.isNeutralPlaceholder}
                />
              </div>
              <div
                className={
                  i % 2 === 1
                    ? 'lg:col-span-7 lg:order-1 lg:pr-8 space-y-4'
                    : 'lg:col-span-7 lg:pl-8 space-y-4'
                }
              >
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em]">
                  <span className="tabular-nums text-copper-dark font-medium">
                    0{i + 1}
                  </span>
                  <span className="text-muted-umber">{v.origin}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl text-dark">{v.name}</h2>
                <p className="text-sm sm:text-base text-muted-umber leading-relaxed max-w-xl">
                  {v.tagline}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-muted-umber border-t border-ivory-border">
                  <span>
                    SHU:{' '}
                    <strong className="text-dark">
                      {v.specs.shuMin !== null && v.specs.shuMax !== null && v.specs.shuSource
                        ? `${v.specs.shuMin.toLocaleString('en-IN')}–${v.specs.shuMax.toLocaleString('en-IN')}`
                        : 'Pending sourced COA'}
                    </strong>
                  </span>
                  <span>
                    ASTA:{' '}
                    <strong className="text-dark">
                      {v.specs.astaMin !== null && v.specs.astaMax !== null && v.specs.astaSource
                        ? `${v.specs.astaMin}–${v.specs.astaMax}`
                        : 'Pending sourced COA'}
                    </strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link
                    href={`/varieties/${v.slug}`}
                    className="inline-flex items-center gap-2 bg-dark text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em] hover:bg-chilli transition-colors"
                  >
                    Open Specification Dossier
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/market-prices?variety=${v.slug}`}
                    className="inline-flex items-center gap-2 border border-dark text-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] hover:bg-dark hover:text-ivory transition-colors"
                  >
                    Price History
                  </Link>
                  <Link
                    href={`/enquiry?variety=${v.slug}`}
                    className="inline-flex items-center gap-2 text-chilli border-b border-chilli px-1 py-2 text-xs uppercase tracking-[0.14em] font-medium"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
