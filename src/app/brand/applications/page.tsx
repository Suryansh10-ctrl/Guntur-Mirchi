import type { Metadata } from 'next';
import { Artwork, ArtworkFile } from '@/components/brand/artwork';
import { BrandEnd, BrandHeader } from '@/components/brand/page-parts';
import { cardSize } from '@/lib/pictures/price-card';
import { longDate } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';

export const metadata: Metadata = {
  title: 'Brand applications',
  description: 'Price card, business card, letter paper, sack stencil, carton label and powder pouch for Guntur Mirchi, with files.',
};

export default async function ApplicationsPage() {
  const board = await latestBoard();
  const card = `/prices/${board.marketDate}/card.png`;
  const date = longDate(board.marketDate);

  return (
    <main>
      <section className="bg-tone-341 text-husk">
        <BrandHeader current="/brand/applications" />
        <div id="main" className="grid gap-x-6 gap-y-14 md:grid-cols-12">
          <div className="flex flex-col justify-between gap-12 px-4 pt-16 md:col-span-6 md:pt-28 md:pb-24 md:pl-[var(--gutter)]">
            <h1 className="type-hero">Phones, sacks and boxes</h1>
            <div>
              <h2 className="type-section">The daily price card</h2>
              <p className="mt-4 max-w-[44ch] type-lead">
                One picture with the day’s rates, made to be sent on WhatsApp. The website draws it from the rate sheet, so nobody has
                to type a price twice. This is the card for {date}.
              </p>
              <p className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                <a href={card} download={`guntur-chilli-rates-${board.marketDate}.png`} className="btn bg-husk text-soil">
                  Save this card
                </a>
                <span className="max-w-[30ch]">
                  {cardSize.width} × {cardSize.height} pixels. Every date on the price board has one.
                </span>
              </p>
            </div>
          </div>
          <div className="bg-tone-byadgi px-4 py-10 md:col-span-6 md:flex md:items-center md:px-14 md:py-16">
            {/* eslint-disable-next-line @next/next/no-img-element -- already the exact file people save */}
            <img
              src={card}
              width={cardSize.width}
              height={cardSize.height}
              alt={`Price card for ${date}: five unequal red plots, each with a variety, its lowest and highest price and its name in Telugu`}
              fetchPriority="high"
              className="mx-auto h-auto w-full max-w-[34rem]"
            />
          </div>
        </div>
      </section>

      <section className="bg-husk">
        <div className="wrap grid gap-x-6 gap-y-10 pt-22 pb-10 md:grid-cols-12 md:pt-36 md:pb-14">
          <h2 className="type-page md:col-span-5">Business card</h2>
          <div className="md:col-span-6 md:col-start-7">
            <p className="max-w-[52ch] type-lead">
              The front is a small yard: one large plot, two smaller ones, and the paths. The back has one line each for name and job,
              and keeps the rest quiet.
            </p>
            <div className="mt-8 max-w-xl">
              <ArtworkFile of="business-card-front" label="Front" />
              <ArtworkFile of="business-card-back" label="Back" />
            </div>
          </div>
        </div>
        <div className="grid items-end gap-3 md:grid-cols-[1.35fr_1fr] md:gap-6">
          <Artwork of="business-card-front" />
          <div className="bg-paper p-4 md:p-14">
            <Artwork of="business-card-back" className="outline outline-soil/15" />
          </div>
        </div>
      </section>

      <section className="mt-22 bg-tone-teja text-husk md:mt-36">
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-12">
          <div className="px-4 pt-22 md:col-span-5 md:py-36 md:pl-[var(--gutter)]">
            <h2 className="type-page">Letter paper</h2>
            <p className="mt-6 max-w-[44ch] type-lead">
              Two plots along the top, then white. The page explains itself, so whoever writes the next letter can see where things go.
            </p>
            <div className="mt-8 max-w-xl">
              <ArtworkFile of="letterhead" label="A4 page" />
            </div>
          </div>
          <div className="px-4 pb-14 md:col-span-6 md:col-start-7 md:self-end md:pt-24 md:pr-[var(--gutter)] md:pb-0">
            <Artwork of="letterhead" />
          </div>
        </div>
      </section>

      <section className="mt-3 bg-jute text-soil md:mt-6">
        <div className="grid gap-x-6 md:grid-cols-12">
          <div className="md:order-2 md:col-span-6 md:col-start-7">
            <Artwork of="sack" className="mx-auto max-w-[44rem]" />
          </div>
          <div className="px-4 pb-22 md:col-span-5 md:py-36 md:pl-[var(--gutter)]">
            <h2 className="type-page">Sack stencil</h2>
            <p className="mt-6 max-w-[44ch] type-lead">
              One plate, one dark ink. The symbol and the English name have no closed holes. The smaller letters have small bridges, so
              nothing falls out of the plate.
            </p>
            <p className="mt-4 max-w-[48ch]">
              Variety, grade, lot and weight change with every sack. They are brushed or stamped above the lines. If you want the
              Telugu name on the plate, its round letters need bridges too, and a native speaker should check them.
            </p>
            <div className="mt-8 max-w-xl">
              <ArtworkFile of="stencil-plate" label="Plate, black on white" />
              <ArtworkFile of="sack" label="Position on the sack" />
            </div>
            <p className="mt-4 max-w-[48ch]">
              The bridges lie on top of the letters in this file. Tell the workshop to merge them before cutting.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-husk">
        <div className="wrap grid gap-x-6 gap-y-10 pt-22 pb-10 md:grid-cols-12 md:pt-36 md:pb-14">
          <h2 className="type-page md:col-span-5">Export carton label</h2>
          <div className="md:col-span-6 md:col-start-7">
            <p className="max-w-[52ch] type-lead">
              The left side shows whose carton it is from across a warehouse. The right side is for the person checking the papers.
            </p>
            <div className="mt-8 max-w-xl">
              <ArtworkFile of="carton-label" label="Label" />
            </div>
          </div>
        </div>
        <div className="md:pr-[12vw]">
          <Artwork of="carton-label" className="outline outline-soil/15" />
        </div>
        <p className="wrap mt-6 max-w-[80ch]">
          The buyer’s country decides which lines are compulsory. Ask your clearing agent to read the label before the first print.
        </p>
      </section>

      <section className="bg-husk pt-22 md:pt-36">
        <div className="grid gap-3 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-6">
            <Artwork of="powder-pouch-front" />
          </div>
          <div className="flex flex-col justify-between bg-tone-devanur text-husk md:col-span-6">
            <div className="px-4 pt-14 md:px-14 md:pt-20">
              <h2 className="type-page">Chilli powder pouch, 1 kg</h2>
              <p className="mt-6 max-w-[46ch] type-lead">
                The front says what is inside, in letters large enough for a shop shelf. The back leaves room for everything the law asks
                for.
              </p>
              <div className="mt-8 max-w-xl">
                <ArtworkFile of="powder-pouch-front" label="Front" />
                <ArtworkFile of="powder-pouch-back" label="Back" />
              </div>
              <p className="mt-6 max-w-[52ch]">
                The empty lines are facts we do not have, such as the licence number and the ingredients. Fill them in, then have a food
                label adviser check the pouch before it is printed.
              </p>
            </div>
            <div className="mt-14 px-4 pb-14 md:mt-10 md:ml-auto md:w-1/2 md:px-0 md:pr-14">
              <Artwork of="powder-pouch-back" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-husk">
        <div className="wrap grid gap-x-6 gap-y-8 py-22 md:grid-cols-12 md:py-32">
          <h2 className="type-section md:col-span-5">Before anything is printed</h2>
          <ul className="md:col-span-7">
            {[
              'All letters in these files are shapes, so the printer needs no fonts.',
              'The drawings stop at the finished edge. Ask the printer how much extra colour they need outside it for cutting.',
              'The reds are screen colours. Ask for a proof on the real card, jute, board or film first.',
              'Read the company name, address, email and phone number once more on the proof. A wrong digit costs a whole print run.',
            ].map((text) => (
              <li key={text} className="max-w-[64ch] border-t border-soil/30 py-4 last:border-b">
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <BrandEnd current="/brand/applications" tone="bg-chilli" />
    </main>
  );
}
