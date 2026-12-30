import { PlotMark } from '@/components/brand/marks';
import type { Board } from '@/lib/prices/board';
import { marketDate, rupees } from '@/lib/prices/format';
import { gradeNames } from '@/lib/prices/types';
import s from './ledger-hero.module.css';

const nav = ['Prices', 'Varieties', 'Quality', 'Export', 'Insights', 'About'];

export function LedgerHero({ board }: { board: Board }) {
  const teja = board.main[0];
  const lines = [...board.main, ...board.others.filter((l) => l.id === 'armoor')];
  const date = marketDate(board.marketDate);

  return (
    <section className={s.book}>
      <div className={s.spine}>
        <PlotMark className="mx-auto mt-[22px] size-10 -translate-x-1.5 max-md:hidden" />
      </div>
      <div className={s.head}>
        <span className="flex items-center gap-3 font-slab text-[1.375rem] leading-none tracking-[-0.02em]">
          <PlotMark className="size-7 text-chilli md:hidden" />
          Guntur Mirchi
        </span>
        <span className="flex items-center gap-7 text-base max-lg:hidden">
          {nav.map((item) => (
            <span key={item}>{item}</span>
          ))}
          <span className="border-b-2 border-chilli pb-1 font-medium">Request a quote</span>
        </span>
        <span className="font-medium lg:hidden">Menu</span>
      </div>

      <div className={s.pages}>
        <div className={s.left}>
          <div>
            <h1>From the Heart of Guntur to the World.</h1>
            <p className="mt-7 max-w-[36ch] text-xl leading-[1.5] max-md:mt-4 max-md:text-lg max-md:leading-[1.45]">
              Dried red chillies from Guntur, with market rates published for everyone to see.
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 max-md:mt-5">
              <span className="btn bg-soil text-husk">
                See the latest rates
              </span>
              <span className="underline decoration-1 underline-offset-[6px]">Request a quote</span>
            </p>
          </div>
          {teja ? (
            <div className={s.tag}>
              <span className={s.hole} />
              <p className="font-slab text-xl leading-tight tracking-[-0.01em]">{teja.name}</p>
              <p className="figures mt-1 text-[1.75rem] leading-tight font-medium text-chilli">
                {rupees(teja.low)} to {rupees(teja.high)}
              </p>
              <p className="mt-1 text-sm leading-[1.4] text-umber">{date}, per quintal</p>
            </div>
          ) : null}
        </div>

        <div className={s.right}>
          <div className="flex items-baseline justify-between gap-6 pb-3 max-md:flex-col max-md:gap-0 max-md:pb-1">
            <h2 className="font-slab text-[1.75rem] leading-tight tracking-[-0.02em] max-md:text-[1.375rem]">
              Rates of {date}
            </h2>
            <p className="text-base text-umber max-md:text-sm">₹ per quintal (100 kg)</p>
          </div>
          <table className={s.sheet}>
            <thead>
              <tr>
                <th scope="col">Variety</th>
                {gradeNames.map((grade) => (
                  <th key={grade} scope="col">
                    {grade}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((variety) => (
                <tr key={variety.id}>
                  <th scope="row">{variety.name}</th>
                  {variety.grades.map(({ grade, price }) => (
                    <td key={grade}>{price.toLocaleString('en-IN')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <ul className={s.list}>
            {lines.map((variety) => (
              <li key={variety.id}>
                <span className="font-slab text-lg leading-tight tracking-[-0.01em]">{variety.name}</span>
                <span className="figures text-[1.375rem] leading-none font-medium whitespace-nowrap">
                  {rupees(variety.low)} to {rupees(variety.high)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-[62ch] text-base leading-[1.5] text-umber max-md:mt-4">
            On the sheet that day: {board.arrivals}. {board.note}.
          </p>
          <p className="mt-auto max-w-[62ch] pt-6 text-base leading-[1.5] max-md:pt-4">
            Basic farmer prices. Hamali, cartage, cess, commission and GST extra. [CONFIRM: current wording]
          </p>
        </div>
      </div>
    </section>
  );
}
