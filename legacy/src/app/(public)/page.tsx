import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { HeroEntrance, Reveal } from '@/components/motion/Reveal';
import { SpecimenPlate } from '@/components/editorial/SpecimenPlate';
import { TradeSchematic } from '@/components/editorial/TradeSchematic';
import { MarketPreviewStrip } from '@/components/market/MarketPreviewStrip';
import { ARTICLE_CATEGORY_LABELS, formatIstDateTime } from '@/lib/market/utils';
import {
  getMarketSummary,
  getPublishedArticles,
  getPublishedVarieties,
  getSiteSettings,
} from '@/lib/services/data-service';
import { getSiteUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Guntur Mirchi — From the Heart of Guntur',
  description:
    'Chilli market price intelligence, core Guntur varieties (Teja S17, Sannam 334, 341, Byadgi, Devanur Deluxe), and B2B spice trade enquiries.',
  alternates: { canonical: '/' },
};

const CORE_SLUGS = ['teja-s17', 'sannam-334', '341', 'byadgi', 'devanur-deluxe'];

export default async function HomePage() {
  const [settings, summary, varieties, articles] = await Promise.all([
    getSiteSettings(),
    getMarketSummary(),
    getPublishedVarieties(),
    getPublishedArticles({ limit: 3 }),
  ]);

  const featuredVarieties = CORE_SLUGS.map((slug) =>
    varieties.find((v) => v.slug === slug)
  ).filter((v): v is NonNullable<typeof v> => Boolean(v));

  const heroHeadline = settings.headlineInternationalEnabled
    ? 'From the Heart of Guntur. To the World.'
    : 'From the Heart of Guntur. Built for Spice Trade.';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.legalEntity || settings.brandName,
    url: getSiteUrl(),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Guntur',
      addressRegion: 'Andhra Pradesh',
      addressCountry: 'IN',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO */}
      <section className="relative bg-obsidian text-ivory overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <HeroEntrance className="lg:col-span-7 space-y-6 lg:space-y-8">
              <p className="text-xs uppercase tracking-[0.24em] text-copper-light">
                Guntur · Andhra Pradesh, India
                {settings.foundingLabel ? ` · ${settings.foundingLabel}` : ''}
              </p>
              <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-[4.75rem] leading-[1.02] tracking-[-0.025em] text-ivory">
                {heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-neutral-warm max-w-xl leading-relaxed">
                Connecting the heritage of India&apos;s chilli capital with the evolving
                demands of global spice markets.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/varieties"
                  className="inline-flex items-center justify-center gap-2 bg-chilli hover:bg-chilli-hover text-ivory px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors"
                >
                  Explore Our Varieties
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/market-prices"
                  className="inline-flex items-center justify-center gap-2 border border-charcoal-border hover:border-copper-light text-ivory px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors"
                >
                  Discover Market Prices
                </Link>
              </div>
            </HeroEntrance>

            <HeroEntrance delay={0.12} className="lg:col-span-5">
              <SpecimenPlate
                title="Guntur Red Chillies"
                code="Origin Plate"
                aspect="hero"
                tone="burgundy"
                photoUrl="/images/hero-chillies.jpg"
                photoAlt="Sun-dried red chillies on dark slate — illustrative editorial hero visual"
                photoCredit="AI-generated editorial visual · Owner photography pending"
                isNeutralPlaceholder={false}
              />
            </HeroEntrance>
          </div>
        </div>
        <div className="border-t border-charcoal-border bg-charcoal/70">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="uppercase tracking-[0.14em] text-neutral-warm block text-[10px]">
                Reference Market
              </span>
              <span className="text-ivory font-medium">{summary.marketName}</span>
            </div>
            <div>
              <span className="uppercase tracking-[0.14em] text-neutral-warm block text-[10px]">
                Price Unit
              </span>
              <span className="text-ivory font-medium tabular-nums">₹ / Quintal (100 kg)</span>
            </div>
            <div>
              <span className="uppercase tracking-[0.14em] text-neutral-warm block text-[10px]">
                Feed Integrity
              </span>
              <span className="text-copper-light font-medium">
                {summary.hasVerifiedData ? 'Verified Source Tagged' : 'Awaiting Verified Data'}
              </span>
            </div>
            <div>
              <span className="uppercase tracking-[0.14em] text-neutral-warm block text-[10px]">
                Trade Desk
              </span>
              <Link href="/enquiry" className="text-ivory underline underline-offset-4 hover:text-copper-light">
                Open Business Enquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BRAND INTRODUCTION */}
      <section className="bg-obsidian text-ivory border-t border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                Brand Introduction
              </p>
              <h2 className="font-display text-3xl sm:text-4xl leading-[1.1]">
                Agricultural heritage interpreted for modern commodity trade.
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-6 text-base text-neutral-warm leading-relaxed max-w-3xl">
              <p>
                Guntur, in Andhra Pradesh, sits at the centre of India&apos;s dried red
                chilli economy — bringing together regional growers, commission desks,
                cold-storage networks, spice processors, and bulk buyers under one trading
                benchmark.
              </p>
              <p>
                Guntur Mirchi is structured to serve two practical needs with equal
                discipline: providing transparent, date-stamped market price reference for
                farmers and local traders, and offering an informed enquiry desk for
                bulk buyers, manufacturers, distributors, and importers seeking Guntur
                chilli varieties.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-charcoal-border text-sm">
                <div>
                  <h3 className="text-ivory font-medium mb-1">Origin Focus</h3>
                  <p className="text-neutral-warm">
                    Anchored in Guntur&apos;s benchmark chilli varieties and market yard
                    grading language.
                  </p>
                </div>
                <div>
                  <h3 className="text-ivory font-medium mb-1">Data Discipline</h3>
                  <p className="text-neutral-warm">
                    Every published rate carries source attribution, unit, IST timestamp,
                    and explicit verification status.
                  </p>
                </div>
                <div>
                  <h3 className="text-ivory font-medium mb-1">Commercial Clarity</h3>
                  <p className="text-neutral-warm">
                    Specifications, certificates, and quotes are confirmed against real
                    lots rather than generic templates.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. MARKET PREVIEW */}
      <MarketPreviewStrip summary={summary} />

      {/* 4. VARIETIES — EDITORIAL LAYOUT (NOT PLAIN CARDS) */}
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-12">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-charcoal-border pb-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                Benchmark Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.06]">
                Five Core Traded Varieties
              </h2>
            </div>
            <Link
              href="/varieties"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ivory border-b border-copper-light pb-1 hover:text-copper-light transition-colors self-start md:self-auto"
            >
              View Full Varieties Ledger
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <div className="divide-y divide-charcoal-border border-b border-charcoal-border">
            {featuredVarieties.map((variety, index) => {
              const reversed = index % 2 === 1;
              return (
                <Reveal
                  key={variety.slug}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 lg:py-12 items-center"
                >
                  <div className={reversed ? 'lg:col-span-5 lg:order-2' : 'lg:col-span-5'}>
                    <SpecimenPlate
                      title={variety.name}
                      code={variety.tradeCode}
                      aspect="editorial"
                      tone={index % 2 === 0 ? 'obsidian' : 'burgundy'}
                      photoUrl={variety.image.url}
                      photoAlt={variety.image.alt}
                      photoCredit={variety.image.credit}
                      isNeutralPlaceholder={variety.image.isNeutralPlaceholder}
                    />
                  </div>
                  <div
                    className={
                      reversed
                        ? 'lg:col-span-7 lg:order-1 lg:pr-8 space-y-4'
                        : 'lg:col-span-7 lg:pl-8 space-y-4'
                    }
                  >
                    <div className="flex items-center gap-4 text-xs uppercase tracking-[0.2em]">
                      <span className="tabular-nums text-copper-light">
                        0{index + 1}
                      </span>
                      <span className="text-neutral-warm">
                        {variety.tradeCode ? `Code: ${variety.tradeCode}` : variety.origin}
                      </span>
                    </div>
                    <h3 className="font-display text-3xl sm:text-4xl text-ivory">
                      {variety.name}
                    </h3>
                    <p className="text-sm sm:text-base text-neutral-warm leading-relaxed max-w-xl">
                      {variety.tagline}
                    </p>
                    <div className="flex flex-wrap gap-5 pt-2 text-xs uppercase tracking-[0.14em]">
                      <Link
                        href={`/varieties/${variety.slug}`}
                        className="inline-flex items-center gap-1.5 text-ivory border-b border-ivory pb-1 hover:text-copper-light hover:border-copper-light transition-colors"
                      >
                        Variety Dossier <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/enquiry?variety=${variety.slug}`}
                        className="inline-flex items-center gap-1.5 text-copper-light border-b border-transparent hover:border-copper-light pb-1 transition-colors"
                      >
                        Enquire on Lot
                      </Link>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY GUNTUR MIRCHI (supportable strengths only) */}
      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-12">
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-copper-dark font-medium">
              Operating Principles
            </p>
            <h2 className="font-display text-3xl sm:text-5xl leading-[1.06]">
              Why Trade With Guntur Mirchi
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-ivory-border">
            {[
              {
                num: '01',
                title: 'Verified Data Over Noise',
                body: 'Market prices distinguish verified, historical, demonstration, and unavailable entries so buyers never make decisions on unlabelled estimates.',
              },
              {
                num: '02',
                title: 'Variety & Grade Literacy',
                body: 'Structured dossiers organize Teja, Sannam 334, 341, Byadgi, and Devanur Deluxe around real yard grading tiers including separate Fatki tracking.',
              },
              {
                num: '03',
                title: 'Lot-First Specification',
                body: 'SHU heat values, ASTA colour scores, moisture tolerances, and certificates are cited only against verifiable source documentation per enquiry.',
              },
              {
                num: '04',
                title: 'Direct B2B Enquiry Desk',
                body: 'Bulk buyers, distributors, manufacturers, and trade partners route structured quantity and packing briefs directly into a tracked desk workflow.',
              },
            ].map((item, idx) => (
              <Reveal
                key={item.num}
                delay={idx * 0.05}
                className="py-8 md:px-6 first:md:pl-0 border-b lg:border-b-0 lg:border-r last:lg:border-r-0 border-ivory-border space-y-3"
              >
                <span className="text-xs tabular-nums uppercase tracking-[0.2em] text-copper-dark">
                  {item.num}
                </span>
                <h3 className="font-display text-2xl text-dark">{item.title}</h3>
                <p className="text-sm text-muted-umber leading-relaxed">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GLOBAL TRADE */}
      <section className="bg-burgundy text-ivory border-y border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                Export &amp; Global Trade Desk
              </p>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.06]">
                Structured Sourcing From Origin to Dispatch
              </h2>
              <p className="text-sm sm:text-base text-ivory/85 leading-relaxed max-w-xl">
                International and domestic bulk buyers can request lot availability,
                packing formats, inspection options, and current documentation status
                directly through our trade desk. Export destinations and certification
                numbers are published strictly after owner verification.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/global-trade"
                  className="inline-flex items-center gap-2 bg-ivory text-dark hover:bg-ivory-surface px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors"
                >
                  Explore Trade Workflow
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/enquiry?type=export"
                  className="inline-flex items-center gap-2 border border-ivory/40 hover:border-copper-light text-ivory px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] transition-colors"
                >
                  Export Enquiry
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-6">
              <TradeSchematic />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. LATEST INSIGHTS */}
      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ivory-border pb-6">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-dark font-medium">
                Insights &amp; Dispatches
              </p>
              <h2 className="font-display text-3xl sm:text-4xl">Latest From the Desk</h2>
            </div>
            <Link
              href="/insights"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-dark border-b border-dark pb-1 hover:text-chilli hover:border-chilli transition-colors self-start sm:self-auto"
            >
              All Insights <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {articles.map((article) => (
                <article
                  key={article.slug}
                  className="border-t border-ivory-border pt-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
                      <span className="text-copper-dark font-medium">
                        {ARTICLE_CATEGORY_LABELS[article.category]}
                      </span>
                      <span className="text-muted-umber tabular-nums">
                        {article.publishedAt
                          ? formatIstDateTime(article.publishedAt).split(',')[0]
                          : 'Unscheduled'}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl leading-snug text-dark">
                      <Link
                        href={`/insights/${article.slug}`}
                        className="hover:text-chilli transition-colors"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-umber leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                  <Link
                    href={`/insights/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-dark hover:text-chilli pt-2"
                  >
                    Read Dispatch <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-ivory-border bg-white/60 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <h3 className="font-display text-2xl text-dark">
                  Editorial Archive Ready
                </h3>
                <p className="text-sm text-muted-umber">
                  No insights articles have been published yet. Verified market notes,
                  crop briefings, and trade articles can be created and published inside
                  the Admin Panel.
                </p>
              </div>
              <Link
                href="/market-updates"
                className="border border-dark px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-dark hover:bg-dark hover:text-ivory transition-colors shrink-0"
              >
                Check Market Updates
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 8. ENQUIRY CTA */}
      <section className="bg-obsidian text-ivory border-t border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
                Commercial Desk
              </p>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.06]">
                Ready to discuss bulk sourcing, varieties, or lot specifications?
              </h2>
              <p className="text-sm sm:text-base text-neutral-warm max-w-2xl">
                Share your product requirement, estimated quantity, packing preference, and
                destination through our structured enquiry form.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link
                href="/enquiry"
                className="bg-chilli hover:bg-chilli-hover text-ivory px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] transition-colors"
              >
                Start Business Enquiry
              </Link>
              <Link
                href="/contact"
                className="border border-charcoal-border hover:border-copper-light text-ivory px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] transition-colors"
              >
                Contact Desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
