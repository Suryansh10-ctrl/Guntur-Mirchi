import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SpecimenPlate } from '@/components/editorial/SpecimenPlate';
import { getPublishedProducts, getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Chilli Powder & Products',
  description:
    'Bulk whole dried chillies, stemless pods, ground red chilli powder, and crushed chilli flakes supplied against lot enquiry.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getSiteSettings(),
  ]);

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Product Formats
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">
            Chilli Powder &amp; Products
          </h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl leading-relaxed">
            Bulk-oriented supply formats tailored for spice processors, wholesalers,
            hospitality kitchens, and food manufacturers. Exact packaging weights and MOQ
            are confirmed against each enquiry.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 divide-y divide-ivory-border">
          {products.map((product, i) => (
            <article
              key={product.slug}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 items-start"
            >
              <div className="lg:col-span-4">
                <SpecimenPlate
                  title={product.name}
                  code={product.category.toUpperCase()}
                  aspect="editorial"
                  tone={i % 2 === 0 ? 'obsidian' : 'ivory'}
                  photoUrl={product.image.url}
                  photoAlt={product.image.alt}
                  photoCredit={product.image.credit}
                  isNeutralPlaceholder={product.image.isNeutralPlaceholder}
                />
              </div>
              <div className="lg:col-span-8 space-y-4">
                <p className="text-xs uppercase tracking-[0.18em] text-copper-dark font-medium">
                  Format · {product.category}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-dark">
                  {product.name}
                </h2>
                <p className="text-sm sm:text-base text-muted-umber leading-relaxed max-w-2xl">
                  {product.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-ivory-border text-sm">
                  <div>
                    <h3 className="text-xs uppercase tracking-[0.14em] text-muted-umber mb-1.5">
                      Specifications
                    </h3>
                    <ul className="space-y-1 text-dark">
                      {product.specs.map((s) => (
                        <li key={s.label}>
                          <span className="text-muted-umber">{s.label}:</span> {s.value}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-[0.14em] text-muted-umber mb-1.5">
                      Packaging &amp; MOQ
                    </h3>
                    <ul className="space-y-1 text-dark">
                      {product.packagingOptions.map((opt) => (
                        <li key={opt}>{opt}</li>
                      ))}
                      {product.moqNote && (
                        <li className="text-muted-umber">MOQ: {product.moqNote}</li>
                      )}
                    </ul>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    href={`/enquiry?variety=${encodeURIComponent(product.name)}`}
                    className="inline-flex items-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs uppercase tracking-[0.14em]"
                  >
                    Enquire About This Format
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {settings.relatedBrandNote && settings.relatedBrandUrl && (
            <div className="pt-10 text-sm text-muted-umber">
              For smaller direct packs, visit the owner-confirmed companion store:{' '}
              <a
                href={settings.relatedBrandUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-chilli underline underline-offset-4"
              >
                {settings.relatedBrandNote}
              </a>
              .
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
