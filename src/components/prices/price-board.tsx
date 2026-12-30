'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useId, useState, useTransition } from 'react';
import { ChevronIcon, WhatsAppIcon } from '@/components/icons';
import { UnitAndLanguage } from '@/components/prices/controls';
import { DatePicker } from '@/components/prices/date-picker';
import { RangeBar, Trend } from '@/components/prices/range-bar';
import { doubleRule, head, PrintSheet, rule, ScaleHead, TermsNote } from '@/components/prices/rate-sheet';
import { useSettings, useToday } from '@/components/prices/settings';
import {
  type Board,
  type BoardLine,
  type DayUpdate,
  fatkiOf,
  mainVarietyIds,
  otherIds,
  type PriceSeries,
  type Scale,
  scaleFor,
  sheetWords,
  type UnquotedLine,
} from '@/lib/prices/board';
import { daysBetween, indiaDate, indiaTime } from '@/lib/prices/clock';
import { type Copy, copy, price, type Unit } from '@/lib/prices/copy';
import { shareText } from '@/lib/prices/share';
import { site } from '@/lib/site';
import { varieties } from '@/lib/varieties';

export interface BoardProps {
  board: Board;
  series: PriceSeries;
  /** Every market day, for the date picker. */
  dates: string[];
  /** When the sheet was read, and whether the last try worked. */
  readAt: string;
  connected: boolean;
  /** Today in India when the page was made. */
  renderedOn: string;
  /** The sheet's words when it says the market has closed since the last rates. */
  closure?: string | null;
  /** Set on the page of one market day. */
  update?: DayUpdate;
  /** Fixes the clock or the loading state, for the pages that show every state. */
  today?: string;
  opening?: string;
}

/** Opening a page that was saved a while ago asks once for a newer one. */
function useNewerRates(readAt: string, active: boolean) {
  const router = useRouter();
  const [pending, start] = useTransition();
  useEffect(() => {
    if (!active || Date.now() - Date.parse(readAt) < 11 * 60_000) return;
    // The visit itself told the server to read the sheet again. Give it a moment.
    const timer = setTimeout(() => start(() => router.refresh()), 2500);
    return () => clearTimeout(timer);
  }, [readAt, active, router]);
  return pending;
}

function Status({ props, words }: { props: BoardProps; words: Copy }) {
  const { board, readAt, connected, closure, update } = props;
  const today = useToday(props.renderedOn, props.today);
  const checking = useNewerRates(readAt, !update && !props.today);
  const strong = 'inline-block max-w-[60ch] bg-husk px-4 py-3 text-soil';
  const published = board.publishedAt
    ? `${words.updated(indiaDate(board.publishedAt), indiaTime(board.publishedAt))}. `
    : '';

  if (update) {
    const moves = update.text.replace(sheetWords(board), '').trim();
    return (
      <div className="max-w-[60ch] space-y-4">
        {/* The sheet's own words are listed just below, so they are left out here. */}
        {words.lang === 'en' && moves ? <p>{moves}</p> : null}
        {published ? <p>{published}</p> : null}
        {board.correctedFrom ? <p className={strong}>{words.corrected(board.correctedFrom, board.marketDate)}</p> : null}
        <p>
          <Link href="/prices" className="inline-flex min-h-11 items-center link">
            {words.seeLatest}
          </Link>
        </p>
      </div>
    );
  }

  const age = daysBetween(board.marketDate, today);
  const checked = words.checked(indiaDate(readAt), indiaTime(readAt));
  return (
    <div className="max-w-[60ch] space-y-3" aria-live="polite">
      {!connected ? <p className={strong}>{words.offline(indiaDate(readAt), indiaTime(readAt))}</p> : null}
      {closure ? (
        <p className={strong}>
          {words.closed} <span lang="en">“{closure}”</span>
        </p>
      ) : null}
      {age > 2 && !closure ? <p className={strong}>{words.stale(board.marketDate, age)}</p> : null}
      <p>
        {published}
        {connected && age <= 0 ? `${words.today} ` : connected && age <= 2 ? `${words.recent} ` : ''}
        {connected ? (checking ? words.checking : checked) : ''}
      </p>
    </div>
  );
}

function DayFacts({ board, words }: { board: Board; words: Copy }) {
  const quote = (text: string) => <span lang="en">“{text}”</span>;
  // Words that could not be read into a fact are the fact.
  const quotes = [board.bags ? board.arrivals : null, board.sentiment ? board.note : null].filter((t) => t !== null);
  const facts: [string, React.ReactNode][] = [
    [words.arrivals, board.bags ? words.bags(board.bags) : board.arrivals ? quote(board.arrivals) : words.notRecorded],
    [
      words.market,
      board.sentiment ? (
        words.sentiment[board.sentiment]
      ) : board.note ? (
        quote(board.note)
      ) : (
        words.notRecorded
      ),
    ],
  ];
  if (quotes.length) {
    facts.push([
      words.onSheet,
      quotes.map((text, i) => (
        <Fragment key={text}>
          {i ? ', ' : ''}
          {quote(text)}
        </Fragment>
      )),
    ]);
  }
  facts.push([words.source, words.sourceName]);
  return (
    <dl className="grid grid-cols-2 gap-x-4 md:gap-x-6 lg:grid-cols-4">
      {facts.map(([name, value]) => (
        <div key={name} className="border-t border-husk/40 py-3 md:py-4">
          <dt className="type-small">{name}</dt>
          <dd className="mt-1 leading-[1.35]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function GradeList({ title, note, line, words, unit }: {
  title: string;
  note?: React.ReactNode;
  line: BoardLine | undefined;
  words: Copy;
  unit: Unit;
}) {
  const id = useId();
  return (
    <div>
      <p id={id} className="font-medium">
        {title}
        {note ? <span className="block text-base font-normal text-umber">{note}</span> : null}
      </p>
      {line ? (
        <dl className="mt-2" aria-labelledby={id}>
          {line.grades.map(({ grade, price: value, move }) => (
            <div key={grade} className="figures grid grid-cols-[1fr_auto_6.5rem] gap-x-4 border-t border-soil/25 py-2">
              <dt>{words.grades[grade]}</dt>
              <dd className="font-medium">{price(value, unit)}</dd>
              <dd className="text-right text-umber">{move === null ? '' : words.move(move, unit)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 border-t border-soil/25 py-2 text-umber">{words.notQuoted}</p>
      )}
    </div>
  );
}

function LineDetail({ line, board, words, unit, chart }: {
  line: BoardLine;
  board: Board;
  words: Copy;
  unit: Unit;
  chart: boolean;
}) {
  const [, set] = useSettings();
  const isFatki = !line.grades.some((g) => g.grade === 'Deluxe');
  const fatki = board.others.find((l) => l.id === fatkiOf[line.id]);
  const hasPage = varieties.some((v) => v.id === line.id);
  return (
    <div className="grid gap-x-10 gap-y-8 pt-2 pb-8 md:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
      {isFatki ? (
        <GradeList title={words.fatki} line={line} words={words} unit={unit} />
      ) : (
        <>
          <GradeList
            title={words.whole}
            note={hasPage ? words.stems : undefined}
            line={line}
            words={words}
            unit={unit}
          />
          {fatkiOf[line.id] ? <GradeList title={words.fatki} line={fatki} words={words} unit={unit} /> : null}
        </>
      )}
      <p className="flex flex-col items-start gap-x-8 lg:min-w-44">
        {chart ? (
          // A plain <a href="#…"> would add a history entry that Next.js ignores, and Back would show the wrong day.
          <Link
            href="#history"
            onClick={() => set({ line: line.id })}
            className="inline-flex min-h-11 items-center link"
          >
            {words.history}
          </Link>
        ) : null}
        <Link
          href={hasPage ? `/enquiry?variety=${line.id}` : '/enquiry'}
          className="inline-flex min-h-11 items-center link"
        >
          {words.askQuote}
        </Link>
      </p>
    </div>
  );
}

type Row = { line: BoardLine } | { missing: UnquotedLine };

function rowsOf(board: Board, ids: readonly string[]): Row[] {
  return ids.flatMap((id): Row[] => {
    const line = [...board.main, ...board.others].find((l) => l.id === id);
    if (line) return [{ line }];
    const missing = board.unquoted.find((l) => l.id === id);
    return missing ? [{ missing }] : [];
  });
}

interface ListProps {
  board: Board;
  series: PriceSeries;
  scale: Scale;
  words: Copy;
  unit: Unit;
  open: string | null;
  toggle: (id: string) => void;
  chart: boolean;
}

const groups = [mainVarietyIds, otherIds] as const;

function PhoneList({ board, series, scale, words, unit, open, toggle, chart }: ListProps) {
  const base = useId();
  return (
    <div className="md:hidden">
      <p aria-hidden="true" className={`${rule} figures flex justify-between py-3 type-small text-umber`}>
        <span>{price(scale.ticks[0]!, unit)}</span>
        <span>{price(scale.ticks.at(-1)!, unit)}</span>
      </p>
      {groups.map((ids, g) => {
        const rows = rowsOf(board, ids);
        if (!rows.length) return null;
        return (
          <Fragment key={g}>
            {g ? <h2 className="pt-12 pb-2 type-section">{words.otherLines}</h2> : null}
            <ul>
              {rows.map((row) => {
                if ('missing' in row) {
                  return (
                    <li key={row.missing.id} className={`${rule} py-5`}>
                      <p className="type-name">{words.names[row.missing.id]}</p>
                      <p className="mt-1 text-umber">
                        {words.notQuoted}. {words.lastQuoted(row.missing.lastQuoted)}
                      </p>
                    </li>
                  );
                }
                const { line } = row;
                const id = `${base}-${line.id}`;
                return (
                  <li key={line.id} className={rule}>
                    <button
                      type="button"
                      aria-expanded={open === line.id}
                      aria-controls={id}
                      onClick={() => toggle(line.id)}
                      className="block w-full cursor-pointer py-4 text-left focus-visible:focus-ring-inside"
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="type-name">{words.names[line.id]}</span>
                        <span className="text-right type-small text-umber">
                          {line.change ? words.change(line.change, unit) : ''}
                        </span>
                      </span>
                      <span className="mt-1.5 flex items-center justify-between gap-4">
                        <span className="figures text-[1.75rem] leading-[1.1] font-medium">
                          {words.range(price(line.low, unit), price(line.high, unit))}
                        </span>
                        <Trend series={series} id={line.id} className="h-7 w-16 shrink-0" />
                      </span>
                      <span className="mt-3 grid grid-cols-[1fr_1.25rem] items-center gap-4">
                        <RangeBar line={line} scale={scale} />
                        <ChevronIcon
                          className={`size-5 transition-transform duration-200 ${open === line.id ? 'rotate-180' : ''}`}
                        />
                      </span>
                    </button>
                    <div id={id} hidden={open !== line.id}>
                      <LineDetail line={line} board={board} words={words} unit={unit} chart={chart} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Fragment>
        );
      })}
    </div>
  );
}

function WideTable({ board, series, scale, words, unit, open, toggle, chart }: ListProps) {
  const base = useId();
  const figure = 'figures text-right text-[1.25rem] lg:text-[1.375rem] xl:text-[1.625rem]';
  return (
    <table className="w-full table-fixed border-collapse max-md:hidden">
      <caption className="sr-only">
        {words.ratesOf} {words.format.longDate(board.marketDate)}. {words.perUnit[unit]}
      </caption>
      <thead>
        <tr className={rule}>
          <th scope="col" className={`${head} w-[21%] lg:w-[19%]`}>
            {words.variety}
          </th>
          <td className={`${doubleRule} w-[27%] pr-2 pb-3 pl-4 align-bottom lg:w-[26%] xl:w-[31%] lg:pr-2 lg:pl-8`} aria-hidden="true">
            <ScaleHead scale={scale} unit={unit} sparse />
          </td>
          <th scope="col" className={`${head} text-right!`}>
            {words.minimum}
          </th>
          <th scope="col" className={`${head} text-right!`}>
            {words.maximum}
          </th>
          <th scope="col" className={`${head} w-[18%] pl-5 lg:w-[16%] lg:pl-8 xl:pl-10`}>
            {words.changeHead}
          </th>
          {/* Kept as an empty column on tablets, so the wide rows below still count seven. */}
          <th scope="col" className={`${head} w-0 lg:w-[10%]`}>
            <span className="max-lg:hidden">{words.trend}</span>
          </th>
          <td className="w-9 lg:w-12" />
        </tr>
      </thead>
      {groups.map((ids, g) => {
        const rows = rowsOf(board, ids);
        if (!rows.length) return null;
        return (
          <tbody key={g}>
            {g ? (
              <tr>
                <th scope="rowgroup" colSpan={7} className="pt-14 pb-3 text-left type-section">
                  {words.otherLines}
                </th>
              </tr>
            ) : null}
            {rows.map((row) => {
              if ('missing' in row) {
                return (
                  <tr key={row.missing.id} className={`${rule} h-[76px]`}>
                    <th scope="row" className="pr-3 text-left type-name">
                      {words.names[row.missing.id]}
                    </th>
                    <td colSpan={6} className={`${doubleRule} pl-9 text-umber lg:pl-13`}>
                      {words.notQuoted}. {words.lastQuoted(row.missing.lastQuoted)}
                    </td>
                  </tr>
                );
              }
              const { line } = row;
              const id = `${base}-${line.id}`;
              const shown = open === line.id;
              return (
                <Fragment key={line.id}>
                  {/* The button is what keyboards and screen readers use. Its click reaches the row, which mouse users can press anywhere. */}
                  <tr
                    onClick={() => toggle(line.id)}
                    className={`h-[76px] cursor-pointer transition-colors duration-200 hover:bg-husk/60 ${shown ? '' : rule}`}
                  >
                    <th scope="row" className="pr-3 text-left type-name">
                      {words.names[line.id]}
                    </th>
                    <td className={`${doubleRule} pr-2 pl-4 lg:pr-2 lg:pl-8`}>
                      <span className="mx-5 block">
                        <RangeBar line={line} scale={scale} />
                      </span>
                    </td>
                    <td className={figure}>{price(line.low, unit)}</td>
                    <td className={`${figure} font-semibold`}>{price(line.high, unit)}</td>
                    <td className="pl-5 text-base leading-snug text-balance lg:pl-8 xl:pl-10">
                      {line.change ? words.change(line.change, unit) : ''}
                    </td>
                    <td>
                      <Trend series={series} id={line.id} className="h-8 w-full max-lg:hidden" />
                    </td>
                    <td>
                      <button
                        type="button"
                        aria-expanded={shown}
                        aria-controls={id}
                        aria-label={words.openRow(words.names[line.id] ?? line.name)}
                        className="ml-auto flex size-11 cursor-pointer items-center justify-end"
                      >
                        <ChevronIcon className={`size-5 transition-transform duration-200 ${shown ? 'rotate-180' : ''}`} />
                      </button>
                    </td>
                  </tr>
                  <tr id={id} hidden={!shown} className={rule}>
                    <td colSpan={7}>
                      <LineDetail line={line} board={board} words={words} unit={unit} chart={chart} />
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        );
      })}
    </table>
  );
}

export function PriceBoard(props: BoardProps) {
  const { board, series, dates, update } = props;
  const [{ lang, unit }] = useSettings();
  const [open, setOpen] = useState<string | null>(null);
  const router = useRouter();
  const [pending, startOpening] = useTransition();
  const [target, setTarget] = useState<string | null>(null);
  const opening = props.opening ?? (pending ? target : null);
  const words = copy[lang];
  const date = words.format.longDate(board.marketDate);
  const lines = [...board.main, ...board.others];
  const field = update ? 'bg-tone-341' : 'bg-chilli';
  const list: ListProps = {
    board,
    series,
    scale: scaleFor(lines),
    words,
    unit,
    open,
    toggle: (id) => setOpen((now) => (now === id ? null : id)),
    chart: !update,
  };
  const share = `https://wa.me/?text=${encodeURIComponent(shareText(board, site.url, words, unit))}`;
  const ask = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(words.getRatesText)}`;
  const second = 'btn border border-soil';

  return (
    <div lang={lang}>
      {board.isSample ? (
        <p role="alert" className="bg-soil px-[var(--gutter)] py-4 text-center font-medium text-husk">
          {words.sample}
        </p>
      ) : null}
      <section className={`${field} text-husk print:hidden`}>
        <div className="wrap pt-7 pb-4 md:pt-20 md:pb-10">
          <div className="grid gap-x-6 gap-y-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              {update && lang === 'en' ? (
                <h1 className="type-page">
                  <span className="block max-w-[18ch]">{update.headline}</span>
                  <time dateTime={board.marketDate} className="mt-2 block type-section">
                    {date}
                  </time>
                </h1>
              ) : (
                <h1 className="type-page">
                  {words.ratesOf} <span className="whitespace-nowrap">{date}</span>
                </h1>
              )}
            </div>
            <div className="md:col-span-5">
              <Status props={props} words={words} />
            </div>
          </div>
          <div className="mt-6 md:mt-16">
            <DayFacts board={board} words={words} />
          </div>
        </div>
      </section>

      <div className="wrap flex flex-wrap items-center gap-3 py-3 md:py-4 lg:gap-6 print:hidden">
        <DatePicker
          key={board.marketDate}
          date={board.marketDate}
          previous={board.previousDate}
          next={board.nextDate}
          dates={dates}
          words={words}
          opening={opening}
          onOpen={(day) => {
            setTarget(day);
            startOpening(() => router.push(`/prices/${day}`));
          }}
        />
        <div className="flex gap-3 max-md:w-full md:ml-auto lg:gap-6">
          <UnitAndLanguage />
        </div>
      </div>

      <section className={`${field} text-husk print:hidden`}>
        <div className="md:wrap md:py-14">
          <div
            aria-busy={opening !== null}
            className="bg-paper px-4 pt-3 pb-10 text-soil transition-colors duration-200 aria-busy:text-soil/35 aria-busy:delay-150 md:px-6 md:pt-8 lg:px-10"
          >
            <p className="pb-2 max-md:text-base md:pb-6">
              {words.perUnit[unit]}. <span className="max-md:hidden">{words.minNote}</span>
            </p>
            <PhoneList {...list} />
            <WideTable {...list} />
            <p className="mt-8 text-base md:hidden">{words.minNote}</p>
            <TermsNote words={words} className="mt-4 md:mt-8" />
            <div className="mt-8 flex flex-wrap items-center gap-3 max-md:grid max-md:items-stretch">
              <a href={update ? share : ask} className="btn bg-chilli text-husk">
                <span className="flex items-center justify-center gap-3">
                  <WhatsAppIcon className="-my-2 size-6" /> {update ? words.share : words.getRates}
                </span>
              </a>
              {update ? null : (
                <a href={share} className={second}>
                  {words.share}
                </a>
              )}
              <a href={`/prices/${board.marketDate}/card.png`} download={`guntur-chilli-rates-${board.marketDate}.png`} className={second}>
                {words.picture}
              </a>
              <a href={`/prices/${board.marketDate}/rates.csv`} download className={second}>
                {words.csv}
              </a>
              <button type="button" onClick={() => window.print()} className={`${second} cursor-pointer`}>
                {words.print}
              </button>
            </div>
          </div>
        </div>
      </section>
      <PrintSheet board={board} words={words} unit={unit} />
    </div>
  );
}
