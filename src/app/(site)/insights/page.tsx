import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { ArrowIcon } from '@/components/icons';
import { BreadcrumbData } from '@/components/json-ld';
import { articles } from '@/lib/articles';
import { recentMoves } from '@/lib/prices/board';
import { longDate } from '@/lib/prices/format';
import { priceBook } from '@/lib/prices/source';

export const metadata: Metadata = {
  title: 'Insights: what the Guntur chilli market is doing',
  description:
    'Articles drawn from seven years of our own rate sheet, and a dated note for every day the price of a main variety moved.',
  alternates: { canonical: '/insights' },
};

export default async function InsightsPage() {
  const { days } = await priceBook();
  const moves = recentMoves(days, 12);
  const [lead, ...rest] = articles;
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Insights', path: '/insights' }]} />
      <div className="wrap grid gap-x-6 gap-y-5 pt-10 pb-10 md:grid-cols-12 md:items-end md:pt-16 md:pb-14">
        <h1 className="type-hero md:col-span-8">Notes from the rate sheet</h1>
        <p className="max-w-[40ch] md:col-span-4">
          We write only what our own numbers show. Where the sheet gives no reason, we say so.
        </p>
      </div>

      <div className="grid gap-3 md:gap-6 lg:grid-cols-12 lg:grid-rows-2">
        <article className={`${lead!.tone} group relative flex flex-col justify-between gap-24 px-4 pt-5 pb-8 text-husk md:pt-8 md:pr-8 md:pb-12 md:pl-[var(--gutter)] lg:col-span-8 lg:row-span-2 lg:min-h-[clamp(32rem,50vw,48rem)]`}>
          <p className="flex items-center justify-between gap-6">
            <time dateTime={lead!.published} className="figures">
              {longDate(lead!.published)}
            </time>
            <ArrowIcon className="size-10 transition-transform duration-200 group-hover:translate-x-2" />
          </p>
          <div>
            <h2 className="max-w-[13ch] type-hero">
              <Link href={`/insights/${lead!.slug}`} className="decoration-1 underline-offset-[0.12em] after:absolute after:inset-0 group-hover:underline">
                {lead!.title}
              </Link>
            </h2>
            <p className="mt-7 max-w-[52ch]">{lead!.summary}</p>
          </div>
        </article>
        {rest.map((article) => (
          <article
            key={article.slug}
            className={`${article.tone} group relative flex flex-col justify-between gap-14 px-4 pt-5 pb-7 text-husk md:px-7 md:pt-8 md:pb-10 lg:col-span-4 lg:pr-[var(--gutter)]`}
          >
            <time dateTime={article.published} className="figures">
              {longDate(article.published)}
            </time>
            <div>
              <h2 className="type-section">
                <Link href={`/insights/${article.slug}`} className="decoration-1 underline-offset-[0.12em] after:absolute after:inset-0 group-hover:underline">
                  {article.title}
                </Link>
              </h2>
              <p className="mt-4 max-w-[44ch]">{article.summary}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="grid gap-x-6 gap-y-8 pt-22 pb-22 md:grid-cols-12 md:pt-36 md:pb-36">
        <div className="wrap md:col-span-5 md:pr-0">
          <div className="md:sticky md:top-10">
            <h2 className="type-page">Days the price moved</h2>
            <p className="mt-5 max-w-[38ch]">
              One note for each market day when a main variety changed price. The words come straight from the sheet.
            </p>
            <p className="mt-3">
              <ArrowLink href="/prices">Pick any other day</ArrowLink>
            </p>
          </div>
        </div>
        <ul className="px-4 md:col-span-7 md:pr-[var(--gutter)] md:pl-0">
          {moves.map((update) => (
            <li key={update.marketDate} className="group relative grid gap-x-8 gap-y-1 border-t border-soil/30 py-6 last:border-b lg:grid-cols-[11rem_1fr]">
              <time dateTime={update.marketDate} className="figures pt-1 text-umber">
                {longDate(update.marketDate)}
              </time>
              <div>
                <h3 className="type-name">
                  <Link href={`/prices/${update.marketDate}`} className="decoration-1 underline-offset-4 after:absolute after:inset-0 group-hover:underline">
                    {update.headline}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[58ch] text-base">{update.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
