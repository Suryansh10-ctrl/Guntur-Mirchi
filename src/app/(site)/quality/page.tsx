import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLink } from '@/components/arrow-link';
import { BreadcrumbData } from '@/components/json-ld';
import { Photo } from '@/components/photo';
import { SourceList } from '@/components/source-list';
import { VarietyScale } from '@/components/varieties/scales';
import type { BoardLine } from '@/lib/prices/board';
import { longDate, rupees } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';
import { site, specSheetHref } from '@/lib/site';
import { aflatoxinEu, wholeLimits } from '@/lib/standards';

export const metadata: Metadata = {
  title: 'Chilli quality: heat, colour, moisture, aflatoxin and grade',
  description:
    'What is measured in dried red chilli and why it changes what you pay. Indian and European limits with their sources, and a spec sheet to download.',
  alternates: { canonical: '/quality' },
};

function Measure({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h2 className="type-page">{title}</h2>
      <div className="mt-6 max-w-[46ch] space-y-4">{children}</div>
    </>
  );
}

/** Four columns from zero, so their heights can be compared honestly. */
function GradeSteps({ line }: { line: BoardLine }) {
  const tones = ['bg-tone-334', 'bg-tone-teja', 'bg-tone-341', 'bg-tone-byadgi'];
  return (
    <ul className="flex h-[24rem] items-end gap-3 md:h-[30rem] md:gap-6">
      {line.grades.map(({ grade, price }, i) => (
        <li
          key={grade}
          className={`${tones[i]} flex flex-1 flex-col justify-between p-3 text-husk md:p-6`}
          style={{ height: `${(price / line.high) * 100}%` }}
        >
          <span className="figures text-[clamp(1.125rem,2.6vw,2.25rem)] leading-none font-medium">{rupees(price)}</span>
          <span className="leading-tight max-md:text-base">{grade}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function QualityPage() {
  const board = await latestBoard();
  const line = board.main.find((l) => l.grades.length === 4);
  const download = (
    <a href={specSheetHref} download className="btn bg-husk text-soil">
      Download the spec sheet
    </a>
  );
  return (
    <>
      <BreadcrumbData trail={[{ name: 'Quality', path: '/quality' }]} />
      <header className="grid gap-3 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-20 bg-soil px-4 pt-12 pb-10 text-husk md:col-span-8 md:min-h-[clamp(32rem,72vh,46rem)] md:pt-20 md:pb-14 md:pl-[var(--gutter)]">
          <h1 className="max-w-[12ch] type-hero">What to check before you buy</h1>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 md:pr-10">
            <p className="max-w-[40ch] type-lead">
              Five things decide most of the price of a dried chilli. Here is what each one means and what to ask for.
            </p>
            {download}
          </div>
        </div>
        <Photo
          of="sortingHands"
          first
          sizes="(min-width: 768px) 45vw, 100vw"
          position="50% 30%"
          className="bg-chilli max-md:aspect-[5/4] md:col-span-4"
        />
      </header>

      <section className="mt-22 grid gap-3 md:mt-36 md:gap-6 lg:grid-cols-12">
        <div className="bg-tone-teja px-4 py-10 text-husk md:py-14 md:pr-10 md:pl-[var(--gutter)] lg:col-span-5">
          <Measure title="Heat">
            <p>
              Heat is given in Scoville heat units, SHU. A laboratory measures the compounds that burn and converts the
              result.
            </p>
            <p>
              It decides how much chilli goes into a recipe. If your sauce is set for 40,000 SHU and the lot comes in at
              70,000, the batch is wrong. Agree on a range, not a single number: the same variety moves with the field
              and the picking.
            </p>
          </Measure>
        </div>
        <div className="flex flex-col justify-center bg-paper px-4 py-8 [--ground:var(--color-paper)] md:p-10 lg:col-span-7 lg:pr-[var(--gutter)]">
          <VarietyScale kind="heat" caption="Usual heat of the five varieties, in SHU" />
          <p className="mt-4 type-small text-umber">Usual range for each variety, in SHU. Not a test of one lot.</p>
        </div>

        <div className="flex flex-col justify-center bg-paper px-4 py-8 [--ground:var(--color-paper)] max-lg:order-1 md:p-10 lg:col-span-6 lg:pl-[var(--gutter)]">
          <VarietyScale kind="colour" caption="Usual colour value of the five varieties, in ASTA" />
          <p className="mt-4 type-small text-umber">
            Usual range for each variety, in ASTA. Not a test of one lot.
          </p>
        </div>
        <div className="bg-tone-byadgi px-4 py-10 text-husk md:py-14 md:pr-[var(--gutter)] md:pl-[var(--gutter)] lg:col-span-6 lg:pl-10">
          <Measure title="Colour value">
            <p>
              Colour value is how much red can be drawn out of the pod. It is not how red the skin looks. The unit is
              ASTA, named after the American Spice Trade Association, which wrote the method.
            </p>
            <p>
              It matters most for masala, sausages, sauces and colour extraction. Colour fades in heat and light, so ask
              when the lot was tested as well as what it scored.
            </p>
          </Measure>
        </div>
      </section>

      <section className="mt-3 grid gap-3 md:mt-6 md:grid-cols-12 md:gap-6">
        <div className="flex flex-col justify-between gap-14 bg-tone-334 px-4 py-10 text-husk md:col-span-5 md:py-14 md:pr-8 md:pl-[var(--gutter)] lg:col-span-4">
          <p className="font-serif text-[clamp(5.5rem,11vw,10rem)] leading-[0.85] font-light tracking-[-0.04em]">11%</p>
          <div>
            <Measure title="Moisture">
              <p>
                The most water Indian food law allows in whole dried chilli. You pay by weight, so extra water is money.
                A damp bag also grows mould on a long voyage.
              </p>
            </Measure>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-14 bg-soil px-4 py-10 text-husk md:col-span-7 md:py-14 md:pr-[var(--gutter)] md:pl-10 lg:col-span-8">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:flex md:gap-x-14">
            {[
              [aflatoxinEu.b1, 'µg per kg of aflatoxin B1'],
              [aflatoxinEu.total, 'µg per kg of all aflatoxins together'],
            ].map(([figure, name]) => (
              <div key={name} className="flex flex-col-reverse justify-end gap-4">
                <dt className="max-w-[20ch] text-jute">{name}</dt>
                <dd className="font-serif text-[clamp(5.5rem,11vw,10rem)] leading-[0.85] font-light tracking-[-0.04em]">
                  {figure}
                </dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
            <div>
              <Measure title="Aflatoxin">
                <p>
                  A poison made by mould. You cannot see it, taste it or cook it out, so only a laboratory can clear a
                  lot. The two figures above are the most the European Union accepts in dried chilli.
                </p>
              </Measure>
            </div>
            <div className="space-y-4 lg:self-end">
              <p className="max-w-[46ch]">
                India tests as well. The Spices Board requires chilli to be tested before it is shipped to most
                countries.
              </p>
              <SourceList of={['cbi', 'spicesBoard']} className="max-w-[60ch] text-jute" />
            </div>
          </div>
        </div>
      </section>

      {line ? (
        <section className="mt-22 md:mt-36">
          <div className="wrap grid gap-x-6 gap-y-6 pb-10 md:grid-cols-12 md:pb-14">
            <h2 className="type-page md:col-span-5">Stem and grade</h2>
            <div className="space-y-4 md:col-span-7 lg:col-span-6 lg:col-start-7">
              <p className="max-w-[56ch]">
                Stems weigh something and nobody grinds them. If you make powder or flakes, ask for stemless and compare
                the two prices per kilo you can use.
              </p>
              <p className="max-w-[56ch]">
                The rate sheet sorts each variety into four grades. On {longDate(board.marketDate)}, moving from Medium
                to Deluxe in {line.name} added {rupees(line.high - line.low)} to a quintal.
              </p>
              <p className="max-w-[56ch]">Our graders go by colour alone: how deep, bright and even the red is.</p>
            </div>
          </div>
          <GradeSteps line={line} />
          <p className="wrap mt-4 type-small text-umber">
            {line.name}, {longDate(board.marketDate)}, ₹ per quintal, which is 100 kg. Column heights start from zero.
          </p>
        </section>
      ) : null}

      <section className="mt-22 bg-chilli text-husk md:mt-36">
        <div className="wrap py-14 md:py-24">
          <h2 className="max-w-[16ch] type-page">The limits, line by line</h2>
          <p className="mt-5 max-w-[56ch]">
            The most that is allowed in whole dried chilli, in percent by weight. Indian law sets the first column.
            Agmark is the government’s grading mark, and its Special grade is the strictest of the three.
          </p>
          <div className="mt-10 bg-paper px-4 pt-6 pb-8 text-soil max-md:-mx-4 md:mt-14 md:px-10 md:pt-8 md:pb-10">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Limits for whole dried chilli, percent by weight</caption>
              <thead>
                <tr className="border-b border-soil/25 align-bottom type-small text-umber">
                  <th scope="col" className="w-[42%] pb-3 font-normal">
                    Measured
                  </th>
                  <th scope="col" className="pb-3 text-right font-normal">
                    Indian law, FSSAI
                  </th>
                  <th scope="col" className="pb-3 pl-3 text-right font-normal">
                    Agmark Standard
                  </th>
                  <th scope="col" className="pb-3 pl-3 text-right font-normal">
                    Agmark Special
                  </th>
                </tr>
              </thead>
              <tbody>
                {wholeLimits.map((row) => (
                  <tr key={row.name} className="border-b border-soil/25">
                    <th scope="row" className="py-3.5 pr-3 leading-snug font-normal">
                      {row.name}
                    </th>
                    {[row.fssai, row.standard, row.special].map((value, i) => (
                      <td key={i} className="figures py-3.5 text-right text-xl md:text-2xl">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <SourceList of={['fssai', 'agmark']} className="mt-5 max-w-[90ch] text-umber" />
          </div>
        </div>
      </section>

      <section className="wrap grid gap-x-6 gap-y-10 py-22 md:grid-cols-12 md:py-36">
        <h2 className="type-page md:col-span-6">Our own test reports</h2>
        <div className="space-y-5 md:col-span-6 lg:col-span-5 lg:col-start-8">
          <p>
            We send laboratory reports on request. A report belongs to one lot on one date, so ask for one that covers
            the lot you are buying. A general promise about quality is worth very little.
          </p>
          <p>
            {site.legalName} holds an FSSAI food licence, a Spices Board exporter certificate and an Importer Exporter
            Code. Ask for the numbers and look them up.
          </p>
          <p className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-3">
            <a href={specSheetHref} download className="btn bg-chilli text-husk">
              Download the spec sheet
            </a>
            <ArrowLink href="/varieties">The five varieties</ArrowLink>
          </p>
          <p className="type-small text-umber">
            PDF, two pages. Or{' '}
            <Link href="/spec-sheet" className="link">
              read it as a page
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
