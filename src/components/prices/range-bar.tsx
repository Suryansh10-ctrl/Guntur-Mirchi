import type { BoardLine, PriceSeries, Scale } from '@/lib/prices/board';
import { middlePath, pointsFor, runsOf } from '@/lib/prices/chart';
import { varietyTone } from '@/lib/varieties';

export const lineTone: Record<string, string> = {
  ...varietyTone,
  armoor: 'bg-soil',
  'no-5': 'bg-soil',
  'seed-variety': 'bg-soil',
  'teja-fatki': 'bg-tone-teja',
  '334-fatki': 'bg-tone-334',
};

/** The same tones as ink, for the middle line on the chart. */
export const lineInk: Record<string, string> = {
  'teja-s17': 'text-tone-teja',
  '334-sannam': 'text-tone-334',
  '341': 'text-tone-341',
  byadgi: 'text-tone-byadgi',
  'devanur-deluxe': 'text-tone-devanur',
  armoor: 'text-soil',
  'no-5': 'text-soil',
  'seed-variety': 'text-soil',
  'teja-fatki': 'text-tone-teja',
  '334-fatki': 'text-tone-334',
};

/** One variety on the shared scale. The cuts mark the grades between the lowest and the highest. */
export function RangeBar({ line, scale }: { line: BoardLine; scale: Scale }) {
  const [from, to] = [scale.at(line.low), scale.at(line.high)];
  return (
    <span className="relative block h-5" aria-hidden="true">
      <span className="absolute inset-x-0 top-1/2 h-px bg-soil/25" />
      <span
        className={`absolute inset-y-0 ${lineTone[line.id] ?? 'bg-umber'}`}
        style={{ left: `${from}%`, width: `${to - from}%` }}
      />
      {line.grades.slice(1, -1).map(({ grade, price }) => (
        <span
          key={grade}
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-paper"
          style={{ left: `${scale.at(price)}%` }}
        />
      ))}
    </span>
  );
}

/** Middle price over three months, on the line's own scale. Broken where the market did not trade. */
export function Trend({ series, id, className }: { series: PriceSeries; id: string; className: string }) {
  const days = 91;
  const points = pointsFor(series, id, days);
  // A line that has only just started has no trend to show.
  if (points.length < 5) return null;
  const middles = points.map((p) => (p.low + p.high) / 2);
  const [low, high] = [Math.min(...middles), Math.max(...middles)];
  const y = (price: number) => (high === low ? 50 : 92 - ((price - low) / (high - low)) * 84);
  return (
    <svg viewBox={`0 0 ${days} 100`} preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path
        d={middlePath(runsOf(points), y)}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
