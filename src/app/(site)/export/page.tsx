import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { Confirm } from '@/components/confirm';
import { ChevronIcon } from '@/components/icons';
import { BreadcrumbData, JsonLd } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { SourceList } from '@/components/source-list';
import { site } from '@/lib/site';
import { customsCodes } from '@/lib/standards';

export const metadata: Metadata = {
  title: 'Export: packing, documents, shipping terms and tests',
  description:
    'How dried red chilli leaves Guntur for another country: forms and customs codes, what an ex works price covers, documents and the tests India requires.',
  alternates: { canonical: '/export' },
};

const forms = [
  { name: 'Whole, with stem', code: customsCodes.whole, note: 'The stem is still on. You remove it.' },
  { name: 'Whole, stemless', code: customsCodes.whole, note: 'Ready to grind or crush.' },
  { name: 'Crushed flakes', code: customsCodes.crushed, note: 'Tell us the flake size and how much seed you accept.' },
  { name: 'Powder', code: customsCodes.powder, note: 'Tell us the mesh and the heat you need.' },
];

const documents: { name: string; text: string; always?: boolean }[] = [
  { name: 'Commercial invoice and packing list', text: 'What was sold, at what price, and what is in each bag. We write both.', always: true },
  { name: 'Bill of lading', text: 'The shipping line’s receipt. Whoever holds the original can collect the goods.' },
  { name: 'Certificate of origin', text: 'Shows that the goods come from India. Your customs office may use it to set the duty.' },
  { name: 'Phytosanitary certificate', text: 'The plant health check, issued by the Indian government. Ask your own authority if it needs one for dried chilli.' },
  { name: 'Spices Board test report', text: 'Shows that a sample of the shipment was tested in India before it left.' },
];

/** Ex works: our part ends at the first stop. */
const route = [
  { stop: 'In Guntur', text: 'The chilli, packed and ready to load.' },
  { stop: 'To the port', text: 'Loading, and the truck to Visakhapatnam.' },
  { stop: 'Indian customs', text: 'Export clearance, through your agent.' },
  { stop: 'At sea', text: 'The ship, and insurance if you want it.' },
  { stop: 'At your end', text: 'Import clearance, duty and the last road.' },
];

const steps = [
  { name: 'Enquiry', you: 'Variety, form, grade, quantity and port.', we: 'A price ex works Guntur, and the date of the market rate it is based on.' },
  { name: 'Sample', you: 'An address, the courier charge and the limits your country sets.', we: 'A sample, free of charge.' },
  { name: 'Contract', you: 'A signed order and 30% of the price.', we: 'Price, packing and the day of collection in writing.' },
  { name: 'Shipment', you: 'The other 70%, then a forwarder who collects in Guntur and clears customs.', we: 'The packed goods, with the commercial invoice and the packing list.' },
];

/** Only answers without an open fact go into the structured data. */
const questions: { q: string; a: string; open?: string; more?: { href: string; label: string } }[] = [
  {
    q: 'What is your export price based on?',
    a: 'On the dated rate sheet on this site. Those are farmer prices per 100 kg in Guntur, before labour, cartage, cess, commission and GST. An export price adds cleaning and packing. The road to the port, customs and the ship are not in it.',
    more: { href: '/prices', label: 'See the latest rates' },
  },
  {
    q: 'Is the chilli tested before it leaves India?',
    a: 'Yes, by rule. The Spices Board requires chilli and chilli products to be tested before shipment to most countries. For South East Asia, Bangladesh, Nepal, Malaysia and China, the container can be loaded once the sample has been drawn. Your own country may ask for more, so send us its limits with your enquiry.',
  },
  {
    q: 'Is Guntur Sannam a protected name?',
    a: 'Yes. It is a registered geographical indication in India, application 143, filed by the Spices Board. The registration covers the variety. It is not a certificate for our stock.',
    more: { href: '/varieties/334-sannam', label: 'More about 334 Sannam' },
  },
  {
    q: 'When does the market close?',
    a: 'The Guntur yard closes for about a month every summer, from around 10 May to around 10 June. There are no new rates in those weeks. We can still sell from cold storage.',
    more: { href: '/insights/summer-closing', label: 'Dates of every summer closing' },
  },
  { q: 'What is the smallest export order?', a: 'One 20 ft container. Whole chilli is packed in 10 kg bags.' },
  { q: 'How do I pay?', a: 'For a first order, 30% when you sign the contract and 70% before the goods are collected.' },
  {
    q: 'Are you registered to export?',
    a: 'Yes. Guntur Mirchi Company holds an Importer Exporter Code (IEC) and the Spices Board’s exporter certificate. India requires both for chilli. Ask us for the numbers and check them before you sign.',
  },
];

export default function ExportPage() {
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Export', path: '/export' }]} />
      <JsonLd
        data={{
          '@type': 'FAQPage',
          mainEntity: questions
            .filter((item) => !item.open)
            .map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
        }}
      />
      <header className="relative bg-soil text-husk">
        <Photo of="containerShip" first behind corner="top-right" sizes="(max-aspect-ratio: 17/10) 174vh, 100vw" position="50% 40%" />
        <div className="relative wrap grid min-h-[clamp(34rem,80vh,50rem)] content-end gap-x-6 gap-y-8 pt-40 pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <h1 className="type-hero md:col-span-7">From Guntur to your port</h1>
          <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
            <p className="type-lead">What you can order, how it is packed, what you arrange yourself, and which papers you get.</p>
            <p className="mt-7">
              <Link href="/enquiry?type=importer" className="btn bg-husk text-soil">
                Start an export enquiry
              </Link>
            </p>
          </div>
        </div>
      </header>

      <section className="grid gap-x-6 gap-y-10 pt-16 md:grid-cols-12 md:pt-28">
        <div className="wrap md:col-span-4 md:pr-0">
          <h2 className="type-page">Four forms</h2>
          <p className="mt-5 max-w-[36ch]">
            Sun dried, in jute or PP bags. Whole chilli for export goes into 10 kg bags. The smallest order is one 20 ft
            container.
          </p>
        </div>
        <ul className="grid content-start gap-3 md:col-span-8">
          {forms.map((form, i) => (
            <li
              key={form.name}
              className={`${['bg-tone-334', 'bg-tone-teja', 'bg-tone-341', 'bg-tone-byadgi'][i]} ${
                ['', 'md:ml-[8%]', 'md:ml-[22%]', 'md:ml-[40%]'][i]
              } grid gap-x-8 gap-y-2 px-4 py-6 text-husk md:grid-cols-[1fr_auto] md:items-end md:py-7 md:pr-[var(--gutter)] md:pl-7`}
            >
              <h3 className="type-section">{form.name}</h3>
              <p className="figures text-xl md:text-right">HS {form.code}</p>
              <p className="max-w-[44ch]">{form.note}</p>
            </li>
          ))}
          <li className="px-4 pt-2 md:ml-[40%] md:pr-[var(--gutter)] md:pl-0">
            <p className="type-small text-umber">
              Indian customs codes. The first six digits are shared by most countries. The last two may differ in yours.
            </p>
            <SourceList of={['customs']} className="mt-1 text-umber" />
          </li>
        </ul>
      </section>

      <section className="mt-22 bg-chilli text-husk md:mt-36">
        <div className="wrap py-14 md:py-24">
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-12 md:items-end">
            <h2 className="type-page md:col-span-6">You collect in Guntur</h2>
            <p className="max-w-[52ch] md:col-span-6">
              We sell ex works, written EXW. The price covers the chilli, packed and ready at our address. From there the
              cost and the risk are yours. The port we suggest is Visakhapatnam.
            </p>
          </div>

          <ol className="mt-12 border border-husk md:mt-16 lg:grid lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
            {route.map(({ stop, text }, i) => (
              <li
                key={stop}
                className={`flex flex-col justify-between gap-6 p-4 max-lg:not-first:border-t lg:min-h-72 lg:p-5 lg:not-first:border-l ${
                  i === 0 ? 'bg-husk text-soil' : 'border-husk/40'
                } max-lg:grid max-lg:grid-cols-[6rem_1fr] max-lg:items-baseline`}
              >
                <p className="type-small">{i === 0 ? 'We pay' : 'You pay'}</p>
                <div>
                  <h3 className="type-name">{stop}</h3>
                  <p className="mt-1 text-base">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-[68ch] type-small">
            EXW as in Incoterms 2020. A freight forwarder with an office in India can arrange the last four for you. The
            contract you sign names our address and the year of the rules.
          </p>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 pt-22 md:grid-cols-12 md:pt-36">
        <div className="md:col-span-4">
          <h2 className="type-page">The papers</h2>
          <p className="mt-5 max-w-[36ch]">
            You get the invoice and the packing list with every shipment. Your bank or your customs office may want the
            others too, so tell us before we sign.
          </p>
        </div>
        <dl className="md:col-span-8 lg:col-span-7 lg:col-start-6">
          {documents.map((doc) => (
            <div key={doc.name} className="grid gap-x-8 gap-y-1 border-t border-soil/30 py-6 last:border-b lg:grid-cols-[1fr_1.35fr]">
              <dt className="type-name">{doc.name}</dt>
              <dd className="max-w-[48ch]">
                {doc.text}
                {doc.always ? <span className="mt-1 block text-umber">With every shipment</span> : null}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-22 bg-soil text-husk md:mt-36">
        <div className="wrap py-14 md:py-28">
          <h2 className="type-page">From first message to loaded container</h2>
          <ol className="mt-12 md:mt-16">
            {steps.map((step, i) => (
              <li
                key={step.name}
                className="grid gap-x-8 gap-y-4 border-t border-husk/30 py-7 last:border-b md:grid-cols-[1.1fr_1fr_1fr] md:py-9"
              >
                <h3 className="type-section">
                  {i + 1}. {step.name}
                </h3>
                <p>
                  <span className="block text-jute">You send</span>
                  {step.you}
                </p>
                <p>
                  <span className="block text-jute">We send</span>
                  {step.we}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 pt-22 md:grid-cols-12 md:pt-36">
        <h2 className="type-page md:col-span-4">Buyers ask us</h2>
        <div className="md:col-span-8 lg:col-span-7 lg:col-start-6">
          {questions.map((item) => (
            <details key={item.q} className="group border-t border-soil/30 last:border-b">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 type-name">
                {item.q}
                <ChevronIcon className="transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="max-w-[60ch] pb-7">
                <p>
                  {item.a} {item.open ? <Confirm>{item.open}</Confirm> : null}
                </p>
                {item.more ? (
                  <p className="mt-2">
                    <ArrowLink href={item.more.href}>{item.more.label}</ArrowLink>
                  </p>
                ) : null}
              </div>
            </details>
          ))}
          <SourceList of={['spicesBoard']} className="mt-4 text-umber" />
        </div>
      </section>

      <section className="mt-22 bg-tone-teja text-husk md:mt-36">
        <div className="wrap grid gap-x-6 gap-y-10 py-16 md:grid-cols-12 md:items-end md:py-28">
          <h2 className="type-hero md:col-span-7">Where does it need to go?</h2>
          <div className="md:col-span-5 lg:col-span-4 lg:col-start-9">
            <p>
              Tell us the country, the port and the quantity.
            </p>
            <p className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/enquiry?type=importer" className="btn bg-husk text-soil">
                Start an export enquiry
              </Link>
              <a href={site.phoneHref} className="inline-flex min-h-11 items-center tabular-nums link">
                {site.phone}
              </a>
            </p>
          </div>
        </div>
      </section>
      <div className="h-3 md:h-6" />
    </>
  );
}
