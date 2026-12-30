import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLink } from '@/components/arrow-link';
import { TeluguName } from '@/components/brand/telugu-name';
import { ArrowIcon, WhatsAppIcon } from '@/components/icons';
import { BreadcrumbData } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { PriceChart } from '@/components/prices/price-chart';
import { VarietyScale } from '@/components/varieties/scales';
import { enquiryMessage, enquirySchema, whatsappHref } from '@/lib/enquiry';
import { seriesUntil } from '@/lib/prices/board';
import { joinWords, longDate, rupees } from '@/lib/prices/format';
import { latestBoard, priceBook } from '@/lib/prices/source';
import { soldAs, varieties, varietyBy } from '@/lib/varieties';

export const dynamicParams = false;
export const generateStaticParams = () => varieties.map((v) => ({ slug: v.id }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const variety = varietyBy((await params).slug);
  if (!variety) return {};
  return {
    title: `${variety.name} dried red chilli: heat, colour and price`,
    description: `${variety.name} from Guntur. Heat ${variety.heat}, colour value ${variety.colour}. ${variety.inShort}. Specification, uses and a year of dated market rates.`,
    alternates: { canonical: `/varieties/${variety.id}` },
  };
}

export default async function VarietyPage({ params }: Props) {
  const { slug } = await params;
  const index = varieties.findIndex((v) => v.id === slug);
  const variety = varieties[index];
  if (!variety) notFound();
  const next = varieties[(index + 1) % varieties.length]!;

  const board = await latestBoard();
  const line = board.main.find((l) => l.id === variety.id);
  const all = seriesUntil((await priceBook()).days);
  const series = { dates: all.dates, lines: { [variety.id]: all.lines[variety.id] ?? [] } };

  const facts = [
    ['Colour of the pod', variety.colourWord],
    ['Skin', variety.skin],
    variety.crushed ? ['When crushed', variety.crushed] : null,
    ['Grown in', variety.grownIn],
    variety.types.length ? [variety.types.length > 1 ? 'Types' : 'Also called', joinWords(variety.types)] : null,
    ['Packing', variety.packing],
  ].filter((fact) => fact !== null);

  const sample = whatsappHref(enquiryMessage(enquirySchema.parse({ variety: variety.id, sample: 'yes' })));

  return (
    <>
      <BreadcrumbData
        trail={[
          { name: 'Varieties', path: '/varieties' },
          { name: variety.name, path: `/varieties/${variety.id}` },
        ]}
      />
      <header className="grid gap-3 md:gap-6">
        <Photo
          of={variety.id}
          first
          sizes="(min-width: 768px) 100vw, 150vw"
          className={`${variety.tone} h-[clamp(15rem,46vh,32rem)]`}
        />
        <div className={`${variety.tone} text-husk`}>
          <div className="wrap flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pt-10 pb-8 md:pt-14 md:pb-10">
            <h1 className="font-serif text-[clamp(3.5rem,10vw,9rem)] leading-[0.92] font-light tracking-[-0.035em]">
              {variety.name}
            </h1>
            <p className="text-[clamp(2rem,4.6vw,4.25rem)] md:pb-1">
              <TeluguName id={variety.id} />
            </p>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-x-6 gap-y-14 pt-14 md:grid-cols-12 md:pt-24">
        <div className="md:col-span-7 lg:col-span-6">
          <p className="font-serif text-[clamp(1.625rem,2.5vw,2.25rem)] leading-[1.22] font-light tracking-[-0.01em] text-pretty">
            {variety.description}
          </p>
          <p className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={`/enquiry?variety=${variety.id}&sample=yes`} className="btn bg-chilli text-husk">
              Request a sample
            </Link>
            <ArrowLink href="/varieties#compare">Compare varieties</ArrowLink>
          </p>
        </div>
        <section aria-labelledby="rates" className="md:col-span-5 lg:col-span-4 lg:col-start-9">
          <h2 id="rates" className="text-umber">
            Rates of {longDate(board.marketDate)}, ₹ per quintal
          </h2>
          {line ? (
            <dl className="mt-3">
              {line.grades.map(({ grade, price }) => (
                <div key={grade} className="flex items-baseline justify-between border-t border-soil/30 py-2.5">
                  <dt>{grade}</dt>
                  <dd className="figures text-2xl font-medium">{rupees(price)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 border-t border-soil/30 py-3">Not quoted on this day.</p>
          )}
          <p className="border-t border-soil/30 pt-2">
            <ArrowLink href="/prices">Every variety and grade</ArrowLink>
          </p>
        </section>
      </div>

      <section className="mt-22 grid gap-x-6 gap-y-12 md:mt-36 md:grid-cols-12">
        <Photo
          of={variety.id}
          close
          sizes="(min-width: 768px) 60vw, 90vw"
          className={`${variety.tone} aspect-[4/5] max-md:mr-16 md:col-span-5 md:aspect-auto md:min-h-[46rem]`}
        />
        <div className="px-4 md:col-span-7 md:pr-[var(--gutter)] md:pl-0 lg:pl-10">
          <h2 className="type-section">Specification</h2>
          <p className="mt-4 max-w-[56ch] text-umber">
            The usual range for the variety, not a test of one lot. We show the other four so you can see where it sits.
          </p>
          <div className="mt-10 [--ground:var(--color-husk)]">
            <h3 className="type-name">Heat, {variety.heat}</h3>
            <div className="mt-3">
              <VarietyScale kind="heat" only={variety.id} caption={`Heat of ${variety.name} beside the other four varieties`} />
            </div>
            <h3 className="mt-10 type-name">Colour value, {variety.colour}</h3>
            <div className="mt-3">
              <VarietyScale kind="colour" only={variety.id} caption={`Colour value of ${variety.name} beside the other four varieties`} />
            </div>
          </div>
          <dl className="mt-12 grid gap-x-8 sm:grid-cols-2">
            {facts.map(([name, value]) => (
              <div key={name} className="border-t border-soil/30 py-4">
                <dt className="text-base text-umber">{name}</dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-22 grid gap-3 md:mt-36 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-16 bg-soil px-4 pt-8 pb-10 text-husk md:col-span-8 md:min-h-[26rem] md:py-12 md:pr-10 md:pl-[var(--gutter)]">
          <h2 className="text-jute">What buyers use it for</h2>
          <p className="max-w-[18ch] type-page">
            {variety.bestFor}
          </p>
        </div>
        <div className="px-4 py-8 md:col-span-4 md:flex md:flex-col md:justify-end md:py-0 md:pr-[var(--gutter)] md:pl-4">
          <h2 className="type-section">Sold four ways</h2>
          <ul className="mt-6">
            {soldAs.map((form) => (
              <li key={form} className="border-t border-soil/30 py-3 last:border-b">
                {form}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-22 md:mt-36">
        <PriceChart series={series} only={variety.id} />
      </div>

      <section className="wrap grid gap-x-6 gap-y-8 py-22 md:grid-cols-12 md:items-end md:py-36">
        <h2 className="type-page md:col-span-7">Look at it before you agree to anything.</h2>
        <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
          <p className="max-w-[44ch]">
            Tell us the grade, with or without stem, and where to send the sample. It is free, and
            you pay the courier.
          </p>
          <p className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={`/enquiry?variety=${variety.id}&sample=yes`} className="btn bg-chilli text-husk">
              Request a sample
            </Link>
            <a href={sample} className="inline-flex min-h-11 items-center gap-3 link">
              <WhatsAppIcon /> <span className="cap">Ask on WhatsApp</span>
            </a>
          </p>
        </div>
      </section>

      <Link
        href={`/varieties/${next.id}`}
        className={`${next.tone} group block text-husk focus-visible:focus-ring-inside`}
      >
        <span className="wrap flex min-h-[clamp(16rem,30vw,26rem)] flex-col justify-between gap-12 pt-8 pb-8 md:pb-12">
          <span className="flex items-center justify-between gap-6">
            <span>Next variety</span>
            <ArrowIcon className="size-10 transition-transform duration-200 group-hover:translate-x-2" />
          </span>
          <span className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
            <span className="block type-hero decoration-1 underline-offset-[0.12em] group-hover:underline">{next.name}</span>
            <span className="block pb-2 type-lead">{next.inShort}</span>
          </span>
        </span>
      </Link>
      <div className="h-3 md:h-6" />
    </>
  );
}
