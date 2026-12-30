import type { Metadata } from 'next';
import Link from 'next/link';
import { directionIds, directions, unbroken, type DirectionId } from '@/components/directions/data';
import { Frame, FramePair } from '@/components/directions/frame';

export const metadata: Metadata = {
  title: 'Three directions',
  description: 'Three brand directions for Guntur Mirchi, compared.',
};

const wrap = 'mx-auto max-w-[1600px] px-4 md:px-12';

const comparison: { question: string; answers: Record<DirectionId, string> }[] = [
  {
    question: 'What fills the screen',
    answers: {
      a: 'Red fields, more than half of every screen',
      b: 'Ivory pages with one red spine',
      c: 'Dark ground and one huge pod',
    },
  },
  {
    question: 'What an importer sees first',
    answers: {
      a: 'Where the chilli comes from, at the scale of a yard',
      b: 'An orderly trading house that publishes its rates',
      c: 'The product itself, close up',
    },
  },
  {
    question: 'When a farmer sees a rate on a phone',
    answers: {
      a: 'After one scroll, five varieties together',
      b: 'On the first screen, without scrolling',
      c: 'On the first screen, but only Teja S17',
    },
  },
  {
    question: 'Known with the logo covered',
    answers: {
      a: 'Yes. The plots and paths are the identity',
      b: 'Partly. The spine and tags carry it',
      c: 'Only while the photograph is showing',
    },
  },
  {
    question: 'Photographs it depends on',
    answers: {
      a: 'One yard from above, then ordinary good photos',
      b: 'Very few',
      c: 'Five macro photographs of a high standard',
    },
  },
  {
    question: 'On a sack or a trade stand',
    answers: {
      a: 'Strong. Plots scale to any surface',
      b: 'Quiet. Better on paper than on a wall',
      c: 'Strong in print, hard on jute',
    },
  },
];

function OpenLink({ id, className }: { id: DirectionId; className: string }) {
  return (
    <Link href={`/brand/directions/${id}`} className={`btn ${className}`}>
      See {directions[id].name}
    </Link>
  );
}

export default function DirectionsPage() {
  const { a, b, c } = directions;
  return (
    <main id="main">
      <section className="bg-chilli text-husk">
        <div className={`${wrap} pt-16 pb-14 md:pt-28 md:pb-20`}>
          <h1 className="max-w-[16ch] font-serif text-[3rem] leading-[0.98] font-light tracking-[-0.025em] md:text-[6.5rem]">
            Three directions. We chose The Yard.
          </h1>
          <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-12 md:items-end md:gap-6">
            <p className="max-w-[52ch] text-xl leading-[1.4] md:col-span-7 md:text-2xl">
              Chosen on 30 December 2026. It comes straight from how Guntur dries its chillies, and it stays recognisable on a
              phone, a sack and a trade stand.
            </p>
            <p className="md:col-span-5 md:text-right">
              <Link href="/brand/directions/hero/a" className="btn bg-husk text-soil">
                Scroll its opening
              </Link>
            </p>
          </div>
        </div>
        <div className={`${wrap} pb-4 md:pb-12`}>
          <FramePair view="a-split" name={a.name} />
        </div>
      </section>

      <section className="bg-husk">
        <div className={`${wrap} pt-10 pb-22 md:pt-16 md:pb-32`}>
          <div className="grid gap-6 md:grid-cols-12">
            <h2 className={`text-[2.5rem] leading-[1.02] md:col-span-5 md:text-[4.5rem] ${a.headingClass}`}>{a.name}</h2>
            <div className="md:col-span-7">
              <p className="max-w-[56ch] text-xl leading-[1.4] md:text-2xl">{a.summary}</p>
              <p className="mt-8">
                <OpenLink id="a" className="bg-chilli text-husk" />
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-l-[24px] border-chilli bg-paper md:border-l-[88px]">
        <div className={`${wrap} grid gap-10 py-22 md:grid-cols-12 md:gap-6 md:py-32`}>
          <div className="md:col-span-4">
            <h2 className={`text-[2.25rem] leading-[1.06] md:text-[3.25rem] ${b.headingClass}`}>{b.name}</h2>
            <p className="mt-6 max-w-[44ch]">{b.summary}</p>
            <p className="mt-8">
              <OpenLink id="b" className="bg-soil text-husk" />
            </p>
          </div>
          <div className="border border-soil/30 md:col-span-8">
            <Frame src="/brand/directions/hero/b" title={`${b.name}, desktop`} width={1440} height={900} />
          </div>
        </div>
      </section>

      <section className="bg-soil text-husk">
        {/* The drawing runs off the right edge, so its oxblood never meets this soil ground. */}
        <div className="grid md:grid-cols-[0.42fr_1fr]">
          <div className="flex flex-col justify-end px-4 py-14 md:px-10 md:py-12">
            <h2 className={`text-[2rem] leading-[1.06] md:text-[2.5rem] ${c.headingClass}`}>{unbroken(c.name)}</h2>
            <p className="mt-5 max-w-[44ch] text-jute">{c.summary}</p>
            <p className="mt-8">
              <OpenLink id="c" className="border border-husk" />
            </p>
          </div>
          <Frame src="/brand/directions/hero/c" title={`${c.name}, desktop`} width={1440} height={900} edge={false} />
        </div>
      </section>

      <section className="bg-husk">
        <div className={`${wrap} py-22 md:py-40`}>
          <h2 className="font-serif text-[2rem] leading-[1.08] font-light tracking-[-0.02em] md:text-5xl">
            The three side by side
          </h2>
          <table className="mt-10 w-full border-collapse text-left max-md:block md:mt-14">
            <thead className="max-md:sr-only">
              <tr className="border-b-2 border-soil align-bottom">
                <th scope="col" className="w-1/4 py-4 pr-6 font-normal text-umber">
                  Question
                </th>
                {directionIds.map((id) => (
                  <th key={id} scope="col" className="w-1/4 py-4 pr-6 text-xl font-medium">
                    {directions[id].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-md:block">
              {comparison.map((row) => (
                <tr key={row.question} className="border-b border-soil/30 align-top max-md:block max-md:py-6">
                  <th scope="row" className="py-5 pr-6 font-medium max-md:block max-md:pt-0 max-md:pb-2 max-md:text-xl">
                    {row.question}
                  </th>
                  {directionIds.map((id) => (
                    <td key={id} className="py-5 pr-6 leading-[1.5] max-md:block max-md:py-1.5 max-md:pr-0">
                      <span className="block text-sm leading-[1.4] text-umber md:hidden">{directions[id].name}</span>
                      {row.answers[id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-22 grid gap-12 md:mt-40 md:grid-cols-12 md:gap-6">
            <div className="md:col-span-5">
              <h2 className="font-serif text-[2rem] leading-[1.08] font-light tracking-[-0.02em] md:text-5xl">
                Three symbols, which can be swapped
              </h2>
              <p className="mt-6 max-w-[48ch]">
                Each symbol is shown with the direction it suits best, but the choice is separate. We chose గ. It is
                the only one a Telugu reader can say aloud.
              </p>
            </div>
            <ul className="grid grid-cols-[1.5fr_1fr] gap-3 md:col-span-7 md:grid-cols-[1.6fr_1fr] md:gap-6">
              <li className="row-span-2 flex items-center justify-center bg-chilli p-8 text-husk md:p-14">
                <a.logo.Mark className="w-full max-w-72" title={a.logo.name} />
              </li>
              <li className="flex items-center justify-center bg-paper p-6 text-chilli md:p-10">
                <b.logo.Mark className="w-full max-w-32" title={b.logo.name} />
              </li>
              <li className="flex items-center justify-center bg-soil p-6 text-husk md:p-10">
                <c.logo.Mark className="w-full max-w-32" title={c.logo.name} />
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-chilli text-husk">
        <div className={`${wrap} py-22 md:py-32`}>
          <h2 className="max-w-[20ch] font-serif text-[2.5rem] leading-[1.02] font-light tracking-[-0.02em] md:text-[4.5rem]">
            We build The Yard, and give the price page to the ledger.
          </h2>
          <div className="mt-10 grid gap-8 text-xl leading-[1.45] md:mt-14 md:grid-cols-12 md:gap-6">
            <p className="max-w-[48ch] md:col-span-6">
              The Yard is weakest at showing many numbers at once. The ruled table from the Commission Ledger is
              strongest there. The price board uses it, on paper, inside a red field.
            </p>
            <p className="max-w-[48ch] md:col-span-6">
              From the Cross-section we can keep the callouts. They belong on the variety pages, where heat and colour
              value need explaining.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
