import Link from 'next/link';
import { marketDate, rupees } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';
import { directionIds, directions, unbroken, type Direction } from './data';
import { FramePair } from './frame';
import { LogoSheet } from './logo-sheet';

const grounds = {
  a: { page: 'bg-husk text-soil', opening: 'bg-chilli text-husk', quiet: 'text-umber' },
  b: { page: 'bg-husk text-soil', opening: 'bg-paper text-soil border-l-[24px] md:border-l-[88px] border-chilli', quiet: 'text-umber' },
  c: { page: 'bg-soil text-husk', opening: 'bg-soil text-husk', quiet: 'text-jute' },
} as const;

const wrap = 'mx-auto max-w-[1600px] px-4 md:px-12';
const sectionTitle = 'text-[2rem] leading-[1.08] md:text-5xl';

/** The five plots, in the widths they take in the field. */
const varietyTones = [
  { name: 'Teja S17', hex: '#97241A', share: 34 },
  { name: '341', hex: '#7F1B1A', share: 14 },
  { name: 'Byadgi', hex: '#541012', share: 22 },
  { name: '334 Sannam', hex: '#A63A22', share: 26 },
  { name: 'Devanur Deluxe', hex: '#691517', share: 24 },
];

export async function DirectionView({ direction }: { direction: Direction }) {
  const ground = grounds[direction.id];
  const heading = direction.headingClass;
  const board = await latestBoard();
  const teja = board.main[0];
  // Oxblood must not touch the soil ground, so on the dark page it sits on a husk path.
  const path = direction.id === 'c' ? 'bg-husk p-3 text-soil md:p-6' : '';

  return (
    <main id="main" className={ground.page}>
      <header className={ground.opening}>
        <div className={`${wrap} pt-6 pb-12 md:pt-8 md:pb-20`}>
          <nav aria-label="Directions" className="flex flex-wrap gap-x-7 text-base">
            <Link href="/brand/directions" className="inline-flex min-h-11 items-center underline underline-offset-4">
              All three
            </Link>
            {directionIds.map((id) => (
              <Link
                key={id}
                href={`/brand/directions/${id}`}
                aria-current={id === direction.id ? 'page' : undefined}
                className="inline-flex min-h-11 items-center aria-[current=page]:font-semibold not-aria-[current=page]:underline not-aria-[current=page]:underline-offset-4"
              >
                {directions[id].name}
              </Link>
            ))}
          </nav>
          <div className="mt-14 grid gap-8 md:mt-24 md:grid-cols-12 md:items-end">
            <h1 className={`text-[2.75rem] leading-[1.02] md:col-span-8 md:text-[4.5rem] lg:text-[5.5rem] ${heading}`}>
              {unbroken(direction.name)}
            </h1>
            <p className="max-w-[46ch] text-xl leading-[1.4] md:col-span-4">{direction.summary}</p>
          </div>
        </div>
      </header>

      <section aria-label="Homepage hero" className={`${wrap} space-y-14 pt-3 md:space-y-20 md:pt-6`}>
        {direction.views.map(({ view, caption }) => (
          <figure key={view}>
            <div className={path}>
              <FramePair view={view} name={direction.name} />
            </div>
            <figcaption className="mt-4 max-w-[68ch]">{caption}</figcaption>
          </figure>
        ))}
        <p>
          <Link
            href={direction.full.href}
            className={`btn ${direction.id === 'c' ? 'border border-husk' : 'bg-chilli text-husk'}`}
          >
            {direction.full.label}
          </Link>
        </p>
      </section>

      <section className={`${wrap} pt-22 md:pt-40`}>
        <div className="mb-8 grid gap-4 md:mb-12 md:grid-cols-12 md:gap-6">
          <h2 className={`${sectionTitle} md:col-span-5 ${heading}`}>{direction.logo.name}</h2>
          <p className="max-w-[62ch] md:col-span-7">
            {direction.logo.why} {direction.logo.stencil}
          </p>
        </div>
        <LogoSheet direction={direction} />
      </section>

      <section className={`${wrap} pt-22 md:pt-40`}>
        <h2 className={`${sectionTitle} ${heading}`}>Colour, in the amounts it is used</h2>
        <div className={`mt-8 flex h-44 gap-1.5 md:mt-12 md:h-72 md:gap-3 ${path}`} aria-hidden="true">
          {direction.palette.map((c) => (
            <span
              key={c.hex}
              style={{ flex: `${c.share} 0 0`, background: c.hex }}
              className={
                c.hex === '#EFE8DA' ? 'border border-current' : undefined
              }
            />
          ))}
        </div>
        <ul className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">
          {direction.palette.map((c) => (
            <li key={c.hex} className="leading-[1.45]">
              <span className="block font-medium">{c.name}</span>
              <span className="figures block">
                {c.hex}, about {c.share}%
              </span>
              <span className={`block ${ground.quiet}`}>{c.use}</span>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[68ch]">{direction.paletteNote}</p>
        {direction.id === 'a' ? (
          <ul className="mt-8 grid gap-3 text-husk md:mt-12 md:flex md:h-44 md:gap-6">
            {varietyTones.map((tone) => (
              <li key={tone.hex} style={{ flex: `${tone.share} 0 0`, background: tone.hex }} className="flex items-end p-5">
                <span className="leading-[1.35]">
                  <span className="block font-serif text-2xl font-light">{tone.name}</span>
                  <span className="figures">{tone.hex}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className={`${wrap} pt-22 md:pt-40`}>
        <h2 className={`${sectionTitle} ${heading}`}>Type</h2>
        <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-7">
            <p className={`text-[3rem] leading-[1] md:text-[4.25rem] ${heading}`}>Sannam, Byadgi, Teja</p>
            <p className={`mt-4 ${ground.quiet}`}>{direction.type.heading}</p>
          </div>
          <div className="space-y-6 md:col-span-5">
            {teja ? (
              <p>
                <span className="figures block text-[2.25rem] leading-[1.1] font-medium md:text-[3.5rem]">
                  {rupees(teja.low)} to {rupees(teja.high)}
                </span>
                <span className={ground.quiet}>
                  {teja.name}, {marketDate(board.marketDate)}, per quintal
                </span>
              </p>
            ) : null}
            <p lang="te" className="text-2xl leading-[1.6]">
              గుంటూరు మిర్చి
            </p>
            <p className="max-w-[60ch]">
              {direction.type.text}. {direction.type.note}
            </p>
          </div>
        </div>
      </section>

      <section className={`${wrap} grid gap-12 pt-22 pb-22 md:grid-cols-12 md:gap-6 md:pt-40 md:pb-40`}>
        <div className="md:col-span-7">
          <h2 className={`${sectionTitle} ${heading}`}>What it does well</h2>
          <ul className="mt-6 space-y-4 text-xl leading-[1.45] md:mt-8">
            {direction.strengths.map((item) => (
              <li key={item} className="max-w-[52ch] border-t border-current pt-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-5">
          <h2 className={`${sectionTitle} ${heading}`}>What could go wrong</h2>
          <ul className="mt-6 space-y-4 md:mt-8">
            {direction.risks.map((item) => (
              <li key={item} className="max-w-[52ch] border-t border-current pt-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
