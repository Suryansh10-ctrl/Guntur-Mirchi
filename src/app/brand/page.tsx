import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { LetterGa, Lockup, Symbol, SymbolSmall, Wordmark, WordmarkTelugu } from '@/components/brand/logo';
import { BrandEnd, BrandHeader } from '@/components/brand/page-parts';
import { ArrowIcon, CheckIcon, ChevronIcon, CloseIcon, MenuIcon, WhatsAppIcon } from '@/components/icons';
import { Photo } from '@/components/photo';
import { type Colour, colours, contrast, textPairs } from '@/lib/colours';
import type { PhotoName } from '@/lib/photos';
import { longDate, rupees } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';

export const metadata: Metadata = {
  title: 'Brand guidelines',
  description: 'How to use the Guntur Mirchi logo, colours, type, photographs, icons, layout and words.',
};

const parts = [
  ['logo', 'Logo'],
  ['colour', 'Colour'],
  ['type', 'Type'],
  ['photographs', 'Photographs'],
  ['icons', 'Icons'],
  ['plots', 'Plots and paths'],
  ['voice', 'Voice'],
] as const;

function SaveFile({ file, children }: { file: string; children: string }) {
  return (
    <a href={`/brand/${file}`} download className="inline-flex min-h-11 items-center link">
      {children}
    </a>
  );
}

/** One logo version on the field it is made for, with its files. */
function Version({ use, files, field, className = '', children }: {
  use: string;
  files: [file: string, label: string][];
  field: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={`flex min-w-0 flex-col ${field} ${className}`}>
      <div className="@container flex grow items-center px-4 py-14 md:px-7 md:py-20">{children}</div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-8 px-4 pb-3 md:px-7 md:pb-4">
        <span className="max-w-[44ch] py-2">{use}</span>
        <span className="flex gap-6">
          {files.map(([file, label]) => (
            <SaveFile key={file} file={file}>{label}</SaveFile>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}

const misuse: { rule: string; field: string; span: string; wrong: React.ReactNode }[] = [
  {
    rule: 'Do not stretch or squeeze it.',
    field: 'bg-paper text-chilli',
    span: 'lg:col-span-5',
    wrong: <Symbol className="h-20 w-52 md:h-24 md:w-72" preserveAspectRatio="none" />,
  },
  {
    rule: 'Do not tilt it. The two chillies hang straight down.',
    field: 'bg-tone-teja text-husk',
    span: 'lg:col-span-3',
    wrong: <Symbol className="h-28 w-auto rotate-[24deg] md:h-32" />,
  },
  {
    rule: 'Do not give the two chillies two colours.',
    field: 'bg-paper',
    span: 'lg:col-span-4',
    wrong: (
      <span className="relative block h-28 md:h-32">
        <Symbol className="h-full w-auto text-chilli" />
        <Symbol className="absolute inset-0 h-full w-auto text-copper" style={{ clipPath: 'inset(0 0 0 50%)' }} />
      </span>
    ),
  },
  {
    rule: 'Do not put it in a circle or a badge.',
    field: 'bg-paper text-chilli',
    span: 'lg:col-span-3',
    wrong: (
      <span className="flex size-32 items-center justify-center rounded-full border-4 border-current md:size-36">
        <Symbol className="h-16 w-auto" />
      </span>
    ),
  },
  {
    rule: 'Do not set the name in another typeface.',
    field: 'bg-paper text-chilli',
    span: 'lg:col-span-5',
    wrong: (
      <span className="flex items-center gap-4">
        <Symbol className="h-14 w-auto md:h-16" />
        <span className="font-sans text-[1.75rem] leading-none font-bold md:text-[2.25rem]">Guntur Mirchi</span>
      </span>
    ),
  },
  {
    rule: 'Do not use a colour that is too close to the field.',
    field: 'bg-tone-341 text-tone-teja',
    span: 'lg:col-span-4',
    wrong: <Lockup className="h-[min(4rem,14cqw)]" />,
  },
];

const fields: { token: Colour; name: string; use: string; className: string }[] = [
  { token: 'chilli', name: 'Chilli', use: 'Large fields and the main button. The first colour people should see.', className: 'text-husk md:col-span-6 xl:col-span-7 md:row-span-2 min-h-72 md:min-h-[34rem]' },
  { token: 'husk', name: 'Husk', use: 'Paths and light sections. Text on red.', className: 'text-soil md:col-span-6 xl:col-span-5 min-h-56 outline -outline-offset-1 outline-soil/20' },
  { token: 'paper', name: 'Paper', use: 'The price board and forms.', className: 'text-soil md:col-span-3 xl:col-span-2 min-h-44' },
  { token: 'oxblood', name: 'Oxblood', use: 'The footer.', className: 'text-husk md:col-span-3 min-h-44' },
];
const quiet: { token: Colour; name: string; use: string; className: string }[] = [
  { token: 'soil', name: 'Soil', use: 'Text, and the strip under a photograph.', className: 'text-husk md:col-span-6 min-h-44' },
  { token: 'umber', name: 'Umber', use: 'Second line of text on light.', className: 'text-husk md:col-span-3 min-h-44' },
  { token: 'jute', name: 'Jute', use: 'Sacks. Small text on soil, never on light.', className: 'text-soil md:col-span-3 min-h-44' },
];
const tones: { token: Colour; name: string; className: string }[] = [
  { token: 'tone-teja', name: 'Teja S17', className: 'md:col-span-4 xl:col-span-3' },
  { token: 'tone-334', name: '334 Sannam', className: 'md:col-span-2 xl:col-span-3' },
  { token: 'tone-341', name: '341', className: 'md:col-span-2' },
  { token: 'tone-devanur', name: 'Devanur Deluxe', className: 'md:col-span-2 xl:col-span-3' },
  { token: 'tone-byadgi', name: 'Byadgi', className: 'md:col-span-2' },
];
const rgb = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(', ');
const colourName = (token: Colour) =>
  [...fields, ...quiet, ...tones].find((c) => c.token === token)?.name ?? token;

function ColourField({ token, name, use, className }: (typeof fields)[number]) {
  return (
    <li className={`flex flex-col justify-between gap-8 p-4 md:p-7 ${className}`} style={{ background: colours[token] }}>
      <span className="max-w-[34ch]">
        <span className="block type-name">{name}</span>
        <span className="mt-2 block">{use}</span>
      </span>
      <span className="figures">
        {colours[token].toUpperCase()}
        <br />
        RGB {rgb(colours[token])}
      </span>
    </li>
  );
}

const scale = [
  { name: 'Opening', className: 'type-hero', size: '48 to 104 px', sample: 'Teja S17', where: 'Once a page' },
  { name: 'Page', className: 'type-page', size: '40 to 72 px', sample: '334 Sannam', where: 'Section openings' },
  { name: 'Section', className: 'type-section', size: '32 to 48 px', sample: 'Devanur Deluxe', where: 'Headings inside a section' },
  { name: 'Name', className: 'type-name', size: '24 to 34 px', sample: 'Byadgi, whole with stem', where: 'Varieties, rows, questions' },
  { name: 'Lead', className: 'type-lead', size: '20 to 24 px', sample: 'Sacks are opened before noon.', where: 'First paragraph' },
  { name: 'Text', className: '', size: '17 to 18 px', sample: 'One quintal is 100 kg.', where: 'Everything else' },
  { name: 'Small', className: 'type-small', size: '14 px', sample: 'Hamali, cartage, cess and GST extra.', where: 'Labels and captions. Never smaller' },
];

const shots: { of: PhotoName; rule: string; why: string; className: string; sizes: string }[] = [
  { of: 'heroYard', rule: 'From straight above', why: 'The yard turns into plots and paths by itself.', className: 'aspect-[4/3] md:aspect-[16/10]', sizes: '(min-width: 768px) 60vw, 100vw' },
  { of: 'powder', rule: 'Or very close', why: 'So close that skin, seed and grain fill the frame.', className: 'aspect-[4/3] md:aspect-[4/5]', sizes: '(min-width: 768px) 40vw, 100vw' },
  { of: 'sortingWomen', rule: 'People at work', why: 'Hands busy, nobody posing for us, and always with their permission.', className: 'aspect-[4/3] md:aspect-[16/9]', sizes: '100vw' },
];

const iconSet = [
  { Icon: ArrowIcon, name: 'Arrow', use: 'Goes to another page' },
  { Icon: ChevronIcon, name: 'Chevron', use: 'Opens something here' },
  { Icon: CheckIcon, name: 'Check', use: 'Chosen' },
  { Icon: CloseIcon, name: 'Cross', use: 'Closes' },
  { Icon: MenuIcon, name: 'Two lines', use: 'Opens the menu' },
  { Icon: WhatsAppIcon, name: 'WhatsApp', use: 'Opens a WhatsApp chat' },
];

const banned = ['premium', 'finest', 'world-class', 'unlock', 'elevate', 'seamless', 'journey', 'passion'];

function Heading({ children }: { children: string }) {
  return <h2 className="max-w-[16ch] type-page">{children}</h2>;
}

export default async function BrandPage() {
  const board = await latestBoard();
  const teja = board.main.find((line) => line.id === 'teja-s17') ?? board.main[0]!;
  const voice = [
    [`${teja.name}, ${rupees(teja.low)} to ${rupees(teja.high)} a quintal, ${longDate(board.marketDate)}.`, 'Best prices, updated live!'],
    ['The hottest of the five.', 'Fiery red gold from the finest fields.'],
    ['We could not send your enquiry. Call us, or send it on WhatsApp.', 'Oops! Something went wrong.'],
    ['Ask for the test report of the lot you are buying.', 'Premium quality you can trust.'],
    ['Request a quote', 'Start your spice journey'],
  ] as const;

  return (
    <main>
      <div className="relative overflow-hidden bg-chilli text-husk">
        <BrandHeader current="/brand" />
        <Symbol className="absolute top-24 -right-[18%] h-[62%] w-auto text-tone-341 md:top-20 md:-right-[4%] md:h-[118%]" />
        <div id="main" className="relative wrap flex min-h-[34rem] flex-col justify-end pt-32 pb-12 md:min-h-[46rem] md:pb-16">
          <h1 className="max-w-[11ch] type-hero">Plots of red, paths of husk</h1>
          <p className="mt-6 max-w-[46ch] type-lead md:mt-8">
            Guntur dries its chillies on open ground, in red plots with paths to walk between them. We build every page, card and
            sack the same way. Cover the logo, and it should still be ours.
          </p>
        </div>
      </div>
      <nav aria-label="On this page" className="wrap bg-husk py-3">
        <ul className="flex flex-wrap gap-x-8 md:gap-x-12">
          {parts.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex min-h-11 items-center decoration-1 underline-offset-[0.4em] hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="logo" className="scroll-mt-0 bg-husk">
        <div className="grid gap-3 md:grid-cols-[1fr_1.35fr] md:gap-6">
          <div className="flex aspect-[5/4] items-center justify-center bg-tone-334 text-husk md:aspect-auto md:min-h-[36rem]">
            <LetterGa className="h-1/2 w-auto" title="The Telugu letter ga" />
          </div>
          <div className="flex aspect-[5/4] items-center justify-center bg-chilli text-husk md:aspect-auto">
            <Symbol className="h-2/3 w-auto" title="The symbol: the same letter drawn as two chillies on one stem" />
          </div>
        </div>
        <div className="wrap grid gap-8 pt-10 pb-16 md:grid-cols-12 md:gap-6 md:pt-14 md:pb-28">
          <h2 className="type-page md:col-span-6">One letter, two chillies, one stem</h2>
          <p className="max-w-[52ch] type-lead md:col-span-6">
            <LetterGa className="mr-1 inline-block h-[0.72em] w-auto align-baseline" title="Ga" /> is the first letter of Guntur in
            Telugu. Its two sides are drawn as chillies and the stroke on top becomes the stem. It has no closed holes, so it cuts
            straight into a sack stencil.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
          <Version
            use="Symbol and name in husk. First choice, on any red field."
            files={[['lockup-on-dark.svg', 'SVG'], ['lockup-on-dark.png', 'PNG']]}
            field="bg-chilli text-husk"
            className="md:max-lg:col-span-2 lg:col-span-8"
          >
            <Lockup className="h-[min(7rem,15cqw)] md:ml-[calc(var(--gutter)-1.75rem)]" />
          </Version>
          <Version
            use="On its own for a profile picture."
            files={[['symbol.svg', 'SVG'], ['profile-picture.png', 'PNG']]}
            field="bg-tone-byadgi text-husk"
            className="lg:col-span-4"
          >
            <Symbol className="mx-auto h-32 w-auto md:h-44" title="Symbol" />
          </Version>
          <Version
            use="Symbol and name in chilli, on husk, paper or white."
            files={[['lockup.svg', 'SVG'], ['lockup.png', 'PNG']]}
            field="bg-paper text-chilli"
            className="lg:col-span-7"
          >
            <Lockup className="h-[min(5rem,14cqw)] md:ml-[calc(var(--gutter)-1.75rem)]" />
          </Version>
          <Version
            use="With the Telugu name, when Telugu readers come first."
            files={[['lockup-telugu.svg', 'SVG']]}
            field="bg-paper text-chilli"
            className="lg:col-span-5"
          >
            <span className="flex items-center gap-[3cqw]">
              <Symbol className="h-[min(4rem,14cqw)] w-auto" />
              <WordmarkTelugu className="h-[min(3.5rem,12cqw)] w-auto" title="Guntur Mirchi in Telugu" />
            </span>
          </Version>
          <Version
            use="One colour, for stamps, faxes and newspapers."
            files={[['lockup-one-colour.svg', 'SVG']]}
            field="bg-paper text-soil"
            className="lg:col-span-5"
          >
            <Lockup className="h-[min(3.5rem,13cqw)] md:ml-[calc(var(--gutter)-1.75rem)]" />
          </Version>
          <Version
            use="The name alone, only where the symbol is already close by."
            files={[['wordmark.svg', 'English'], ['wordmark-telugu.svg', 'Telugu']]}
            field="bg-tone-teja text-husk"
            className="md:max-lg:col-span-2 lg:col-span-7"
          >
            <Wordmark className="h-auto w-full max-w-[36rem]" title="Guntur Mirchi" />
          </Version>
        </div>

        <div className="wrap grid gap-14 py-22 md:grid-cols-12 md:gap-6 md:py-36">
          <div className="md:col-span-7">
            <h3 className="type-section">Leave half a symbol of space</h3>
            <p className="mt-4 max-w-[52ch]">
              Measure the height of the symbol and halve it. Keep that much free on all four sides: no text, no edge of a page, no
              other logo.
            </p>
            <div className="mt-10 inline-block max-w-full border border-dashed border-copper text-chilli">
              <span className="relative block p-6 md:p-12">
                <Lockup className="h-12 border border-copper/60 md:h-24" />
                <Symbol className="absolute top-0 left-0 h-6 w-auto text-copper/60 md:h-12" />
                <Symbol className="absolute right-0 bottom-0 h-6 w-auto text-copper/60 md:h-12" />
              </span>
            </div>
          </div>
          <div className="md:col-span-5">
            <h3 className="type-section">Smallest sizes</h3>
            <ul className="mt-6">
              {[
                { size: 48, text: '48 px and larger: the normal symbol' },
                { size: 24, text: '24 px and smaller: the thicker drawing', small: true },
                { size: 16, text: '16 px: the smallest, as in a browser tab', small: true },
              ].map(({ size, text, small }) => (
                <li key={size} className="flex min-h-20 items-center gap-6 border-t border-soil/30 last:border-b">
                  <span className="flex w-14 justify-center text-chilli">
                    {small ? <SymbolSmall width={size} height={size} /> : <Symbol width={size} height={size} />}
                  </span>
                  {text}
                </li>
              ))}
              <li className="flex min-h-20 items-center gap-6 border-b border-soil/30">
                <span className="w-32 text-chilli">
                  <Lockup className="h-6" />
                </span>
                Symbol and name: 24 px high, or 8 mm in print
              </li>
            </ul>
            <p className="mt-3">
              <SaveFile file="symbol-small.svg">Save the thicker drawing</SaveFile>
            </p>
          </div>
        </div>

        <h3 className="wrap pb-8 type-section md:pb-12">Leave the drawing as it is</h3>
        <ul className="grid gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-12">
          {misuse.map(({ rule, field, span, wrong }) => (
            <li key={rule} className={`flex flex-col ${span}`}>
              <span className={`@container flex h-56 items-center justify-center p-6 md:h-72 ${field}`} aria-hidden="true">
                {wrong}
              </span>
              <span className="flex items-start gap-3 px-4 py-4 md:px-7">
                <CloseIcon className="mt-0.5 text-chilli" />
                {rule}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="colour" className="bg-husk pt-22 md:pt-40">
        <div className="wrap grid gap-6 pb-10 md:grid-cols-12 md:pb-16">
          <div className="md:col-span-6">
            <Heading>Red in fields, not in accents</Heading>
          </div>
          <p className="max-w-[52ch] self-end type-lead md:col-span-6">
            Most of a page is red. Husk divides it. If a layout looks like a cream page with a little red on it, turn it round.
          </p>
        </div>
        <ul className="grid gap-3 md:grid-cols-12 md:gap-6">
          {fields.map((c) => (
            <ColourField key={c.token} {...c} />
          ))}
        </ul>
        <ul className="mt-3 grid gap-3 md:mt-6 md:grid-cols-12 md:gap-6">
          {quiet.map((c) => (
            <ColourField key={c.token} {...c} />
          ))}
        </ul>
        <div className="wrap grid gap-x-6 gap-y-10 py-14 md:grid-cols-12 md:py-24">
          <div className="md:col-span-8 xl:col-span-5">
            <h3 className="type-section">A tone for each variety</h3>
            <p className="mt-4 max-w-[46ch]">
              The five tones never swap places. They are too close together to tell apart alone, so the name is always written on the
              field.
            </p>
          </div>
          <ul className="grid gap-3 text-husk md:col-span-12 md:grid-cols-6 xl:col-span-7 xl:grid-cols-13">
            {tones.map(({ token, name, className }) => (
              <li key={token} className={`flex min-h-32 flex-col justify-between p-4 md:min-h-40 xl:min-h-64 ${className}`} style={{ background: colours[token] }}>
                <span className="font-serif text-2xl leading-[1.1] font-light">{name}</span>
                <span className="figures type-small">{colours[token].toUpperCase()}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-paper">
          <div className="wrap grid gap-x-6 gap-y-12 py-22 md:grid-cols-12 md:py-32">
            <div className="md:col-span-5">
              <h3 className="type-section">Which text goes on which field</h3>
              <p className="mt-4 max-w-[46ch]">
                These are the only pairs. The figure is the contrast, and text needs at least 4.5. A test in the project fails if a
                colour change breaks one.
              </p>
              <h3 className="mt-14 type-section">Three limits</h3>
              <ul className="mt-6 max-w-[46ch]">
                {[
                  'Soil and oxblood never touch. Side by side they look like one dirty field.',
                  'Copper is for thin lines only, such as the double rule on the price board.',
                  'No gradients, shadows, glows or see-through panels.',
                ].map((text) => (
                  <li key={text} className="border-t border-soil/30 py-4 last:border-b">
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <ul className="grid content-start gap-3 sm:grid-cols-2 md:col-span-6 md:col-start-7">
              {textPairs.map(([text, ground]) => (
                <li
                  key={text + ground}
                  className="flex min-h-16 items-center justify-between gap-4 px-4 outline -outline-offset-1 outline-soil/15"
                  style={{ background: colours[ground], color: colours[text] }}
                >
                  <span>
                    {colourName(text)} on {ground.startsWith('tone') ? colourName(ground) : ground}
                  </span>
                  <span className="figures">{contrast(colours[text], colours[ground]).toFixed(1)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="type" className="bg-tone-341 text-husk">
        <div className="wrap section-y">
          <Heading>Two typefaces, three jobs</Heading>
          <div className="mt-14 grid gap-14 md:mt-24 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-6">
              <p className="font-serif text-[7rem] leading-[0.8] font-light tracking-[-0.03em] md:text-[13rem]" aria-hidden="true">
                Gg
              </p>
              <h3 className="mt-10 type-section">Newsreader Light</h3>
              <p className="mt-3 max-w-[44ch]">Headings and names of varieties. Large, light, close together. Never in bold, never in italics.</p>
            </div>
            <div className="md:col-span-6">
              <p className="text-[7rem] leading-[0.8] md:text-[13rem]" aria-hidden="true">
                Aa <LetterGa className="inline-block h-[0.74em] w-auto align-baseline" />
              </p>
              <h3 className="mt-10 type-section">Anek Telugu</h3>
              <p className="mt-3 max-w-[44ch]">
                Everything you read and use: text, buttons, tables. English and Telugu come from one family, so the two languages match.
              </p>
            </div>
          </div>
          <div className="mt-14 grid gap-6 border-t border-husk/40 pt-10 md:mt-24 md:grid-cols-12">
            <p className="figures text-[2.75rem] leading-none font-medium md:col-span-6 md:text-[4.5rem]">
              {rupees(teja.low)}
              <br />
              {rupees(teja.high)}
            </p>
            <div className="md:col-span-6">
              <h3 className="type-section">Prices and dates</h3>
              <p className="mt-3 max-w-[44ch]">
                Anek Telugu, narrowed to 80%, with figures of equal width so the columns line up. These two are {teja.name} on{' '}
                {longDate(board.marketDate)}. A price never appears without its date.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="border-chilli bg-paper md:border-l-[88px]" aria-label="Type sizes">
        <ul className="px-4 py-14 md:px-12 md:py-24">
          {scale.map((s) => (
            <li key={s.name} className="grid items-baseline gap-x-6 gap-y-1 border-b border-soil/25 py-5 md:grid-cols-[8rem_1fr_minmax(0,17rem)] md:py-6">
              <span className="text-umber">
                {s.name}
                <span className="md:hidden">, {s.size}</span>
              </span>
              <span className={s.className}>{s.sample}</span>
              <span className="type-small text-umber max-md:hidden">
                {s.size}
                <br />
                {s.where}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="photographs" className="bg-husk pt-22 md:pt-40">
        <div className="wrap grid gap-6 pb-10 md:grid-cols-12 md:pb-16">
          <div className="md:col-span-6">
            <Heading>From above, or very close</Heading>
          </div>
          <p className="max-w-[52ch] self-end type-lead md:col-span-6">
            Nothing from the middle distance. Every picture names the place and the photographer, so a borrowed one is never taken for
            our own yard.
          </p>
        </div>
        <div className="grid gap-x-6 gap-y-3 md:grid-cols-[1.6fr_1fr]">
          {shots.map((shot, i) => (
            <div key={shot.of} className={i === 2 ? 'md:col-span-2' : ''}>
              <Photo of={shot.of} sizes={shot.sizes} className={shot.className} corner={i === 1 ? 'bottom-right' : 'bottom-left'} />
              <p className="px-4 pt-4 pb-8 md:px-7">
                <span className="block type-name">{shot.rule}</span>
                <span className="mt-1 block max-w-[52ch]">{shot.why}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="wrap grid gap-x-6 gap-y-10 pt-8 pb-22 md:grid-cols-12 md:pb-36">
          <h3 className="type-section md:col-span-5">What we leave out</h3>
          <ul className="md:col-span-7">
            {[
              'Drawn or cartoon chillies, and chillies cut out on white.',
              'Smiling faces from a picture library.',
              'Someone else’s chilli shown as one of our varieties. Until our own pictures exist, a variety is a plain field of its tone.',
              'Hot orange filters. Darken a picture until husk text can be read on it, and leave the colour alone.',
            ].map((text) => (
              <li key={text} className="max-w-[64ch] border-t border-soil/30 py-4 last:border-b">
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="icons" className="bg-tone-teja text-husk">
        <div className="wrap grid gap-x-6 gap-y-12 py-22 md:grid-cols-12 md:py-32">
          <div className="md:col-span-5">
            <Heading>Six icons, no more</Heading>
            <p className="mt-6 max-w-[42ch]">
              Each one tells you what a control does. A 1.5 px line on a 24 px square. If a word would do, use the word. Never put an
              icon beside a paragraph to decorate it.
            </p>
          </div>
          <ul className="md:col-span-6 md:col-start-7">
            {iconSet.map(({ Icon, name, use }) => (
              <li key={name} className="grid min-h-18 grid-cols-[3.5rem_7.5rem_1fr] items-center border-t border-husk/40 last:border-b">
                <Icon className="size-8" />
                <span className="font-medium">{name}</span>
                <span>{use}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="plots" className="bg-husk">
        <div className="wrap grid gap-6 pt-22 pb-10 md:grid-cols-12 md:pt-40 md:pb-16">
          <div className="md:col-span-6">
            <Heading>How a page is laid out</Heading>
          </div>
          <p className="max-w-[52ch] self-end type-lead md:col-span-6">
            Plots are square-cornered fields that run to the edge of the screen. Paths are the husk between them. Words stand on
            either, never across both.
          </p>
        </div>

        <figure>
          <div className="relative grid grid-cols-12 gap-3 text-husk md:gap-6" aria-hidden="true">
            <span className="col-span-7 min-h-56 bg-chilli md:min-h-[26rem]" />
            <span className="col-span-5 bg-tone-341" />
            <span className="col-span-4 min-h-32 bg-tone-byadgi md:min-h-56" />
            <span className="col-span-8 bg-tone-334" />
            <span className="absolute inset-0 grid grid-cols-12 gap-3 md:gap-6">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className="border-x border-husk/35 pt-2 text-center type-small max-md:text-[0]">
                  {i + 1}
                </span>
              ))}
            </span>
          </div>
          <figcaption className="wrap grid gap-x-6 gap-y-8 py-10 md:grid-cols-12 md:py-14">
            {[
              ['12 columns', 'A phone uses one or two of the same plots, stacked.'],
              ['24 px paths', '12 px on a phone. All paths on a page have the same width.'],
              ['Unequal plots', 'The bigger one matters more. Three equal boxes say nothing.'],
              ['One left edge', 'Logo, headings and text on the left start on the same line.'],
            ].map(([name, text]) => (
              <p key={name} className="md:col-span-3">
                <span className="block type-name">{name}</span>
                <span className="mt-2 block max-w-[34ch]">{text}</span>
              </p>
            ))}
          </figcaption>
        </figure>

        <div className="grid gap-x-6 gap-y-10 pb-22 md:grid-cols-2 md:pb-36">
          <figure>
            <div className="grid aspect-[16/10] grid-cols-[1.7fr_1fr] grid-rows-[1.4fr_1fr] gap-2 md:gap-3" aria-hidden="true">
              <span className="row-span-2 bg-tone-teja" />
              <span className="bg-tone-devanur" />
              <span className="bg-tone-334" />
            </div>
            <figcaption className="flex gap-3 px-4 pt-4 md:pl-[var(--gutter)]">
              <CheckIcon className="mt-0.5 text-chilli" /> Edge to edge, unequal, red first.
            </figcaption>
          </figure>
          <figure>
            <div className="flex aspect-[16/10] items-center justify-center gap-[4%] bg-paper px-[8%]" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span key={i} className="flex aspect-[3/4] w-1/3 flex-col gap-[8%] rounded-2xl border border-soil/25 bg-husk p-[4%]">
                  <span className="aspect-square w-1/3 rounded-full bg-chilli" />
                  <span className="h-[6%] w-3/4 bg-soil/50" />
                  <span className="h-[4%] w-full bg-soil/25" />
                  <span className="h-[4%] w-5/6 bg-soil/25" />
                </span>
              ))}
            </div>
            <figcaption className="flex gap-3 px-4 pt-4 md:px-7">
              <CloseIcon className="mt-0.5 text-chilli" /> Equal rounded cards that float on cream.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="voice" className="bg-tone-devanur text-husk">
        <div className="wrap section-y">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="md:col-span-6">
              <Heading>One trader talking to another</Heading>
            </div>
            <p className="max-w-[52ch] self-end type-lead md:col-span-6">
              Give the number, the name and the date. Leave out the adjectives. If something is not known, say so.
            </p>
          </div>
          <table className="mt-14 w-full border-collapse text-left md:mt-24">
            <thead>
              <tr className="border-b border-husk/60 align-bottom">
                <th scope="col" className="w-1/2 pr-6 pb-3 font-normal">
                  We write
                </th>
                <th scope="col" className="pb-3 font-normal">
                  We do not write
                </th>
              </tr>
            </thead>
            <tbody>
              {voice.map(([yes, no]) => (
                <tr key={no} className="border-b border-husk/40 align-top">
                  <td className="py-5 pr-6 font-serif text-[1.375rem] leading-[1.2] font-light md:py-7 md:pr-16 md:text-[1.875rem]">{yes}</td>
                  <td className="py-5 md:py-7">
                    <s className="decoration-1">{no}</s>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-14 grid gap-x-6 gap-y-10 md:mt-20 md:grid-cols-12">
            <div className="md:col-span-6">
              <h3 className="type-section">Words we never use</h3>
              <p className="mt-4 max-w-[44ch]">
                {banned.join(', ')}. Also “live” for a price, and any sentence built as “not just this but that”.
              </p>
            </div>
            <div className="md:col-span-6">
              <h3 className="type-section">Small habits</h3>
              <p className="mt-4 max-w-[48ch]">
                A capital only at the start of a sentence and in names. Dates as {longDate(board.marketDate)}. Prices as{' '}
                {rupees(125000)}, with Indian commas. A button says what will happen: Request a quote, Download CSV.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-husk">
        <div className="wrap grid gap-x-6 gap-y-10 py-22 md:grid-cols-12 md:py-32">
          <h2 className="type-section md:col-span-5">Not settled yet</h2>
          <div className="md:col-span-7">
            <p className="max-w-[60ch]">
              These colours are for screens. Nobody has matched them to printing inks yet. Before the first print order, ask the
              printer for a proof of chilli and husk on the real material, keep the pair you like, and write the ink numbers here.
              The Telugu lettering should also be read by a native speaker before it is painted or printed.
            </p>
            <p className="mt-8 flex flex-wrap gap-x-10 gap-y-2">
              <ArrowLink href="/brand/applications">See it on cards, sacks and labels</ArrowLink>
              <Link href="/brand/directions" className="inline-flex min-h-11 items-center link">
                Why we chose this direction
              </Link>
            </p>
          </div>
        </div>
      </section>
      <BrandEnd current="/brand" />
    </main>
  );
}
