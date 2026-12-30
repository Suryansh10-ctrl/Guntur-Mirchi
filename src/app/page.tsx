import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { Hero } from '@/components/home/hero';
import { OldLinks } from '@/components/home/old-links';
import { VarietyIndex } from '@/components/home/variety-index';
import { ArrowIcon, WhatsAppIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { RangeSheet, TermsNote } from '@/components/prices/rate-sheet';
import { SiteFooter } from '@/components/site/footer';
import { buyerTypes, enquiryMessage, enquirySchema, whatsappHref } from '@/lib/enquiry';
import { sheetWords } from '@/lib/prices/board';
import { longDate } from '@/lib/prices/format';
import { latestBoard, latestUpdates, priceBook } from '@/lib/prices/source';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Guntur Mirchi: dried red chillies and daily rates from Guntur' },
  description:
    'Dried red chillies from Guntur, Andhra Pradesh: Teja S17, 334 Sannam, 341, Byadgi and Devanur Deluxe, with dated market rates for every grade.',
  alternates: { canonical: '/' },
};

function WhoWeAre({ dayCount, firstDay }: { dayCount: string; firstDay: string }) {
  return (
    <section className="grid gap-x-6 pt-3 md:grid-cols-12 md:pt-40">
      <Photo
        of="harvest"
        sizes="(min-width: 768px) 60vw, 100vw"
        className="bg-chilli max-md:aspect-[3/2] md:col-span-7 md:min-h-[clamp(26rem,46vw,46rem)]"
      />
      <div className="flex flex-col justify-end px-4 max-md:pt-10 md:col-span-5 md:pr-[var(--gutter)] md:pl-0 lg:pl-6">
        <h2 className="type-section">A chilli trading house in Patnam Bazaar</h2>
        <p className="mt-6 max-w-[52ch]">
          We trade dried red chillies in the town that gave Guntur Sannam its name. We also write down what each grade
          is worth and publish it, so anyone can read it. The sheet goes back to {firstDay} and holds {dayCount} market
          days. A farmer can check what a crop should fetch. A buyer in another country can check what an offer is based
          on. Both see the same numbers.
        </p>
        <p className="mt-6 max-w-[52ch]">
          Trading since 1977. Part of Jamili Group, founded 1917.
        </p>
        <p className="mt-4">
          <ArrowLink href="/about">About the company</ArrowLink>
        </p>
      </div>
    </section>
  );
}

async function MarketToday() {
  const board = await latestBoard();
  const date = longDate(board.marketDate);
  return (
    <section id="rates" className="mt-22 bg-chilli text-husk md:mt-40">
      <div className="wrap py-14 md:py-24">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <h2 className="type-page md:col-span-7">
            Rates of <span className="whitespace-nowrap">{date}</span>
          </h2>
          <p className="max-w-[44ch] type-lead md:col-span-5">
            ₹ per quintal, which is 100 kg. {sheetWords(board)}
          </p>
        </div>
        <div className="mt-8 bg-paper px-4 py-4 text-soil max-md:-mx-4 md:mt-12 md:px-6 md:pt-8 md:pb-10 lg:px-10">
          <RangeSheet board={board} caption={`Rates of ${date}, rupees per quintal, Medium to Deluxe`} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pb-3 md:mt-8 md:pb-0">
            <TermsNote />
            <Link href="/prices" className="btn bg-chilli text-husk">
              See every grade
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Each plot carries one fact the reader can check. A claim without a fact is left out. */
function WhyUs({ dayCount, firstDay, lastDay }: { dayCount: string; firstDay: string; lastDay: string }) {
  const plot = 'flex flex-col justify-end px-4 pt-24 pb-6 text-husk md:px-7 md:pb-8';
  return (
    <section>
      <div className="wrap pb-10 md:pb-16">
        <h2 className="max-w-[18ch] type-page">Things you can check for yourself</h2>
      </div>
      <ul className="grid gap-3 md:grid-cols-12 md:gap-6">
        <li className={`${plot} bg-tone-teja md:col-span-7 md:pl-[var(--gutter)] md:row-span-2 md:min-h-[clamp(30rem,50vw,48rem)]`}>
          <h3 className="max-w-[12ch] type-page">Seven years of rates, written down</h3>
          <p className="mt-6 max-w-[46ch] type-lead">
            {dayCount} market days on one sheet, from {firstDay} to {lastDay}. When we quote you a price, you can look
            up what it was last month and last year.
          </p>
        </li>
        <li className="md:col-span-5">
          <Photo
            of="sortingWomen"
            sizes="(min-width: 768px) 42vw, 100vw"
            position="60% 45%"
            className="h-full bg-chilli max-md:aspect-[4/3] md:min-h-72"
          />
        </li>
        <li className={`${plot} bg-tone-byadgi md:col-span-5`}>
          <h3 className="type-section">The Guntur name is on a public register</h3>
          <p className="mt-4 max-w-[46ch]">
            334 is Guntur Sannam, a registered geographical indication. It is application 143, filed by the Spices
            Board. The registration covers the variety. It is not a certificate for our stock.
          </p>
        </li>
        <li className={`${plot} bg-tone-341 md:col-span-4 md:min-h-[clamp(20rem,28vw,28rem)] md:pl-[var(--gutter)]`}>
          <h3 className="type-section">Four grades, four prices</h3>
          <p className="mt-4 max-w-[46ch]">
            Medium, Medium Best, Best and Deluxe are priced separately for six varieties, so you can see what each step
            up costs.
          </p>
        </li>
        <li className={`${plot} bg-tone-devanur md:col-span-8`}>
          <h3 className="type-section">Trading since 1977</h3>
          <p className="mt-4 max-w-[46ch]">
            Our legal name is {site.legalName}. You will find it in our policies and on our papers.
          </p>
        </li>
      </ul>
    </section>
  );
}

const steps = [
  { name: 'Enquiry', text: 'You tell us the variety, grade, quantity and port.' },
  { name: 'Sample', text: 'You check colour, heat and stem before you agree to anything.' },
  { name: 'Contract', text: 'Price, packing and the day of collection are written down. You pay 30% when you sign.' },
  { name: 'Shipment', text: 'You pay the other 70%. Your forwarder collects in Guntur, with the invoice and the packing list.' },
];

function GlobalReach() {
  return (
    <section className="mt-22 bg-soil text-husk md:mt-40">
      <div className="wrap py-22 md:py-32">
        <div className="grid gap-x-6 gap-y-6 md:grid-cols-12 md:items-end">
          <h2 className="max-w-[16ch] type-page md:col-span-7">Buying from abroad starts at one container</h2>
          <p className="max-w-[46ch] type-lead text-jute md:col-span-5">
            We sell across India and take orders from other countries, from one 20 ft container. You collect in Guntur.
          </p>
        </div>

        <ol className="mt-20 grid md:mt-32 md:grid-cols-[1.25fr_1fr_1.25fr_1fr]">
          {steps.map((step, i) => (
            <li
              key={step.name}
              className="relative border-husk max-md:border-l max-md:pb-10 max-md:pl-6 max-md:last:border-transparent max-md:last:pb-0 md:border-t md:pt-8 md:pr-8"
            >
              <span className="absolute size-3 bg-husk max-md:top-1 max-md:-left-1.5 md:-top-1.5 md:left-0" />
              <h3 className="type-name max-md:-mt-1">
                {i + 1}. {step.name}
              </h3>
              <p className="mt-2 max-w-[30ch] text-jute">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6 md:mt-16">
          <Link href="/enquiry?type=importer" className="btn bg-husk text-soil">
            Start an export enquiry
          </Link>
        </div>
      </div>
    </section>
  );
}

async function LatestUpdates() {
  const [lead, ...rest] = await latestUpdates();
  if (!lead) return null;
  return (
    <section className="grid gap-x-6 pt-3 md:grid-cols-12 md:pt-6">
      <article className="relative flex flex-col justify-between gap-24 bg-tone-341 px-4 pt-5 pb-8 text-husk md:col-span-7 md:min-h-[clamp(28rem,42vw,42rem)] md:pt-8 md:pr-7 md:pl-[var(--gutter)]">
        <p className="figures">
          <time dateTime={lead.marketDate}>{longDate(lead.marketDate)}</time>
        </p>
        <div>
          <h2 className="max-w-[16ch] type-page">
            <Link
              href={`/prices/${lead.marketDate}`}
              className="decoration-1 underline-offset-8 after:absolute after:inset-0 hover:underline"
            >
              {lead.headline}
            </Link>
          </h2>
          <p className="mt-6 max-w-[52ch]">{lead.text}</p>
        </div>
      </article>
      <div className="flex flex-col justify-between gap-10 px-4 max-md:pt-14 md:col-span-5 md:pr-[var(--gutter)] md:pl-0 lg:pl-6">
        <h2 className="type-section md:pt-7">When prices last moved</h2>
        <ul>
          {rest.map((update) => (
            <li key={update.marketDate} className="relative border-t border-soil/30 py-6">
              <p className="figures text-umber">
                <time dateTime={update.marketDate}>{longDate(update.marketDate)}</time>
              </p>
              <h3 className="mt-1 type-name">
                <Link
                  href={`/prices/${update.marketDate}`}
                  className="decoration-1 underline-offset-4 after:absolute after:inset-0 hover:underline"
                >
                  {update.headline}
                </Link>
              </h3>
            </li>
          ))}
          <li className="border-t border-soil/30 pt-3">
            <ArrowLink href="/insights">All market updates</ArrowLink>
          </li>
        </ul>
      </div>
    </section>
  );
}

function ClosingEnquiry() {
  const hello = whatsappHref(enquiryMessage(enquirySchema.parse({})));
  return (
    <section className="mt-22 bg-chilli text-husk md:mt-40">
      <div className="wrap grid gap-x-6 gap-y-14 section-y md:grid-cols-12">
        <div className="flex flex-col justify-between gap-12 md:col-span-5">
          <h2 className="type-hero">Tell us what you need.</h2>
          <div>
            <p className="max-w-[36ch]">Or speak to someone in Guntur.</p>
            <p className="mt-3 flex flex-wrap gap-x-8">
              <a href={hello} className="inline-flex min-h-11 items-center gap-3 link">
                <WhatsAppIcon /> <span className="cap">WhatsApp</span>
              </a>
              <a href={site.phoneHref} className="inline-flex min-h-11 items-center link">
                <span className="cap tabular-nums">{site.phone}</span>
              </a>
            </p>
          </div>
        </div>
        <ul className="md:col-span-7 lg:col-span-6 lg:col-start-7">
          {buyerTypes.map((type) => (
            <li key={type.id} className="border-t border-husk/40 last:border-b">
              <Link
                href={`/enquiry?type=${type.id}`}
                className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-5 md:py-6"
              >
                <span className="type-section decoration-1 underline-offset-8 group-hover:underline">{type.label}</span>
                <ArrowIcon className="row-span-2 size-8" />
                <span className="mt-1">{type.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { days } = await priceBook();
  const dayCount = days.length.toLocaleString('en-IN');
  const firstDay = longDate(days[0]!.marketDate);
  const lastDay = longDate(days.at(-1)!.marketDate);
  return (
    <>
      <OldLinks />
      <JsonLd
        data={{
          '@type': 'Organization',
          name: site.name,
          legalName: site.legalName,
          alternateName: site.nameTelugu,
          url: site.url,
          logo: `${site.url}/brand/profile-picture.png`,
          telephone: site.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: '1st Floor, 24-11-158, Patnam Bazaar',
            addressLocality: 'Guntur',
            addressRegion: 'Andhra Pradesh',
            postalCode: '522003',
            addressCountry: 'IN',
          },
        }}
      />
      <main>
        <Hero board={await latestBoard()} />
        <WhoWeAre dayCount={dayCount} firstDay={firstDay} />
        <MarketToday />
        <VarietyIndex />
        <WhyUs dayCount={dayCount} firstDay={firstDay} lastDay={lastDay} />
        <GlobalReach />
        <LatestUpdates />
        <ClosingEnquiry />
      </main>
      <SiteFooter />
    </>
  );
}
