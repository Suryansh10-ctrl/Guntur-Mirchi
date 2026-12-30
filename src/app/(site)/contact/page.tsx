import type { Metadata } from 'next';
import Link from 'next/link';
import { WhatsAppIcon } from '@/components/icons';
import { BreadcrumbData, JsonLd } from '@/components/json-ld';
import { enquiryMessage, enquirySchema, whatsappHref } from '@/lib/enquiry';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact: call, WhatsApp or visit us in Guntur',
  description: `Call or WhatsApp ${site.phone}, write to us, or visit us in Patnam Bazaar, Guntur, Andhra Pradesh 522003.`,
  alternates: { canonical: '/contact' },
};

const ready = [
  ['Variety', 'Or what the chilli is for, if you are not sure'],
  ['Form', 'With stem, stemless, crushed or powder'],
  ['Grade', 'Medium, Medium Best, Best or Deluxe'],
  ['Quantity', 'In bags, quintals or tonnes'],
  ['Where it goes', 'The city, or the port for export'],
];

export default function ContactPage() {
  const hello = whatsappHref(enquiryMessage(enquirySchema.parse({})));
  const number = 'block font-serif text-[clamp(2.375rem,7.6vw,7.5rem)] leading-none font-light tracking-[-0.035em] whitespace-nowrap decoration-1 underline-offset-[0.14em] hover:underline';
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Contact', path: '/contact' }]} />
      <JsonLd
        data={{
          '@type': 'Organization',
          name: site.name,
          alternateName: site.nameTelugu,
          url: site.url,
          contactPoint: [
            { '@type': 'ContactPoint', telephone: site.phone, contactType: 'sales' },
            { '@type': 'ContactPoint', telephone: site.shopPhone, contactType: 'customer service' },
          ],
        }}
      />
      <header className="bg-chilli text-husk">
        <div className="wrap flex min-h-[clamp(30rem,74vh,46rem)] flex-col justify-between gap-16 pt-10 pb-10 md:pt-16 md:pb-14">
          <h1 className="type-section">Call or message us</h1>
          <div>
            <h2>Whole chilli, trade and export</h2>
            <p className="mt-4">
              <a href={site.phoneHref} className={number}>
                {site.phone}
              </a>
            </p>
            <p className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href={site.phoneHref} className="btn bg-husk text-soil">
                Call
              </a>
              <a href={hello} className="btn border border-husk">
                <span className="flex items-center gap-3">
                  <WhatsAppIcon className="-my-2 size-6" /> WhatsApp
                </span>
              </a>
              <span>{site.hours}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="mt-3 grid gap-3 md:mt-6 md:grid-cols-12 md:gap-6">
        <section className="flex flex-col justify-between gap-14 bg-tone-byadgi px-4 py-8 text-husk md:col-span-5 md:py-12 md:pr-8 md:pl-[var(--gutter)]">
          <h2 className="type-section">Chilli powder orders</h2>
          <div>
            <p className="font-serif text-[clamp(1.75rem,2.9vw,2.75rem)] leading-none font-light tracking-[-0.02em]">
              <a href={site.shopPhoneHref} className="inline-flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline">
                {site.shopPhone}
              </a>
            </p>
            <p className="mt-3 max-w-[40ch]">
              For the online shop: a missing parcel, a bag size, a delivery abroad.
            </p>
            <p className="mt-2">
              <a href={site.shopHref} className="inline-flex min-h-11 items-center link">
                Open the shop
              </a>
            </p>
          </div>
        </section>
        <section className="flex flex-col justify-between gap-14 bg-soil px-4 py-8 text-husk md:col-span-7 md:py-12 md:pr-[var(--gutter)] md:pl-8 lg:pl-12">
          <h2 className="type-section">Come to Patnam Bazaar</h2>
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2 lg:items-end">
            <div>
              <address className="type-lead not-italic">
                {site.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p className="mt-2">
                <a href={site.mapHref} className="inline-flex min-h-11 items-center link">
                  Open in Google Maps
                </a>
              </p>
            </div>
            <p className="max-w-[40ch]">
              Buyers are welcome. Call before you come, so the samples you want are on the table.
            </p>
          </div>
        </section>
      </div>

      <section className="wrap grid gap-x-6 gap-y-10 py-22 md:grid-cols-12 md:py-36">
        <div className="md:col-span-5">
          <h2 className="type-page">Have these ready</h2>
          <p className="mt-5 max-w-[40ch]">With these five answers we can start on a price straight away.</p>
          <p className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/enquiry" className="btn bg-chilli text-husk">
              Write it down instead
            </Link>
            <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center break-all link">
              {site.email}
            </a>
          </p>
        </div>
        <dl className="md:col-span-7 lg:col-span-6 lg:col-start-7">
          {ready.map(([name, text]) => (
            <div key={name} className="grid gap-x-8 gap-y-1 border-t border-soil/30 py-5 last:border-b lg:grid-cols-[1fr_1.4fr] lg:items-baseline">
              <dt className="type-name">{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
