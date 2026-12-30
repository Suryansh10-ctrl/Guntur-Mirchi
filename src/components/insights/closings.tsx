import { shortDate, rupees } from '@/lib/prices/format';
import { closingTally, summerClosings } from '@/lib/prices/history';
import { priceBook } from '@/lib/prices/source';
import { varietyBy } from '@/lib/varieties';

const closings = async () => summerClosings((await priceBook()).days);

/** April to June of each year on one line. The field is the time without rates. */
export async function Closings() {
  const list = await closings();
  const day = (iso: string) => (Date.parse(iso) - Date.parse(`${iso.slice(0, 4)}-04-15`)) / 86_400_000;
  const span = 77; // 15 April to 30 June
  const months = [
    { name: 'May', at: 16 },
    { name: 'June', at: 47 },
  ];
  return (
    <figure className="my-10 bg-paper px-4 py-6 font-sans max-md:-mx-4 md:p-8">
      <figcaption className="text-base">
        Last rates before the closing, first rates after it, and the days between them.
      </figcaption>
      <div aria-hidden="true" className="relative mt-6 h-6 type-small text-umber md:ml-20">
        {months.map((month) => (
          <span key={month.name} className="absolute border-l border-soil/30 pl-2" style={{ left: `${(month.at / span) * 100}%` }}>
            {month.name}
          </span>
        ))}
      </div>
      <ul>
        {list.map((c) => (
          <li key={c.year} className="grid items-center gap-x-6 gap-y-2 border-t border-soil/25 py-4 md:grid-cols-[3.5rem_1fr]">
            <span className="figures text-xl font-medium">{c.year}</span>
            <span className="relative block h-12">
              {months.map((month) => (
                <span
                  key={month.name}
                  aria-hidden="true"
                  className="absolute inset-y-0 w-px bg-soil/20"
                  style={{ left: `${(month.at / span) * 100}%` }}
                />
              ))}
              <span
                className="figures absolute inset-y-0 flex items-center justify-between gap-2 bg-tone-byadgi px-2.5 text-base whitespace-nowrap text-husk md:px-4"
                style={{ left: `${(day(c.lastRates) / span) * 100}%`, width: `${(c.days / span) * 100}%` }}
              >
                <span>{shortDate(c.lastRates)}</span>
                <span className="max-md:sr-only">{c.days} days</span>
                <span>{shortDate(c.firstRates)}</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const words = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times'];
const times = (n: number) => words[n] ?? `${n} times`;

export async function ClosingTally() {
  const tally = closingTally(await closings());
  return (
    <p className="my-5 max-w-[62ch]">
      We compared the Deluxe price on the last day before each closing with the first day after it, for all five
      varieties. That makes {tally.all} pairs. The price was higher {times(tally.higher)}, the same {times(tally.same)} and lower{' '}
      {times(tally.lower)}.
    </p>
  );
}

export async function ClosingPrices() {
  const list = await closings();
  const ids = list[0]?.prices.map((p) => p.id) ?? [];
  return (
    <div className="relative my-10 overflow-x-auto bg-paper px-4 py-4 font-sans max-md:-mx-4 md:px-8 md:py-6" tabIndex={0} role="region" aria-label="Prices before and after each closing">
      <table className="figures w-full min-w-[40rem] border-collapse text-right">
        <caption className="pb-4 text-left text-base">Deluxe, ₹ per quintal, before and after each closing</caption>
        <thead>
          <tr className="type-small text-umber">
            <th scope="col" className="sticky left-0 bg-paper pr-3 pb-3 text-left font-normal">
              Year
            </th>
            {ids.map((id) => (
              <th key={id} scope="col" className="pb-3 pl-3 font-normal">
                {varietyBy(id)?.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((c) => (
            <tr key={c.year} className="border-t border-soil/25 align-top">
              <th scope="row" className="sticky left-0 bg-paper py-3 pr-3 text-left font-medium">
                {c.year}
              </th>
              {ids.map((id) => {
                const pair = c.prices.find((p) => p.id === id);
                return (
                  <td key={id} className="py-3 pl-3">
                    {pair ? (
                      <>
                        <span className="block text-umber">{rupees(pair.before)}</span>
                        <span className={`block ${pair.after === pair.before ? '' : 'font-medium'}`}>
                          <span className="sr-only">then </span>
                          {rupees(pair.after)}
                        </span>
                      </>
                    ) : (
                      'Not quoted'
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
