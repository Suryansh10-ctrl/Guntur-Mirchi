import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { BreadcrumbData } from '@/components/json-ld';
import { CompareVarieties } from '@/components/varieties/compare';
import { HeatColourMap } from '@/components/varieties/scales';
import { photos } from '@/lib/photos';
import { latestBoard } from '@/lib/prices/source';
import { varieties } from '@/lib/varieties';

export const metadata: Metadata = {
  title: 'Compare five Guntur chilli varieties',
  description:
    'Teja S17, 334 Sannam, 341, Byadgi and Devanur Deluxe side by side: heat, colour value, skin, uses and the latest dated rate.',
  alternates: { canonical: '/varieties' },
};

/** Strips of unequal width, like fields along a road. On a phone they are stacked, with unequal heights. */
const strips: Record<string, string> = {
  'teja-s17': 'min-h-48 md:col-span-7 lg:grow-[1.7]',
  '334-sannam': 'min-h-36 md:col-span-5 lg:grow-[1.15]',
  '341': 'min-h-32 md:col-span-3 lg:grow-[0.9]',
  byadgi: 'min-h-52 md:col-span-5 lg:grow-[1.9]',
  'devanur-deluxe': 'min-h-40 md:col-span-4 lg:grow-[1.35]',
};

export default async function VarietiesPage() {
  const board = await latestBoard();
  const rates = {
    date: board.marketDate,
    lines: Object.fromEntries(board.main.map((l) => [l.id, [l.low, l.high] as [number, number]])),
  };
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Varieties', path: '/varieties' }]} />
      <div className="wrap grid gap-x-6 gap-y-5 pt-10 pb-10 md:grid-cols-12 md:items-end md:pt-16 md:pb-12">
        <h1 className="type-hero md:col-span-7">Five chillies, side by side</h1>
        <div className="md:col-span-5 md:pb-2 lg:col-span-4 lg:col-start-9">
          <p className="type-lead">One is bought for heat, one for colour, and the rest sit between.</p>
          <p className="mt-6">
            <Link href="#compare" className="btn bg-chilli text-husk">
              Compare varieties
            </Link>
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-3 md:max-lg:grid md:max-lg:auto-rows-[24rem] md:max-lg:grid-cols-12 lg:h-[clamp(28rem,58vh,44rem)] lg:flex-row">
        {varieties.map((v) => (
          <li
            key={v.id}
            className={`${v.tone} ${strips[v.id]} relative flex text-husk lg:min-w-0 lg:basis-0 lg:transition-[flex-grow] lg:duration-300 lg:hover:grow-[2.6] lg:has-focus-visible:grow-[2.6]`}
          >
            <Link
              href={`/varieties/${v.id}`}
              className="flex w-full focus-visible:focus-ring-inside max-md:flex-row-reverse md:flex-col"
            >
              <span className="relative overflow-hidden max-md:w-2/5 max-md:shrink-0 md:min-h-0 md:grow">
                {/* The name follows. What the picture shows is said below the strips. */}
                <Image src={photos[v.id].src} alt="" fill loading="eager" quality={60} sizes="(min-width: 1024px) 45vw, (min-width: 768px) 60vw, 75vw" className="object-cover" />
              </span>
              <span className="block p-4 max-md:grow md:h-44 md:px-7 md:py-6 lg:h-56 lg:px-5 xl:px-7">
                <span className="block font-serif text-[2.25rem] leading-none font-light tracking-[-0.02em] lg:text-[clamp(2.25rem,3.4vw,3.25rem)]">
                  {v.name}
                </span>
                <span className="mt-3 block leading-snug lg:min-h-[4.2em] lg:max-xl:text-base">{v.inShort}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="wrap mt-4">
        <p className="max-w-[90ch] type-small text-umber">
          Only the Byadgi picture shows the variety itself. The other four show dried chilli that looks like it, until
          our own photographs are taken. Who took each picture is said on the page of the variety.
        </p>
      </div>

      <section className="mt-10 grid gap-3 md:mt-22 md:gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-16 bg-soil px-4 pt-10 pb-10 text-husk md:py-12 md:pr-10 md:pl-[var(--gutter)] lg:col-span-5">
          <h2 className="max-w-[10ch] type-page">Heat against colour</h2>
          <div className="max-w-[44ch]">
            <p>
              Each field covers the usual range of one variety. Further right is hotter. Further up gives more colour.
            </p>
            <p className="mt-4">
              Teja stands alone on the right. Byadgi and Devanur Deluxe share the top left, but Devanur Deluxe reaches
              from 90 to 180, so two lots under the same name can colour very differently. Ask for the figure of the lot
              you are buying.
            </p>
            <p className="mt-4 text-jute">
              These are the usual ranges for each variety, not a test of one lot.{' '}
              <Link href="/quality" className="link">
                How heat and colour are measured
              </Link>
            </p>
          </div>
        </div>
        <div className="bg-paper px-4 py-8 md:p-10 lg:col-span-7 lg:min-h-[40rem] lg:pr-[max(4rem,var(--gutter))]">
          <HeatColourMap />
        </div>
      </section>

      <section id="compare" className="scroll-mt-4 pt-22 md:pt-40">
        <div className="wrap grid gap-x-6 gap-y-4 pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <h2 className="type-page md:col-span-7">Compare them line by line</h2>
          <p className="max-w-[44ch] md:col-span-5">
            <span className="lg:hidden">Tap a name to change it. </span>
            All five are sun dried and packed in jute or PP bags. All five are sold with stem, stemless, as crushed
            flakes and as powder.
          </p>
        </div>
        <CompareVarieties rates={rates} />
      </section>

      <section className="mt-22 bg-chilli text-husk md:mt-40">
        <div className="wrap grid gap-x-6 gap-y-10 py-16 md:grid-cols-12 md:items-end md:py-28">
          <h2 className="type-page md:col-span-7">Tell us what it is for, and we will say which one.</h2>
          <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
            <p>A pickle, a masala, an oleoresin plant and a restaurant kitchen all want different chillies.</p>
            <p className="mt-7">
              <Link href="/enquiry" className="btn bg-husk text-soil">
                Request a quote
              </Link>
            </p>
          </div>
        </div>
      </section>
      <div className="h-3 md:h-6" />
    </>
  );
}
