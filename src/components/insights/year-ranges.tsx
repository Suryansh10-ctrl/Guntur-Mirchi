import { ChevronIcon } from '@/components/icons';
import { mainVarietyIds, niceTicks } from '@/lib/prices/board';
import { rupees } from '@/lib/prices/format';
import { yearRanges } from '@/lib/prices/history';
import { priceBook } from '@/lib/prices/source';
import { varietyBy } from '@/lib/varieties';

/** One panel for each variety, all on the same scale. A bar runs from the lowest to the highest price of the year. */
export async function YearRanges() {
  const { days } = await priceBook();
  const panels = mainVarietyIds.map((id) => ({ variety: varietyBy(id)!, years: yearRanges(days, id) }));
  const all = panels.flatMap((p) => p.years);
  const ticks = niceTicks(Math.min(...all.map((y) => y.low)), Math.max(...all.map((y) => y.high)));
  const [bottom, top] = [ticks[0]!, ticks.at(-1)!];
  const at = (price: number) => ((price - bottom) / (top - bottom)) * 100;
  return (
    <figure className="my-10 bg-paper px-4 py-6 font-sans max-md:-mx-4 md:p-8">
      <figcaption className="max-w-[60ch] text-base">
        Deluxe grade, ₹ per quintal. Each bar runs from the lowest to the highest price of the year. The cut marks the
        middle price.
      </figcaption>
      <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {panels.map(({ variety, years }) => (
          <div key={variety.id}>
            <h3 className="font-medium">{variety.name}</h3>
            <div aria-hidden="true" className="relative mt-4 ml-12 h-44">
              {ticks.map((tick) => (
                <span key={tick} className="absolute inset-x-0 h-px bg-soil/20" style={{ bottom: `${at(tick)}%` }}>
                  <span className="figures absolute right-full mr-2 -translate-y-1/2 type-small text-umber">
                    {tick.toLocaleString('en-IN')}
                  </span>
                </span>
              ))}
              <span className="absolute inset-0 flex gap-1">
                {years.map((year) => (
                  <span key={year.year} className="relative flex-1">
                    <span
                      className={`absolute inset-x-0 ${variety.tone}`}
                      style={{ bottom: `${at(year.low)}%`, height: `${at(year.high) - at(year.low)}%` }}
                    />
                    <span className="absolute inset-x-0 h-[3px] translate-y-1/2 bg-paper" style={{ bottom: `${at(year.middle)}%` }} />
                    <span className="figures absolute inset-x-0 top-full pt-2 text-center type-small text-umber">
                      {String(year.year).slice(2)}
                    </span>
                  </span>
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
      <details className="group mt-12 border-t border-soil/30">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-base">
          Show these prices as a table
          <ChevronIcon className="size-5 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Deluxe prices by year">
          <table className="figures w-full min-w-[32rem] border-collapse text-right text-base">
            <caption className="sr-only">Lowest, middle and highest Deluxe price by year, ₹ per quintal</caption>
            <thead>
              <tr className="text-umber">
                {['Variety', 'Year', 'Lowest', 'Middle', 'Highest'].map((head, i) => (
                  <th key={head} scope="col" className={`py-2 font-normal ${i ? '' : 'text-left'}`}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {panels.flatMap(({ variety, years }) =>
                years.map((year) => (
                  <tr key={`${variety.id}-${year.year}`} className="border-t border-soil/20">
                    <th scope="row" className="py-2 text-left font-normal">
                      {variety.name}
                    </th>
                    <td className="py-2">{year.year}</td>
                    <td className="py-2">{rupees(year.low)}</td>
                    <td className="py-2">{rupees(year.middle)}</td>
                    <td className="py-2">{rupees(year.high)}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
