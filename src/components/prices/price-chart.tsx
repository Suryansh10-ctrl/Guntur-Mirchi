'use client';

import { type KeyboardEvent, type PointerEvent, useState } from 'react';
import { ChevronIcon } from '@/components/icons';
import { Choice } from '@/components/prices/controls';
import { lineInk, lineTone } from '@/components/prices/range-bar';
import { useSettings } from '@/components/prices/settings';
import { mainVarietyIds, niceTicks, otherIds, type PriceSeries } from '@/lib/prices/board';
import { bandPath, dateTicks, middlePath, nearest, periods, type Point, pointsFor, runsOf } from '@/lib/prices/chart';
import { type Copy, copy, price, type Unit } from '@/lib/prices/copy';

const middle = (p: Point) => (p.low + p.high) / 2;

/** Highest and lowest price in the period, with the most recent day each was reached. */
function summary(points: Point[], words: Copy, unit: Unit): string {
  const recent = [...points].reverse();
  const top = recent.reduce((a, b) => (b.high > a.high ? b : a));
  const bottom = recent.reduce((a, b) => (b.low < a.low ? b : a));
  const { marketDate } = words.format;
  return words.peak(price(top.high, unit), marketDate(top.date), price(bottom.low, unit), marketDate(bottom.date));
}

function Plot({ id, points, days, last, name, words, unit, at, setAt }: {
  id: string;
  points: Point[];
  days: number;
  last: string;
  name: string;
  words: Copy;
  unit: Unit;
  at: number;
  setAt: (at: number | null) => void;
}) {
  // A little air above and below, so a flat week does not fill the whole plot.
  const [low, high] = [Math.min(...points.map((p) => p.low)), Math.max(...points.map((p) => p.high))];
  const air = Math.max((high - low) * 0.05, 100);
  const ticks = niceTicks(low - air, high + air);
  const [bottom, top] = [ticks[0]!, ticks.at(-1)!];
  const y = (value: number) => 100 - ((value - bottom) / (top - bottom)) * 100;
  const runs = runsOf(points);
  const chosen = points[at]!;
  const x = (day: number) => `${(day / days) * 100}%`;

  const follow = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setAt(nearest(points, ((event.clientX - box.left) / box.width) * days));
  };
  const onKey = (event: KeyboardEvent) => {
    const end = points.length - 1;
    const to = {
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      PageDown: at - 10,
      PageUp: at + 10,
      Home: 0,
      End: end,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setAt(Math.min(end, Math.max(0, to)));
  };

  return (
    <div className="relative pb-9 pl-[3.75rem] md:pl-[4.5rem]">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${name}. ${words.history}`}
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={at}
        aria-valuetext={`${words.format.longDate(chosen.date)}: ${words.range(price(chosen.low, unit), price(chosen.high, unit))}`}
        onKeyDown={onKey}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setAt(null)}
        className="relative h-[clamp(15rem,32vw,28rem)] cursor-crosshair touch-pan-y"
      >
        {ticks.map((tick) => (
          <span key={tick} className="absolute inset-x-0 h-px bg-husk/30" style={{ top: `${y(tick)}%` }}>
            <span className="figures absolute top-0 right-full -translate-y-1/2 pr-3 type-small whitespace-nowrap">
              {price(tick, unit)}
            </span>
          </span>
        ))}
        <svg
          viewBox={`0 0 ${days} 100`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible text-husk"
        >
          <path d={bandPath(runs, y)} fill="currentColor" />
          <path
            d={middlePath(runs, y)}
            className={lineInk[id]}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span aria-hidden="true" className="absolute inset-y-0 w-px bg-husk" style={{ left: x(chosen.day + 0.5) }} />
        <span
          aria-hidden="true"
          className="absolute min-w-2 -translate-x-1/2 border-x-2 border-soil bg-soil"
          style={{
            left: x(chosen.day + 0.5),
            width: x(1),
            top: `${y(chosen.high)}%`,
            height: `${y(chosen.low) - y(chosen.high)}%`,
          }}
        />
        {dateTicks(last, days, words).map((tick) => (
          <span
            key={tick.day}
            aria-hidden="true"
            className={`figures absolute top-full pt-3 type-small whitespace-nowrap ${tick.minor ? 'max-md:hidden' : ''} ${
              days <= 31 ? '-translate-x-1/2' : ''
            }`}
            style={{ left: x(tick.day + (days <= 31 ? 0.5 : 0)) }}
          >
            {tick.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * One line at a time: its lowest and highest price for every market day, and the middle between them.
 * On a variety page `only` fixes the line, and the chart is in English like the rest of the page.
 */
export function PriceChart({ series, only }: { series: PriceSeries; only?: string }) {
  const [settings, set] = useSettings();
  const { unit } = settings;
  const lang = only ? 'en' : settings.lang;
  const [periodId, setPeriod] = useState<(typeof periods)[number]['id']>(only ? 'year' : 'quarter');
  const [picked, setPicked] = useState<{ key: string; at: number } | null>(null);
  const words = copy[lang];
  const last = series.dates.at(-1);
  const ids = [...mainVarietyIds, ...otherIds].filter((id) => series.lines[id]);
  const line = only ?? settings.line;
  const id = ids.includes(line) ? line : ids[0];
  if (!last || !id) return null;

  const { days } = periods.find((p) => p.id === periodId)!;
  const points = pointsFor(series, id, days);
  const key = `${id}-${periodId}`;
  const at = picked?.key === key ? picked.at : points.length - 1;
  const chosen = points[at];
  const name = words.names[id] ?? id;

  return (
    <section
      id="history"
      lang={lang}
      className={`${lineTone[id]} scroll-mt-0 text-husk transition-colors duration-300 print:hidden`}
    >
      <div className="wrap py-14 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
          <h2 className="type-page">
            {only ? words.history : name}
            <span className="block type-section">{words.periodTitle[periodId]}</span>
          </h2>
          <Choice
            label={words.history}
            tone="field"
            value={periodId}
            onChange={(next) => setPeriod(next as typeof periodId)}
            options={periods.map((p) => ({ id: p.id, text: words.period[p.id] }))}
          />
        </div>

        {only ? null : (
          <>
            <label className="relative mt-8 block lg:hidden">
              <span className="type-small">{words.variety}</span>
              <select value={id} onChange={(e) => set({ line: e.target.value })} className="field min-h-12 pr-8 text-xl">
                {ids.map((option) => (
                  <option key={option} value={option} className="text-soil">
                    {words.names[option]}
                  </option>
                ))}
              </select>
              <ChevronIcon className="pointer-events-none absolute right-1 bottom-3" />
            </label>
            <ul className="mt-12 flex flex-wrap gap-x-8 border-y border-husk/40 max-lg:hidden" aria-label={words.variety}>
              {ids.map((option) => (
                <li key={option}>
                  <button
                    type="button"
                    aria-pressed={option === id}
                    onClick={() => set({ line: option })}
                    className="-mb-px flex min-h-14 cursor-pointer items-center border-b-4 border-transparent hover:border-husk/50 aria-pressed:border-husk"
                  >
                    {words.names[option]}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="mt-8 grid gap-x-10 gap-y-8 md:mt-14 lg:grid-cols-[17rem_1fr]">
          {chosen ? (
            <>
              <div className="flex flex-col justify-between gap-8">
                <div>
                  <p className="figures">{words.format.longDate(chosen.date)}</p>
                  <p className="figures mt-2 text-[clamp(2.25rem,3.9vw,3.5rem)] leading-none font-medium">
                    <span className="lg:block">
                      {price(chosen.low, unit)} <span className="text-[0.6em] font-normal">{words.afterLow}</span>
                    </span>{' '}
                    <span className="lg:mt-1 lg:block">
                      <span className="text-[0.6em] font-normal">{words.beforeHigh}</span> {price(chosen.high, unit)}
                    </span>
                  </p>
                  <p className="mt-3">
                    {words.middle} {price(middle(chosen), unit)}. {words.unitName[unit]}
                  </p>
                </div>
                <p className="max-w-[38ch] max-lg:hidden">{summary(points, words, unit)}</p>
              </div>
              <Plot
                id={id}
                points={points}
                days={days}
                last={last}
                name={name}
                words={words}
                unit={unit}
                at={at}
                setAt={(next) => setPicked(next === null ? null : { key, at: next })}
              />
              <p className="max-w-[60ch] lg:hidden">{summary(points, words, unit)}</p>
            </>
          ) : (
            <p className="py-16 type-lead lg:col-span-2">{words.noPeriod}</p>
          )}
        </div>
        <p className="mt-6 max-w-[62ch] type-small lg:ml-[19.5rem]">{words.gaps}</p>

        {points.length ? (
          <details className="group mt-6 border-t border-husk/40 lg:ml-[19.5rem]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4">
              {words.asTable}
              <ChevronIcon className="size-5 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="max-h-[28rem] overflow-y-auto" tabIndex={0} role="region" aria-label={words.asTable}>
              <table className="figures w-full border-collapse text-right">
                <caption className="sr-only">
                  {name}. {words.periodTitle[periodId]}. {words.perUnit[unit]}
                </caption>
                <thead className={`${lineTone[id]} sticky top-0`}>
                  <tr>
                    <th scope="col" className="py-2 text-left font-normal">
                      {words.date}
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      {words.minimum}
                    </th>
                    <th scope="col" className="py-2 font-normal max-md:hidden">
                      {words.middle}
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      {words.maximum}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...points].reverse().map((p) => (
                    <tr key={p.date} className="border-t border-husk/30">
                      <th scope="row" className="py-2 text-left font-normal">
                        {words.format.marketDate(p.date)}
                      </th>
                      <td className="py-2">{price(p.low, unit)}</td>
                      <td className="py-2 max-md:hidden">{price(middle(p), unit)}</td>
                      <td className="py-2">{price(p.high, unit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ) : null}
      </div>
    </section>
  );
}
