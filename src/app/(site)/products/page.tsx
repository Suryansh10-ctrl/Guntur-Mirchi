import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { ArrowIcon } from '@/components/icons';
import { BreadcrumbData } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { SourceList } from '@/components/source-list';
import { site } from '@/lib/site';
import { powderLimits } from '@/lib/standards';
import { varieties } from '@/lib/varieties';

export const metadata: Metadata = {
  title: 'Chilli powder and whole dried chilli from Guntur',
  description:
    'Chilli powder in 1 kg and 30 kg bags from our online shop, and whole dried red chilli by enquiry. What to look for on the label before you buy powder.',
  alternates: { canonical: '/products' },
};

export default function ProductsPage() {
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Products', path: '/products' }]} />
      <header className="relative bg-soil text-husk">
        <Photo of="powder" first behind corner="top-right" sizes="(max-aspect-ratio: 4/3) 133vh, 100vw" />
        <div className="relative wrap grid min-h-[clamp(36rem,84vh,54rem)] content-between gap-x-6 gap-y-16 pt-28 pb-10 md:grid-cols-12 md:pt-32 md:pb-14">
          <h1 className="font-serif text-[clamp(4rem,14vw,13rem)] leading-[0.86] font-light tracking-[-0.04em] md:col-span-12">
            Chilli powder
          </h1>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 md:col-span-12">
            <p className="max-w-[34ch] type-lead">
              Ground chilli from Guntur, sold by the bag in our online shop. Nothing is sold on this page.
            </p>
            <div>
              <a href={site.shopHref} className="btn bg-husk text-soil">
                Buy chilli powder
              </a>
              <p className="mt-4">
                Use the code CHILLI10 in the shop for 10% off.
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="grid gap-x-6 gap-y-12 pt-16 md:grid-cols-12 md:pt-32">
        <div className="wrap md:col-span-5 md:pr-0">
          <h2 className="type-page">Two bags</h2>
          <p className="mt-5 max-w-[40ch]">
            The small one is for a kitchen, the large one for a restaurant, a shop or a factory. The two squares are
            drawn to scale by weight.
          </p>
          <p className="mt-5 max-w-[40ch]">
            Prices, delivery times and postage are in the shop. Questions about an order go to{' '}
            <a href={site.shopPhoneHref} className="whitespace-nowrap tabular-nums link">
              {site.shopPhone}
            </a>
            .
          </p>
          <p className="mt-6">
            <a href={site.shopHref} className="group inline-flex min-h-11 items-center gap-3">
              <span className="cap border-b border-current pb-1.5 group-hover:border-b-2 group-hover:pb-[5px]">
                Open the shop
              </span>
              <ArrowIcon className="-mt-1.5 size-5" />
            </a>
          </p>
        </div>
        {/* The areas are 1 to 30, so the sides are 1 to 5.48. */}
        <div className="flex items-end gap-3 max-md:justify-between [--side:min(68vw,34rem)] md:col-span-7 md:justify-end md:gap-6 md:[--side:min(44vw,34rem)]">
          <div className="max-md:pl-4">
            <p className="mb-3 type-section whitespace-nowrap">1 kg</p>
            <div aria-hidden="true" className="bg-tone-teja" style={{ width: 'calc(var(--side) / 5.48)', height: 'calc(var(--side) / 5.48)' }} />
          </div>
          <div
            className="flex items-start bg-tone-teja p-5 text-husk md:p-8"
            style={{ width: 'var(--side)', height: 'var(--side)' }}
          >
            <p className="type-page">30 kg</p>
          </div>
        </div>
      </section>

      <section className="mt-22 bg-soil text-husk md:mt-36">
        <div className="wrap grid gap-x-6 gap-y-12 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-5">
            <h2 className="type-page">Read the label first</h2>
            <p className="mt-6 max-w-[44ch]">
              Indian food law forbids added colour in chilli powder. It allows up to 2% edible oil, and the label has to
              say so. A very bright, slightly greasy powder is a reason to look at the back of the pack.
            </p>
            <p className="mt-4 max-w-[44ch]">
              Ours is ground from Teja S17 alone, with no added colour and no preservatives. There is a laboratory report
              for that. Ask us and we will send it.
            </p>
          </div>
          <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
            <h3 className="text-jute">What the law asks of chilli powder</h3>
            <dl className="mt-4">
              {powderLimits.map((row) => (
                <div key={row.name} className="flex items-baseline justify-between gap-8 border-t border-husk/30 py-4 last:border-b">
                  <dt>{row.name}</dt>
                  <dd className="figures max-w-[18ch] text-right text-xl">{row.limit}</dd>
                </div>
              ))}
            </dl>
            <SourceList of={['fssai']} className="mt-4 text-jute" />
          </div>
        </div>
      </section>

      <section className="pt-22 md:pt-36">
        <div className="wrap grid gap-x-6 gap-y-6 md:grid-cols-12 md:items-end">
          <h2 className="type-page md:col-span-7">Whole chilli goes by enquiry</h2>
          <div className="md:col-span-5">
            <p className="max-w-[46ch]">
              Its price moves with the market, so there is no shop for it. You see the dated rate, tell us what you need
              and get a quote.
            </p>
          </div>
        </div>
        <ul className="mt-10 grid gap-3 md:mt-14">
          {varieties.map((v, i) => (
            <li key={v.id} className={['md:mr-[4%]', 'md:mr-[26%]', 'md:mr-[14%]', 'md:mr-[34%]', 'md:mr-[8%]'][i]}>
              <Link
                href={`/varieties/${v.id}`}
                className={`${v.tone} group grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-1 px-4 py-5 text-husk focus-visible:focus-ring-inside md:py-6 md:pr-8 md:pl-[var(--gutter)] lg:grid-cols-[1fr_1fr_auto]`}
              >
                <span className="type-section decoration-1 underline-offset-[0.14em] group-hover:underline">{v.name}</span>
                <span className="max-lg:order-3 max-lg:col-span-2">{v.inShort}</span>
                <ArrowIcon className="size-7 transition-transform duration-200 group-hover:translate-x-1.5" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="wrap mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 pb-22 md:mt-14 md:pb-36">
          <Link href="/enquiry" className="btn bg-chilli text-husk">
            Request a quote
          </Link>
          <ArrowLink href="/prices">See the latest rates</ArrowLink>
        </p>
      </section>
    </>
  );
}
