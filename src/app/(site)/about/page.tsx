import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { BreadcrumbData } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { longDate } from '@/lib/prices/format';
import { priceBook } from '@/lib/prices/source';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About us: a chilli trading house in Patnam Bazaar, Guntur',
  description:
    'Who runs Guntur Mirchi, how it is connected to Jamili Group, and why we publish the price of every grade of chilli.',
  alternates: { canonical: '/about' },
};

/** Laid out to scale: each field is as wide as the years it covers. */
const years: { from: number; tone: string; text?: string }[] = [
  { from: 1917, tone: 'bg-tone-byadgi', text: 'Jamili Group is founded.' },
  { from: 1977, tone: 'bg-tone-teja', text: 'Our chilli trade begins.' },
  { from: 2019, tone: 'bg-tone-334' },
];

export default async function AboutPage() {
  const { days } = await priceBook();
  const [first, last] = [days[0]!, days.at(-1)!];
  const thisYear = Number(last.marketDate.slice(0, 4)) + 1;
  return (
    <>
      <BreadcrumbData trail={[{ name: 'About', path: '/about' }]} />
      <header className="grid gap-3 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-16 px-4 pt-10 max-md:pb-8 md:col-span-7 md:pt-16 md:pb-4 md:pl-[var(--gutter)]">
          <h1 className="max-w-[11ch] type-hero">A family trade in red chilli</h1>
          <div className="max-w-[50ch]">
            <p className="type-lead">
              We trade dried red chilli from Patnam Bazaar in Guntur, Andhra Pradesh.
            </p>
            <p className="mt-5">
              We also publish what each grade is worth. The rate sheet is there for the farmer with a crop to sell, the trader comparing offers and the buyer in another country. You do not have to buy from us to read it.
            </p>
            <p className="mt-7">
              <Link href="/enquiry" className="btn bg-chilli text-husk">
                Request a quote
              </Link>
            </p>
          </div>
        </div>
        <Photo
          of="winnowing"
          first
          sizes="(min-width: 768px) 80vw, 120vw"
          position="42% 50%"
          className="bg-soil max-md:aspect-[4/5] md:col-span-5 md:min-h-[clamp(36rem,82vh,54rem)]"
        />
      </header>

      <section className="pt-22 md:pt-40">
        <div className="wrap grid gap-x-6 gap-y-5 md:grid-cols-12 md:items-end">
          <h2 className="type-page md:col-span-7">How long we have been here</h2>
          <p className="max-w-[44ch] md:col-span-5">
            The bar is drawn to scale: each field is as wide as the years it covers.
          </p>
        </div>
        <div className="mt-10 md:mt-16">
          <div aria-hidden="true" className="flex h-24 gap-1 md:h-44 md:gap-3">
            {years.map((year, i) => (
              <span
                key={year.from}
                className={`${year.tone} min-w-0 basis-0`}
                style={{ flexGrow: (years[i + 1]?.from ?? thisYear) - year.from }}
              />
            ))}
          </div>
          <ol className="wrap mt-8 grid gap-x-6 md:mt-10 md:grid-cols-3">
            {years.map((year) => (
              <li key={year.from} className="border-t border-soil/30 py-5 md:pr-4">
                <h3 className="flex items-center gap-3 type-section tabular-nums">
                  <span aria-hidden="true" className={`${year.tone} size-5`} />
                  {year.from}
                </h3>
                <p className="mt-3">
                  {year.text ?? <>The rate sheet begins. Its first entry is {longDate(first.marketDate)}.</>}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-22 grid gap-3 md:mt-40 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-20 bg-chilli px-4 py-10 text-husk md:col-span-7 md:min-h-[38rem] md:py-14 md:pr-10 md:pl-[var(--gutter)]">
          <h2 className="max-w-[13ch] type-page">We publish the price, including the days it falls</h2>
          <div>
            <p className="max-w-[50ch]">
              The sheet holds {days.length.toLocaleString('en-IN')} market days, up to {longDate(last.marketDate)}. You can look up what we wrote on any of them. If the price has dropped since you bought, you will see that too.
            </p>
            <p className="mt-4">
              <ArrowLink href="/prices">Read the rate sheet</ArrowLink>
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-14 bg-soil px-4 py-10 text-husk md:col-span-5 md:py-14 md:pr-[var(--gutter)] md:pl-8">
          <h2 className="type-section">The yard behind the rates</h2>
          <div className="space-y-4">
            <p>
              The Guntur district administration describes the Mirchi Yard as Asia’s biggest chilli market yard. That is a statement about the yard, not about us.
            </p>
            <p>
              {site.legalName} trades there under its own licence.
            </p>
            <p className="type-small text-jute">
              Source:{' '}
              <a href="https://guntur.ap.gov.in/?p=34303" className="link">
                Guntur district, One District One Product
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 pt-22 md:grid-cols-12 md:pt-40">
        <div className="md:col-span-5">
          <h2 className="type-page">Part of Jamili Group</h2>
          <p className="mt-6 max-w-[42ch]">
            Guntur Mirchi is the name on the website and the rate sheet. {site.legalName} is the company you deal
            with.
          </p>
        </div>
        <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
          <dl>
            <div className="border-t border-soil/30 py-6">
              <dt className="type-name">{site.legalName}</dt>
              <dd className="mt-2">Trades in dried red chilli. Its name is in our policies and on our papers.</dd>
            </div>
            <div className="border-y border-soil/30 py-6">
              <dt className="type-name">Jamili Group</dt>
              <dd className="mt-2">
                The group we belong to, founded in 1917.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-22 grid gap-x-6 gap-y-10 md:mt-40 md:grid-cols-12">
        <Photo
          of="marketSacks"
          sizes="(min-width: 768px) 60vw, 100vw"
          className="bg-chilli max-md:aspect-[3/2] md:col-span-7 md:min-h-[34rem]"
        />
        <div className="flex flex-col justify-end px-4 md:col-span-5 md:pr-[var(--gutter)] md:pl-0 lg:pl-6">
          <h2 className="type-section">Come and see the chilli</h2>
          <address className="mt-5 not-italic">
            {site.address.map((row) => (
              <span key={row} className="block">
                {row}
              </span>
            ))}
          </address>
          <p className="mt-4">
            Ask for Rama Jamili. Call before you come.
          </p>
          <p className="mt-4">
            <ArrowLink href="/contact">How to reach us</ArrowLink>
          </p>
        </div>
      </section>

      <section className="mt-22 bg-tone-teja text-husk md:mt-40">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-8 py-16 md:py-24">
          <h2 className="max-w-[14ch] type-page">Tell us what you are buying.</h2>
          <Link href="/enquiry" className="btn bg-husk text-soil">
            Request a quote
          </Link>
        </div>
      </section>
      <div className="h-3 md:h-6" />
    </>
  );
}
