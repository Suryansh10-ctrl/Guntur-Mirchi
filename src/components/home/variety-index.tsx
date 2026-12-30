'use client';

import { type KeyboardEvent, useRef, useState } from 'react';
import { ArrowLink } from '@/components/arrow-link';
import { ArrowIcon, ChevronIcon } from '@/components/icons';
import { Photo } from '@/components/photo';
import { type Variety, varieties } from '@/lib/varieties';

function Facts({ variety }: { variety: Variety }) {
  const facts = [
    ['Heat', variety.heat],
    ['Colour value', variety.colour],
    ['Sold as', variety.forms],
    ['Best used for', variety.bestFor],
  ] as const;
  return (
    <dl className="grid gap-x-6 sm:grid-cols-2">
      {facts.map(([name, value]) => (
        <div key={name} className="border-t border-soil/30 py-4">
          <dt className="type-small text-umber">{name}</dt>
          <dd className="mt-0.5 leading-[1.4]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MoreLink({ variety }: { variety: Variety }) {
  return (
    <ArrowLink href={`/varieties/${variety.id}`}>More about {variety.name}</ArrowLink>
  );
}

/** Five names and one picture. Arrow keys move between names; on a phone it is an accordion. */
export function VarietyIndex() {
  const [open, setOpen] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (event: KeyboardEvent) => {
    const last = varieties.length - 1;
    const next = {
      ArrowDown: open === last ? 0 : open + 1,
      ArrowRight: open === last ? 0 : open + 1,
      ArrowUp: open === 0 ? last : open - 1,
      ArrowLeft: open === 0 ? last : open - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setOpen(next);
    tabs.current[next]?.focus();
  };

  return (
    <section className="py-22 md:grid md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-6 md:py-40">
      <h2 className="type-page max-md:px-4 max-md:pb-10 md:col-span-5 md:pr-4 md:pl-[var(--gutter)]">
        Five chillies, and how they differ
      </h2>
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Varieties"
        onKeyDown={onKey}
        className="col-span-5 self-end pt-12 pl-[var(--gutter)] max-md:hidden"
      >
        {varieties.map((variety, i) => (
          <button
            key={variety.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${variety.id}`}
            aria-selected={open === i}
            aria-controls={`panel-${variety.id}`}
            tabIndex={open === i ? 0 : -1}
            onClick={() => setOpen(i)}
            className="group flex w-full cursor-pointer items-center justify-between gap-4 border-t border-soil/30 py-4 text-left font-serif text-[clamp(2rem,3.9vw,3.5rem)] leading-[1.05] font-light tracking-[-0.02em] text-umber transition-colors duration-200 last:border-b hover:text-soil aria-selected:text-chilli lg:py-5"
          >
            {variety.name}
            <ArrowIcon className="size-8 opacity-0 transition-opacity duration-200 group-aria-selected:opacity-100" />
          </button>
        ))}
      </div>
      <div className="col-span-7 col-start-6 row-span-2 row-start-1 max-md:hidden">
        {varieties.map((variety, i) => (
          <div
            key={variety.id}
            role="tabpanel"
            id={`panel-${variety.id}`}
            aria-labelledby={`tab-${variety.id}`}
            hidden={open !== i}
          >
            <Photo of={variety.id} sizes="58vw" className={`${variety.tone} h-[clamp(20rem,38vw,38rem)]`} />
            <div className="mt-6 max-w-[860px] pr-[var(--gutter)]">
              <Facts variety={variety} />
              <p className="mt-2">
                <MoreLink variety={variety} />
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="md:hidden">
        {varieties.map((variety, i) => (
          <details key={variety.id} name="varieties" open={i === 0} className="group">
            <summary
              className={`${variety.tone} mt-3 flex min-h-[72px] cursor-pointer list-none items-center justify-between px-4 font-serif text-[2rem] leading-none font-light tracking-[-0.02em] text-husk focus-visible:focus-ring-inside`}
            >
              {variety.name}
              <ChevronIcon className="size-7 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <Photo of={variety.id} sizes="100vw" className={`${variety.tone} h-72`} />
            <div className="px-4 pt-5 pb-6">
              <Facts variety={variety} />
              <MoreLink variety={variety} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
