import { RangeBar } from '@/components/prices/range-bar';
import { type Board, type BoardLine, changeWords, mainVarietyIds, type Scale, scaleFor } from '@/lib/prices/board';
import { type Copy, copy, price, type Unit } from '@/lib/prices/copy';
import { rupees } from '@/lib/prices/format';
import { gradeNames } from '@/lib/prices/types';
import { site } from '@/lib/site';

/**
 * The ruled rate sheet, carried over from the Commission Ledger direction:
 * a paper page, hairline rules and the double copper rule of an account book.
 */
export const rule = 'border-b border-soil/25';
export const doubleRule =
  'border-l border-copper shadow-[inset_4px_0_0_var(--color-paper),inset_5px_0_0_var(--color-copper)]';
export const head = 'pb-3 text-left align-bottom type-small font-normal text-umber';

/** Prices along the top of the range bars. */
export function ScaleHead({ scale, unit = 'quintal', sparse }: { scale: Scale; unit?: Unit; sparse?: boolean }) {
  return (
    <span className="relative mx-5 block h-5">
      {scale.ticks.map((tick, i) => (
        <span
          key={tick}
          className={`figures absolute -translate-x-1/2 type-small text-umber ${sparse && i % 2 ? 'max-xl:hidden' : ''}`}
          style={{ left: `${scale.at(tick)}%` }}
        >
          {price(tick, unit).slice(1)}
        </span>
      ))}
    </span>
  );
}

/** Homepage: the five varieties, with range bars on one shared scale. */
export function RangeSheet({ board, caption }: { board: Board; caption: string }) {
  const lines = board.main;
  const scale = scaleFor(lines);
  const missing = board.unquoted.filter((u) => (mainVarietyIds as readonly string[]).includes(u.id));
  return (
    <>
      <ul className="md:hidden">
        <li aria-hidden="true" className={`${rule} figures flex justify-between py-3 type-small text-umber`}>
          <span>{rupees(scale.ticks[0]!)}</span>
          <span>{rupees(scale.ticks.at(-1)!)}</span>
        </li>
        {lines.map((line) => (
          <li key={line.id} className={`${rule} py-4`}>
            <p className="flex items-baseline justify-between gap-4">
              <span className="type-name">{line.name}</span>
              <span className="type-small whitespace-nowrap text-umber">{changeWords(line.change)}</span>
            </p>
            <p className="figures mt-1.5 mb-3 text-[1.75rem] leading-[1.1] font-medium">
              {rupees(line.low)} to {rupees(line.high)}
            </p>
            <RangeBar line={line} scale={scale} />
          </li>
        ))}
        {missing.map((line) => (
          <li key={line.id} className={`${rule} flex items-baseline justify-between gap-4 py-5`}>
            <span className="type-name">{line.name}</span>
            <span className="text-umber">{copy.en.notQuoted}</span>
          </li>
        ))}
      </ul>
      <table className="w-full border-collapse max-md:hidden">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className={rule}>
            <th scope="col" className={`${head} w-[24%] lg:w-[22%]`}>
              Variety
            </th>
            <td className={`${doubleRule} w-[37%] pr-2 pb-3 pl-4 align-bottom lg:pr-8 lg:pl-9`} aria-hidden="true">
              <ScaleHead scale={scale} />
            </td>
            <th scope="col" className={`${head} text-right!`}>
              Medium
            </th>
            <th scope="col" className={`${head} text-right!`}>
              Deluxe
            </th>
            <th scope="col" className={`${head} w-[17%] pl-5 lg:pl-12`}>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.id} className={`${rule} h-[76px]`}>
              <th scope="row" className="pr-4 text-left type-name">
                {line.name}
              </th>
              <td className={`${doubleRule} pr-2 pl-4 lg:pr-8 lg:pl-9`}>
                <span className="mx-5 block">
                  <RangeBar line={line} scale={scale} />
                </span>
              </td>
              <td className="figures text-right text-[1.375rem] lg:text-[1.625rem]">{rupees(line.low)}</td>
              <td className="figures text-right text-[1.375rem] font-semibold lg:text-[1.625rem]">{rupees(line.high)}</td>
              <td className="pl-5 text-base leading-snug text-balance lg:pl-12">{changeWords(line.change)}</td>
            </tr>
          ))}
          {missing.map((line) => (
            <tr key={line.id} className={`${rule} h-[76px]`}>
              <th scope="row" className="pr-4 text-left type-name">
                {line.name}
              </th>
              <td colSpan={4} className={`${doubleRule} pl-9 text-umber`}>
                {copy.en.notQuoted}. {copy.en.lastQuoted(line.lastQuoted)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Every grade on one sheet of paper. Only the printer sees it. */
export function PrintSheet({ board, words, unit }: { board: Board; words: Copy; unit: Unit }) {
  const lines = [...board.main, ...board.others];
  const row = (line: BoardLine) => (
    <tr key={line.id} className="border-b border-black/40">
      <th scope="row" className="py-1.5 text-left font-medium">
        {words.names[line.id] ?? line.name}
      </th>
      {gradeNames.map((grade) => {
        const found = line.grades.find((g) => g.grade === grade);
        return (
          <td key={grade} className="figures py-1.5 text-right">
            {found ? price(found.price, unit) : ''}
          </td>
        );
      })}
      <td className="py-1.5 pl-4">{line.change ? words.change(line.change, unit) : ''}</td>
    </tr>
  );
  return (
    <div className="hidden bg-white text-black print:block" aria-hidden="true">
      <p className="text-3xl font-medium">
        {site.name}. {words.ratesOf} {words.format.longDate(board.marketDate)}
      </p>
      <p className="mt-2">
        {words.perUnit[unit]}.{' '}
        <span lang="en">{[board.arrivals, board.note].filter(Boolean).map((w) => `“${w}”`).join(', ')}</span>
      </p>
      <table className="mt-5 w-full border-collapse border-t-2 border-black">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1.5 text-left font-normal">{words.variety}</th>
            {gradeNames.map((grade) => (
              <th key={grade} className="py-1.5 text-right font-normal">
                {words.grades[grade]}
              </th>
            ))}
            <th className="py-1.5 pl-4 text-left font-normal">{words.changeHead}</th>
          </tr>
        </thead>
        <tbody>{lines.map(row)}</tbody>
      </table>
      <p className="mt-5">{words.terms}</p>
      <p className="mt-2">
        {site.address.join(', ')}. {site.phone}. gunturmirchi.in/prices/{board.marketDate}
      </p>
    </div>
  );
}

export function TermsNote({ className = '', words = copy.en }: { className?: string; words?: Copy }) {
  return (
    <p className={`max-w-[62ch] text-base ${className}`}>
      {words.terms}
    </p>
  );
}
