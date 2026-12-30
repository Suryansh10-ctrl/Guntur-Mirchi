import { colourScale, heatScale, varieties } from '@/lib/varieties';

const kinds = {
  heat: { ...heatScale, of: (i: number) => varieties[i]!.shu, unit: 'SHU' },
  colour: { ...colourScale, of: (i: number) => varieties[i]!.colourRange, unit: '' },
};

/**
 * All five varieties on one scale. With `only`, that variety keeps its tone
 * and the other four step back.
 */
export function VarietyScale({ kind, only, caption }: { kind: keyof typeof kinds; only?: string; caption: string }) {
  const { top, ticks, of } = kinds[kind];
  const at = (value: number) => `${(value / top) * 100}%`;
  return (
    <figure>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul>
        {varieties.map((variety, i) => {
          const [low, high] = of(i);
          const quiet = only && only !== variety.id;
          return (
            <li
              key={variety.id}
              className={`grid grid-cols-[1fr_auto] items-center gap-x-6 py-2 sm:grid-cols-[9.5rem_1fr] ${quiet ? 'text-umber' : ''}`}
            >
              <span className={quiet ? '' : 'font-medium'}>{variety.name}</span>
              <span className="figures sm:hidden">
                {low.toLocaleString('en-IN')} to {high.toLocaleString('en-IN')}
              </span>
              <span className="relative col-span-2 block h-6 max-sm:mt-1 sm:col-span-1">
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-soil/25" />
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 ${quiet ? 'bg-jute/70' : variety.tone}`}
                  style={{ left: at(low), width: at(high - low) }}
                />
                <span
                  className={`figures absolute top-1/2 -translate-y-1/2 whitespace-nowrap max-sm:hidden ${
                    high / top > 0.7 ? 'pr-2.5' : 'pl-2.5'
                  }`}
                  style={high / top > 0.7 ? { right: `${100 - (low / top) * 100}%` } : { left: at(high) }}
                >
                  <span className="bg-[var(--ground)] px-1">
                    {low.toLocaleString('en-IN')} to {high.toLocaleString('en-IN')}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div aria-hidden="true" className="figures relative h-6 type-small text-umber sm:ml-[11rem]">
        {ticks.map((tick, i) => (
          <span
            key={tick}
            className={`absolute top-1 ${i === 0 ? '' : i === ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: at(tick) }}
          >
            {tick.toLocaleString('en-IN')}
          </span>
        ))}
      </div>
    </figure>
  );
}

/** Where each name sits beside its field, so no two names meet on a phone. */
const labelAt: Record<string, string> = {
  'teja-s17': 'bottom-full left-0 mb-1',
  '334-sannam': 'left-full top-1/2 ml-2 -translate-y-1/2',
  '341': 'left-full top-1/2 ml-2 -translate-y-1/2',
  byadgi: 'right-full top-1/2 mr-1 -translate-y-1/2 md:mr-2',
  'devanur-deluxe': 'left-full top-0 ml-2',
};
/** Widest first, so the smaller fields stay on top. */
const order = ['devanur-deluxe', 'byadgi', '341', 'teja-s17', '334-sannam'];

/** Heat along the bottom, colour up the side. Each variety is a field covering its usual range. */
export function HeatColourMap() {
  const x = (value: number) => (value / heatScale.top) * 100;
  const y = (value: number) => (value / colourScale.top) * 100;
  return (
    <figure className="flex h-full flex-col">
      <figcaption className="sr-only">
        Heat against colour value for the five varieties. The same figures are in the comparison table on this page.
      </figcaption>
      <p aria-hidden="true" className="mb-4 type-small text-umber">
        Colour value, ASTA
      </p>
      <div aria-hidden="true" className="relative ml-9 min-h-[22rem] flex-1 border-b border-l border-soil/50">
        {colourScale.ticks.slice(1).map((tick) => (
          <span key={tick} className="absolute inset-x-0 h-px bg-soil/15" style={{ bottom: `${y(tick)}%` }}>
            <span className="figures absolute right-full mr-2 -translate-y-1/2 type-small text-umber">{tick}</span>
          </span>
        ))}
        {order.map((id) => {
          const variety = varieties.find((v) => v.id === id)!;
          const [[x0, x1], [y0, y1]] = [variety.shu, variety.colourRange];
          return (
            <span
              key={id}
              className={`absolute outline-2 outline-paper ${variety.tone}`}
              style={{ left: `${x(x0)}%`, width: `${x(x1 - x0)}%`, bottom: `${y(y0)}%`, height: `${y(y1 - y0)}%` }}
            >
              <span className={`absolute text-sm leading-tight font-medium whitespace-nowrap md:text-lg ${labelAt[id]}`}>
                {variety.name}
              </span>
            </span>
          );
        })}
      </div>
      <div aria-hidden="true" className="figures relative ml-9 h-7 type-small text-umber">
        {heatScale.ticks.map((tick, i) => (
          <span
            key={tick}
            className={`absolute top-2 ${i === 0 ? '' : i === heatScale.ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${x(tick)}%` }}
          >
            {tick.toLocaleString('en-IN')}
          </span>
        ))}
      </div>
      <p aria-hidden="true" className="mt-1 text-right type-small text-umber">
        Heat, SHU
      </p>
    </figure>
  );
}
