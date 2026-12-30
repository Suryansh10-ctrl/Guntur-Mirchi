import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowIcon } from '@/components/icons';
import { PriceBoard } from '@/components/prices/price-board';
import { boardAt, seriesUntil, updateFor } from '@/lib/prices/board';
import { indiaDate } from '@/lib/prices/clock';
import { longDate } from '@/lib/prices/format';
import { priceBook } from '@/lib/prices/source';
import type { MarketDay } from '@/lib/prices/types';
import { site, social } from '@/lib/site';

type Props = { params: Promise<{ date: string }> };

/** The last month is made at build time. Older days are made the first time someone opens them, then kept. */
export async function generateStaticParams() {
  const { days } = await priceBook();
  return days.slice(-24).map((d) => ({ date: d.marketDate }));
}

async function find(params: Props['params']) {
  const [{ date }, book] = await Promise.all([params, priceBook()]);
  const at = book.days.findIndex((d) => d.marketDate === date);
  const quiet = at < 0 ? book.quiet.find((d) => d.marketDate === date) : undefined;
  return { date, book, at, quiet };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date, book, at, quiet } = await find(params);
  const alternates = { canonical: `/prices/${date}` };
  if (quiet) return { title: `No chilli rates on ${longDate(date)}`, alternates, robots: { index: false } };
  if (at < 0) return { title: 'No rates for this date' };
  const update = updateFor(boardAt(book.days, at));
  const title = `${update.headline}: Guntur chilli rates, ${longDate(date)}`;
  return { title, description: update.text, alternates, openGraph: { ...social, title, description: update.text, url: alternates.canonical } };
}

/** A day the sheet mentions without giving prices. */
function QuietDay({ day, before, after }: { day: MarketDay; before?: string; after?: string }) {
  const date = longDate(day.marketDate);
  const step = 'flex min-h-20 items-center justify-between gap-6 border-t border-husk/40 last:border-b type-name';
  return (
    <section className="bg-tone-341 text-husk">
      <div className="wrap pt-14 pb-14 md:pt-28 md:pb-24">
        <h1 className="max-w-[18ch] type-page">
          {day.closed ? `The market was closed on ${date}` : `No rates were written down for ${date}`}
        </h1>
        <p className="mt-6 max-w-[52ch] type-lead">
          The sheet says: {[day.arrivals, day.note].filter(Boolean).map((w) => `“${w}”`).join(', ')}.
        </p>
        <ul className="mt-14 max-w-3xl md:mt-24">
          {before ? (
            <li>
              <Link href={`/prices/${before}`} className={step}>
                Rates before, {longDate(before)} <ArrowIcon className="size-7 rotate-180" />
              </Link>
            </li>
          ) : null}
          {after ? (
            <li>
              <Link href={`/prices/${after}`} className={`${step} border-b`}>
                Rates after, {longDate(after)} <ArrowIcon className="size-7" />
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}

export default async function MarketDayPage({ params }: Props) {
  const { date, book, at, quiet } = await find(params);
  if (quiet) {
    return (
      <QuietDay
        day={quiet}
        before={book.days.findLast((d) => d.marketDate < date)?.marketDate}
        after={book.days.find((d) => d.marketDate > date)?.marketDate}
      />
    );
  }
  if (at < 0) notFound();

  const board = boardAt(book.days, at);
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Prices', item: `${site.url}/prices` },
      { '@type': 'ListItem', position: 2, name: longDate(date), item: `${site.url}/prices/${date}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <PriceBoard
        board={board}
        series={seriesUntil(book.days, at, 91)}
        dates={book.days.map((d) => d.marketDate)}
        readAt={book.readAt}
        connected={book.connected}
        renderedOn={indiaDate(new Date())}
        update={updateFor(board)}
      />
      <div className="h-3 md:h-6 print:hidden" />
    </>
  );
}
