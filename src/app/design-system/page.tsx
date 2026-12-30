import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowLink } from '@/components/arrow-link';
import { BrandEnd, BrandHeader } from '@/components/brand/page-parts';
import { TeluguName } from '@/components/brand/telugu-name';
import { confirmFrame } from '@/components/confirm';
import { Frame } from '@/components/directions/frame';
import { Field, Select } from '@/components/enquiry/fields';
import { failures, Notice, Problems, SentMessage } from '@/components/enquiry/messages';
import { EnquiryBar } from '@/components/home/enquiry-bar';
import { ChevronIcon, WhatsAppIcon } from '@/components/icons';
import { Photo } from '@/components/photo';
import { PriceChart } from '@/components/prices/price-chart';
import { RangeBar, Trend } from '@/components/prices/range-bar';
import { RangeSheet, ScaleHead } from '@/components/prices/rate-sheet';
import { SourceList } from '@/components/source-list';
import { SiteHeader } from '@/components/site/header';
import { BoardStates, ChipDemo, ChoiceDemo, DateDemo, TickDemo, VarietyDemo } from '@/components/system/demos';
import { HeatColourMap, VarietyScale } from '@/components/varieties/scales';
import { scaleFor, seriesUntil } from '@/lib/prices/board';
import { longDate } from '@/lib/prices/format';
import { latestBoard, priceBook } from '@/lib/prices/source';
import { states } from '../brand/price-states/states';

export const metadata: Metadata = {
  title: 'Design system',
  description: 'Every part of the Guntur Mirchi website, in every state.',
  robots: { index: false, follow: false },
};

const parts = [
  ['buttons', 'Buttons and links'],
  ['choices', 'Choices'],
  ['fields', 'Form fields'],
  ['messages', 'Messages'],
  ['prices', 'Prices'],
  ['varieties', 'Varieties'],
  ['pictures', 'Pictures and sources'],
  ['frame', 'Header and paths'],
  ['measures', 'Measures'],
] as const;

/** A red plot that names the part, beside a wide field that shows it. */
function Part({ id, title, text, tone, children }: { id: (typeof parts)[number][0]; title: string; text: string; tone: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-3 gap-3 md:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
      <div className={`${tone} text-husk`}>
        <div className="px-4 pt-14 pb-9 md:px-7 md:pt-20 md:pb-12 lg:sticky lg:top-0 lg:pl-[var(--gutter)]">
          <h2 className="type-section">{title}</h2>
          <p className="mt-4 max-w-[40ch]">{text}</p>
        </div>
      </div>
      <div className="grid min-w-0 content-start gap-3 md:gap-6">{children}</div>
    </section>
  );
}

/** One specimen with its state written above it. */
function Shown({ as, field = 'bg-paper', flush = false, children }: { as: string; field?: string; flush?: boolean; children: ReactNode }) {
  const dark = !/paper|husk/.test(field);
  return (
    <div className={`min-w-0 ${field} ${dark ? 'text-husk' : ''}`}>
      <h3 className={`px-4 pt-5 text-base font-normal md:px-8 md:pt-6 ${dark ? '' : 'text-umber'}`}>{as}</h3>
      <div className={flush ? 'pt-5' : 'px-4 pt-6 pb-9 md:px-8 md:pb-12'}>{children}</div>
    </div>
  );
}

const focus = 'focus-ring';
const State = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="grid justify-items-start gap-3">
    {children}
    <span className="text-base">{name}</span>
  </div>
);

function Buttons({ main, second }: { main: string; second: string }) {
  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-8">
      <State name="Main">
        <button type="button" className={`btn cursor-pointer ${main}`}>Request a quote</button>
      </State>
      <State name="Main, pointed at">
        <button type="button" className={`btn cursor-pointer underline decoration-1 underline-offset-[0.3em] ${main}`}>Request a quote</button>
      </State>
      <State name="Main, focus">
        <button type="button" className={`btn cursor-pointer ${focus} ${main}`}>Request a quote</button>
      </State>
      <State name="Second">
        <button type="button" className={`btn cursor-pointer border ${second}`}>Download CSV</button>
      </State>
      <State name="With the WhatsApp icon">
        <button type="button" className={`btn cursor-pointer ${main}`}>
          <span className="flex items-center justify-center gap-3">
            <WhatsAppIcon className="-my-2 size-6" /> Get rates on WhatsApp
          </span>
        </button>
      </State>
      <State name="Busy: the words change, the button stays">
        <button type="button" aria-disabled="true" className={`btn ${main}`}>Sending your enquiry</button>
      </State>
    </div>
  );
}

const sampleMessage = 'An example, nothing was sent.\nVariety: Byadgi\nForm: Stemless\nQuantity: 40 bags\nDestination: Chennai';

const measures = [
  ['Path', '24 px on a screen of 768 px or wider, 12 px below it'],
  ['Left edge', '28 px from the side, 16 px on a phone. On very wide screens the text stays within 1,600 px'],
  ['Above and below a section', '160 px on a desktop, 88 px on a phone'],
  ['Corners', 'Square. Buttons and choices have 2 px'],
  ['Smallest target', '44 px high for anything you can press'],
  ['Line length', 'Fewer than 70 characters'],
  ['Movement', 'Only after someone does something, 180 to 320 milliseconds. None if the device asks for less motion'],
  ['Widths we test', '360, 390, 768, 1024, 1440 and 1920 px'],
];

export default async function DesignSystemPage() {
  const [board, book] = await Promise.all([latestBoard(), priceBook()]);
  const series = seriesUntil(book.days);
  const scale = scaleFor(board.main);
  const teja = board.main.find((line) => line.id === 'teja-s17') ?? board.main[0]!;
  const dates = book.days.map((d) => d.marketDate);
  const date = longDate(board.marketDate);
  // The altered boards are left out of the launch build.
  const reviewing = process.env.SITE_LAUNCH !== 'true';

  return (
    <main className="bg-husk">
      <div className="bg-tone-334 text-husk">
        <BrandHeader current="/design-system" />
        <div id="main" className="wrap grid gap-x-6 gap-y-8 pt-20 pb-12 md:grid-cols-12 md:pt-44 md:pb-16">
          <h1 className="type-hero md:col-span-7">Every part, in every state</h1>
          <p className="max-w-[46ch] self-end type-lead md:col-span-5">
            These are the working parts of the website, not pictures of them. Change one in the code and it changes here too. Prices
            are those of {date}.
          </p>
        </div>
      </div>
      <nav aria-label="On this page" className="wrap py-3">
        <ul className="flex flex-wrap gap-x-8 md:gap-x-10">
          {parts.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex min-h-11 items-center decoration-1 underline-offset-[0.4em] hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-3 md:gap-6">
        <Part id="buttons" tone="bg-chilli" title="Buttons and links" text="A button says what will happen. One main button in a section, never two.">
          <Shown as="On husk and paper" field="bg-husk">
            <Buttons main="bg-chilli text-husk" second="border-soil" />
          </Shown>
          <Shown as="On any red plot" field="bg-tone-devanur">
            <Buttons main="bg-husk text-soil" second="border-husk" />
          </Shown>
          <Shown as="Links">
            <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
              <ArrowLink href="/varieties/byadgi">More about Byadgi</ArrowLink>
              <Link href="/prices" className="inline-flex min-h-11 items-center link">
                See the latest rates
              </Link>
              <p className="max-w-[40ch]">
                Inside a sentence, a link is <Link href="/quality" className="link">underlined</Link> and keeps the colour of the text.
              </p>
            </div>
          </Shown>
        </Part>

        <Part id="choices" tone="bg-tone-teja" title="Choices" text="What is chosen is filled in, and has a tick where there is room. Colour alone never shows it. Try them with the keyboard too.">
          <div className="grid gap-3 md:gap-6 xl:grid-cols-2">
            <Shown as="One of a few, on paper">
              <ChoiceDemo tone="paper" />
            </Shown>
            <Shown as="One of a few, on a red plot" field="bg-tone-teja">
              <ChoiceDemo tone="field" />
            </Shown>
          </div>
          <Shown as="Short answers">
            <ChipDemo />
          </Shown>
          <Shown as="A variety, always with its name">
            <VarietyDemo />
          </Shown>
          <Shown as="Yes or no">
            <TickDemo />
          </Shown>
          <Shown as="A market day. Opens a calendar in which days without a rate are struck out">
            <div className="flex flex-wrap items-start gap-8">
              <State name="Working">
                <DateDemo dates={dates} />
              </State>
              <State name="Another day is opening">
                <DateDemo dates={dates} loading />
              </State>
            </div>
          </Shown>
        </Part>

        <Part id="fields" tone="bg-tone-341" title="Form fields" text="A line to write on. A wrong answer is pointed out after you leave the field, in words that say how to put it right. We have no switched-off fields.">
          <Shown as="Text">
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              <Field name="empty" label="Empty">{(w) => <input {...w} type="text" className="field" />}</Field>
              <Field name="filled" label="Filled in">{(w) => <input {...w} type="text" defaultValue="40" className="field" />}</Field>
              <Field name="hint" label="With a hint" hint="With the country code">{(w) => <input {...w} type="tel" className="field" />}</Field>
              <Field name="placeholder" label="With an example inside">{(w) => <input {...w} type="text" placeholder="City or port" className="field" />}</Field>
              <Field name="focus" label="Focus">{(w) => <input {...w} type="text" defaultValue="Chennai" className="field focus-ring" />}</Field>
              <Field name="wrong" label="Wrong answer" error="Write the quantity as a number, such as 40.">
                {(w) => <input {...w} type="text" defaultValue="forty" className="field" />}
              </Field>
            </div>
          </Shown>
          <Shown as="List and long answer">
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              <Field name="list" label="Grade">
                {(w) => (
                  <Select>
                    <select {...w} className="field pr-8">
                      <option>Not sure yet</option>
                      <option>Deluxe</option>
                      <option>Best</option>
                    </select>
                  </Select>
                )}
              </Field>
              <Field name="long" label="Anything else">{(w) => <textarea {...w} rows={3} className="field py-3" />}</Field>
            </div>
          </Shown>
          <Shown as="The short enquiry on the homepage. It carries the answers to the enquiry page" field="bg-husk">
            <EnquiryBar />
          </Shown>
        </Part>

        <Part id="messages" tone="bg-tone-devanur" title="Messages" text="Say what happened and what to do now. “Sent” appears only after the email service has accepted the enquiry.">
          <Shown as="Something in the form needs a change" field="bg-tone-teja">
            <Problems count={2} />
          </Shown>
          <Shown as="Not sent, with the reason" field="bg-tone-teja">
            <div className="grid gap-3">
              <Notice>{failures.inbox}</Notice>
              <Notice>{failures.busy}</Notice>
              <Notice>{failures.refused}</Notice>
            </div>
          </Shown>
          <Shown as="Sent. The answers in it are an example" field="bg-chilli" flush>
            <SentMessage message={sampleMessage} level="h3" />
          </Shown>
          <Shown as="A fact nobody has confirmed. The site refuses to launch while one is left">
            <p>
              <span className={confirmFrame}>[CONFIRM: what is missing]</span>
            </p>
          </Shown>
        </Part>

        <Part id="prices" tone="bg-tone-byadgi" title="Prices" text="Every figure stands beside its date and unit. If the sheet has no price, the board says so and leaves the space empty.">
          <Shown as="Range bar. It runs from the lowest to the highest price, and the cuts are the grades between">
            <ScaleHead scale={scale} sparse />
            <ul className="mx-5 mt-4 grid gap-5">
              {board.main.map((line) => (
                <li key={line.id}>
                  <span className="mb-1.5 block text-base">{line.name}</span>
                  <RangeBar line={line} scale={scale} />
                </li>
              ))}
            </ul>
          </Shown>
          <Shown as="Trend: the middle price over three months. Gaps are days without a rate">
            <div className="flex items-center gap-8">
              <span className="type-name whitespace-nowrap">{teja.name}</span>
              <Trend series={series} id={teja.id} className="h-16 w-full max-w-md text-tone-teja" />
            </div>
          </Shown>
          <Shown as={`Rate sheet, ${date}, in rupees per quintal`}>
            <RangeSheet board={board} caption={`Guntur chilli rates of ${date}, in rupees per quintal`} />
          </Shown>
          {reviewing ? (
            <Shown as="The price board in every state. Choose one" field="bg-husk">
              <BoardStates states={states} />
            </Shown>
          ) : null}
        </Part>
        <PriceChart series={series} only={teja.id} />

        <Part id="varieties" tone="bg-tone-334" title="Varieties" text="The same two scales everywhere, so a bar of one length always means the same thing.">
          <div className="grid gap-3 md:gap-6 xl:grid-cols-2">
            <Shown as="Heat, in SHU" field="bg-paper [--ground:var(--color-paper)]">
              <VarietyScale kind="heat" caption="Usual heat of the five varieties, in SHU" />
            </Shown>
            <Shown as="One variety picked out" field="bg-paper [--ground:var(--color-paper)]">
              <VarietyScale kind="colour" only="byadgi" caption="Usual colour value, with Byadgi picked out" />
            </Shown>
          </div>
          <Shown as="Heat and colour together">
            <div className="h-[32rem]">
              <HeatColourMap />
            </div>
          </Shown>
          <Shown as="Name in Telugu, drawn so the page needs no extra font" field="bg-tone-byadgi">
            <div className="flex flex-wrap gap-x-12 gap-y-4 text-[1.75rem]">
              <TeluguName id="byadgi" />
              <TeluguName id="teja-s17" />
              <TeluguName id="devanur-deluxe" />
            </div>
          </Shown>
        </Part>

        <Part id="pictures" tone="bg-chilli" title="Pictures and sources" text="The strip under a picture says what it shows and who took it. A borrowed picture of a variety says that it stands in for it.">
          <div className="grid gap-3 md:gap-6 xl:grid-cols-[1.5fr_1fr]">
            <Photo of="harvest" sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 70vw, 100vw" className="aspect-[4/3]" />
            <Photo of="byadgi" close sizes="(min-width: 1280px) 28vw, 100vw" className="min-h-96 bg-tone-byadgi" />
          </div>
          <Shown as="Source of an outside fact">
            <SourceList of={['spicesBoard']} className="text-umber" />
          </Shown>
          <Shown as="Question that opens">
            {[
              ['Closed', false, 'Is the price on the site an export price?'],
              ['Open', true, 'What is a quintal?'],
            ].map(([state, open, question]) => (
              <details key={String(state)} open={open as boolean} className="group border-t border-soil/30 last:border-b">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 type-name">
                  {question}
                  <ChevronIcon className="transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="max-w-[60ch] pb-7">
                  {open ? 'A quintal is 100 kg.' : 'No. It is the farmer price in Guntur, before labour, cartage, cess, commission and GST.'}
                </p>
              </details>
            ))}
          </Shown>
        </Part>

        <Part id="frame" tone="bg-tone-341" title="Header and paths" text="The header is the top path. It takes the colour of the plot under it only while the homepage opens. On a phone the links move into a menu.">
          <Shown as="The homepage opening: five plots, and the paths between them" field="bg-husk">
            <Frame src="/brand/directions/hero/a-split" title="Homepage opening after one scroll" width={1440} height={900} edge={false} />
          </Shown>
        </Part>

        <div className="grid border-y border-soil/20">
          <h3 className="wrap pt-5 text-base font-normal text-umber">The header on husk</h3>
          <SiteHeader />
          <div className="bg-tone-teja text-husk">
            <h3 className="wrap pt-5 text-base font-normal">The header over the opening photograph</h3>
            <SiteHeader className="bg-transparent text-husk" buttonClass="bg-husk text-soil" />
          </div>
        </div>

        <Part id="measures" tone="bg-tone-teja" title="Measures" text="The numbers behind the parts. Colours and type sizes are in the guidelines.">
          <Shown as="In use on every page">
            <dl>
              {measures.map(([name, text]) => (
                <div key={name} className="grid gap-x-8 border-t border-soil/30 py-4 last:border-b md:grid-cols-[15rem_1fr]">
                  <dt className="font-medium">{name}</dt>
                  <dd className="max-w-[60ch]">{text}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6">
              <ArrowLink href="/brand">Colours and type sizes</ArrowLink>
            </p>
          </Shown>
        </Part>
        <BrandEnd current="/design-system" tone="bg-tone-devanur" />
      </div>
    </main>
  );
}
