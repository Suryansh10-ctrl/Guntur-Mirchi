import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ArrowLink } from '@/components/arrow-link';
import { Artwork } from '@/components/brand/artwork';
import { Deck, type Slide } from '@/components/brand/deck';
import { LetterGa, Lockup, Symbol, SymbolSmall } from '@/components/brand/logo';
import { Frame } from '@/components/directions/frame';
import { Photo } from '@/components/photo';
import { cardSize } from '@/lib/pictures/price-card';
import { longDate, rupees } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';

export const metadata: Metadata = {
  title: 'Presentation',
  description: 'A walk through the new Guntur Mirchi identity and website.',
  robots: { index: false, follow: false },
};

/** A real page, never taller than the screen leaves room for. */
function Live({ src, title, phone = false, space = '10rem', className = '' }: { src: string; title: string; phone?: boolean; space?: string; className?: string }) {
  const [width, height] = phone ? [390, 844] : [1440, 900];
  return (
    <div className={`w-full ${className}`} style={{ maxWidth: `calc((100dvh - ${space}) * ${width / height})` }}>
      <Frame src={src} title={title} width={width} height={height} edge={false} />
    </div>
  );
}

/** A plot of text on one side, the pages it talks about on the other. */
function Talk({ title, text, tone, wide = false, children }: { title: string; text: string; tone: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`grid min-h-full gap-3 md:gap-6 ${wide ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)]' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)]'}`}>
      <div className={`${tone} flex flex-col justify-end px-4 pt-14 pb-8 text-husk md:px-7 md:pb-12 md:pl-[var(--gutter)]`}>
        <h2 className={wide ? 'type-section' : 'type-page'}>{title}</h2>
        <p className="mt-5 max-w-[40ch] md:type-lead">{text}</p>
      </div>
      {children}
    </div>
  );
}

const Caption = ({ children }: { children: string }) => <p className="mt-3">{children}</p>;

const open = [
  ['The certificate for 341', 'You said you can send it. Then the export page can answer buyers who ask about pesticide limits.'],
  ['A mail service for the enquiry form', 'The form is ready and the inbox is chosen. It sends nothing until the service is connected, and says so.'],
  ['Your own photographs', 'The yard from above first, then the five varieties. Thirteen borrowed pictures stand in, and each says what it shows.'],
  ['A Telugu reader', 'Somebody has to read the Telugu words before launch.'],
  ['A lawyer to read the policies', 'Cancelling, refunds and promotional emails changed with your answers.'],
  ['A food label check', 'For the pouch and the carton label, before anything is printed.'],
];

export default async function PresentationPage() {
  const board = await latestBoard();
  const date = longDate(board.marketDate);
  const teja = board.main.find((line) => line.id === 'teja-s17') ?? board.main[0]!;

  const slides: Slide[] = [
    {
      id: 'start',
      title: 'Guntur Mirchi, the new identity and website',
      content: (
        <div className="grid min-h-full gap-3 max-md:grid-rows-[1fr_auto] md:h-full md:grid-cols-[1.75fr_1fr] md:gap-6">
          <Photo of="heroYard" first sizes="(min-width: 768px) 64vw, 100vw" className="min-h-64" />
          <div className="grid min-h-0 gap-3 md:grid-rows-[minmax(0,1fr)_auto] md:gap-6">
            <div className="flex items-center justify-center bg-tone-byadgi text-husk max-md:hidden">
              <Symbol className="h-1/2 w-auto" />
            </div>
            <div className="flex flex-col justify-end bg-chilli px-4 pt-14 pb-8 text-husk md:px-8 md:pb-12">
              <h1 className="type-hero">The Yard</h1>
              <p className="mt-5 max-w-[30ch] type-lead">A new identity and website for Guntur Mirchi, 30 December 2026.</p>
              <p className="mt-8 max-w-[34ch]">Use the arrow keys, or swipe on a phone.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'idea',
      title: 'From the drying yard to the page',
      content: (
        <div className="flex min-h-full flex-col">
          <div className="wrap grid gap-x-6 gap-y-4 bg-husk pt-10 pb-8 md:grid-cols-12 md:pt-16 md:pb-10">
            <h2 className="type-page md:col-span-7">The yard was already a layout</h2>
            <p className="max-w-[46ch] self-end type-lead md:col-span-5">
              Red plots, and pale paths to walk between them. We took that from the ground as it is and changed as little as we could.
            </p>
          </div>
          <div className="grid grow gap-3 md:grid-cols-[1fr_0.8fr_1.5fr] md:gap-6">
            <Photo of="heroYard" sizes="(min-width: 768px) 30vw, 100vw" className="min-h-56" position="30% 50%" />
            <div className="grid min-h-56 grid-cols-[1.4fr_1fr] grid-rows-[1fr_1.3fr] gap-3" aria-label="The same ground drawn as plots and paths" role="img">
              <span className="row-span-2 bg-tone-teja" />
              <span className="bg-tone-byadgi" />
              <span className="bg-tone-334" />
            </div>
            <div className="bg-tone-341 p-3 md:p-6">
              <Live src="/brand/directions/hero/a-split" title="Homepage after one scroll" space="24rem" />
              <p className="mt-3 text-husk">The same ground as a homepage, with {date} on it.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'directions',
      title: 'Three directions, one chosen',
      content: (
        <Talk
          tone="bg-tone-341"
          title="Three directions, one chosen"
          text="The Yard works on a phone, a sack and a trade stand. From the Commission Ledger we kept the ruled price table."
        >
          <div className="grid content-end gap-3 px-4 pt-4 pb-6 md:grid-cols-2 md:gap-6 md:pr-[var(--gutter)] md:pb-12 md:pl-0">
            <div className="md:col-span-2">
              <Live src="/brand/directions/hero/a-open" title="The Yard" space="32rem" />
              <Caption>The Yard, chosen</Caption>
            </div>
            <div>
              <Live src="/brand/directions/hero/b" title="The Commission Ledger" space="38rem" />
              <Caption>The Commission Ledger</Caption>
            </div>
            <div>
              <Live src="/brand/directions/hero/c" title="The Cross-section" space="38rem" />
              <Caption>The Cross-section</Caption>
            </div>
          </div>
        </Talk>
      ),
    },
    {
      id: 'symbol',
      title: 'The symbol',
      content: (
        <div className="flex min-h-full flex-col gap-3 md:gap-6">
          <div className="grid grow gap-3 max-md:grid-rows-2 md:grid-cols-[1fr_1.7fr] md:gap-6">
            <div className="flex min-h-56 items-center justify-center bg-tone-334 text-husk">
              <LetterGa className="h-1/2 max-h-72 w-auto" title="The Telugu letter ga" />
            </div>
            <div className="flex min-h-56 items-center justify-center bg-chilli text-husk">
              <Symbol className="h-2/3 max-h-[28rem] w-auto" title="The symbol" />
            </div>
          </div>
          <div className="wrap grid items-center gap-x-6 gap-y-5 pt-2 pb-8 md:grid-cols-12 md:pb-10">
            <div className="md:col-span-7">
              <h2 className="type-section">The first letter of Guntur, as two chillies on one stem</h2>
              <p className="mt-2 max-w-[60ch]">It has no closed holes, so it cuts straight into a sack stencil, and it still reads in a browser tab.</p>
            </div>
            <p className="flex flex-wrap items-center gap-x-8 gap-y-4 text-chilli md:col-span-5 md:justify-end">
              <Lockup className="h-12 md:h-14" />
              <SymbolSmall width={24} height={24} />
              <SymbolSmall width={16} height={16} />
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'colour-and-type',
      title: 'Colour and type',
      content: (
        <div className="grid min-h-full gap-3 md:grid-cols-12 md:grid-rows-[1.5fr_1fr] md:gap-6">
          <div className="flex flex-col justify-between gap-10 bg-chilli px-4 pt-10 pb-8 text-husk md:col-span-7 md:px-7 md:pt-14 md:pb-10 md:pl-[var(--gutter)]">
            <h2 className="max-w-[14ch] type-page">Red in fields, words on husk</h2>
            <p>
              <span className="block type-hero">{teja.name}</span>
              <span className="figures mt-3 block text-[2rem] leading-none font-medium md:text-[3rem]">
                {rupees(teja.low)} to {rupees(teja.high)}
              </span>
              <span className="mt-3 block">Per quintal, {date}</span>
            </p>
          </div>
          <div className="flex flex-col justify-end bg-paper px-4 pt-10 pb-8 md:col-span-5 md:px-8">
            <p className="font-serif text-[6rem] leading-[0.9] font-light tracking-[-0.03em] md:text-[9rem]" aria-hidden="true">
              Gg
            </p>
            <p className="mt-4 max-w-[40ch]">Newsreader Light for headings and names. Anek Telugu for everything else, in English and Telugu alike.</p>
          </div>
          {[
            ['Teja S17', 'bg-tone-teja', 'md:col-span-4'],
            ['334 Sannam', 'bg-tone-334', 'md:col-span-2'],
            ['341', 'bg-tone-341', 'md:col-span-2'],
            ['Devanur Deluxe', 'bg-tone-devanur', 'md:col-span-2'],
            ['Byadgi', 'bg-tone-byadgi', 'md:col-span-2'],
          ].map(([name, tone, span], i) => (
            <p key={name} className={`${tone} ${span} flex min-h-20 items-end p-4 type-name text-husk ${i === 0 ? 'md:pl-[var(--gutter)]' : ''}`}>
              {name}
            </p>
          ))}
        </div>
      ),
    },
    {
      id: 'homepage',
      title: 'The homepage opens',
      content: (
        <Talk
          tone="bg-tone-teja"
          wide
          title="One picture opens into five prices"
          text="The yard fills the screen. One scroll, and the paths open: every plot shows a variety and its price, and the path under them gives the date."
        >
          <div className="grid gap-4 px-4 pt-4 pb-6 md:grid-cols-[1fr_1.7fr] md:gap-6 md:pt-14 md:pr-[var(--gutter)] md:pb-12 md:pl-0">
            <div>
              <Live src="/brand/directions/hero/a-open" title="Homepage before scrolling" />
              <Caption>Before</Caption>
            </div>
            <div className="self-end">
              <Live src="/brand/directions/hero/a-split" title="Homepage after one scroll" />
              <Caption>After one scroll</Caption>
            </div>
          </div>
        </Talk>
      ),
    },
    {
      id: 'prices',
      title: 'The price board',
      content: (
        <Talk
          tone="bg-tone-byadgi"
          wide
          title="A price never stands without its date"
          text={`The board reads your rate sheet and says when it was read. This one is ${date}. It works in Telugu, per kilogram, and on paper.`}
        >
          <div className="grid items-end gap-3 px-4 pt-4 pb-6 md:grid-cols-[1fr_0.42fr] md:gap-6 md:pr-[var(--gutter)] md:pb-12 md:pl-0">
            <Live src="/prices" title="Price board on a desktop" className="max-md:hidden" />
            <Live src="/prices" title="Price board on a phone" phone className="max-md:mx-auto" space="12rem" />
          </div>
        </Talk>
      ),
    },
    {
      id: 'pages',
      title: 'Varieties, quality and export',
      content: (
        <Talk tone="bg-chilli" title="Answers for whoever is buying" text="A page for each variety, how quality is measured, and how an export order runs. Every outside fact links to its source.">
          <div className="grid content-end gap-3 px-4 pt-4 pb-6 md:grid-cols-2 md:gap-6 md:pr-[var(--gutter)] md:pb-12 md:pl-0">
            <div className="md:col-span-2">
              <Live src="/varieties/byadgi" title="Page of one variety" space="32rem" />
              <Caption>Byadgi</Caption>
            </div>
            <div>
              <Live src="/quality" title="Quality page" space="38rem" />
              <Caption>Quality</Caption>
            </div>
            <div>
              <Live src="/export" title="Export page" space="38rem" />
              <Caption>Export</Caption>
            </div>
          </div>
        </Talk>
      ),
    },
    {
      id: 'phone',
      title: 'On a phone',
      content: (
        <div className="flex min-h-full flex-col bg-tone-devanur text-husk md:h-full md:overflow-hidden">
          <div className="wrap grid gap-x-6 gap-y-4 pt-10 pb-8 md:grid-cols-12 md:pt-14">
            <h2 className="type-page md:col-span-6">Drawn for the phone first</h2>
            <p className="max-w-[46ch] self-end type-lead md:col-span-6">
              Plots stack, paths narrow to 12 pixels, and the enquiry ends in WhatsApp with the message already written.
            </p>
          </div>
          <div className="wrap grid grow grid-cols-2 items-end gap-3 md:grid-cols-4 md:gap-6">
            <Live src="/" title="Homepage on a phone" phone space="15rem" />
            <Live src="/varieties" title="Varieties on a phone" phone space="19rem" />
            <Live src="/prices" title="Prices on a phone" phone space="15rem" className="max-md:hidden" />
            <Live src="/enquiry?variety=byadgi" title="Enquiry on a phone" phone space="19rem" className="max-md:hidden" />
          </div>
        </div>
      ),
    },
    {
      id: 'applications',
      title: 'Cards, sacks and pouches',
      content: (
        <div className="grid min-h-full gap-3 md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-6">
          <div className="wrap flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pt-10 pb-4 md:col-span-12 md:pt-14">
            <h2 className="type-page">The same plots on paper and jute</h2>
            <ArrowLink href="/brand/applications">See each piece and its files</ArrowLink>
          </div>
          <div className="flex items-center justify-center bg-tone-341 p-6 md:col-span-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- already the exact file people save */}
            <img
              src={`/prices/${board.marketDate}/card.png`}
              width={cardSize.width}
              height={cardSize.height}
              alt={`WhatsApp price card for ${date}`}
              className="h-auto max-h-[60vh] w-full object-contain"
            />
          </div>
          <div className="flex items-center justify-center bg-jute md:col-span-3">
            <Artwork of="sack" className="max-h-[66vh] object-contain" />
          </div>
          <div className="grid gap-3 md:col-span-3 md:gap-6">
            <div className="flex items-end bg-paper p-6">
              <Artwork of="business-card-front" />
            </div>
            <div className="flex items-start bg-tone-teja p-6">
              <Artwork of="carton-label" />
            </div>
          </div>
          <div className="flex items-center justify-center bg-tone-byadgi p-6 md:col-span-3">
            <Artwork of="powder-pouch-front" className="max-h-[60vh] object-contain" />
          </div>
        </div>
      ),
    },
    {
      id: 'needed',
      title: 'What we need from you',
      content: (
        <Talk tone="bg-chilli" title="What we need from you" text="Nothing on the site was invented. Where a fact is missing, the page says so. These six open the most doors.">
          <div className="flex flex-col justify-end px-4 pt-6 pb-8 md:pr-[var(--gutter)] md:pb-12 md:pl-6">
            <ul>
              {open.map(([what, why]) => (
                <li key={what} className="grid gap-x-8 gap-y-1 border-t border-soil/30 py-4 last:border-b md:grid-cols-2 md:py-5">
                  <span className="type-name">{what}</span>
                  <span className="max-w-[52ch]">{why}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[60ch]">The full list, with a box to tick for each answer, is CONTENT-TODO.md in the project.</p>
          </div>
        </Talk>
      ),
    },
  ];

  return <Deck slides={slides} />;
}
