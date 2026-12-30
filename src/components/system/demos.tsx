'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import { Frame } from '@/components/directions/frame';
import { chip, Tick, varietyPlot } from '@/components/enquiry/fields';
import { CheckIcon } from '@/components/icons';
import { Choice } from '@/components/prices/controls';
import { DatePicker } from '@/components/prices/date-picker';
import { copy } from '@/lib/prices/copy';
import { varieties } from '@/lib/varieties';

/** Working copies of the controls. They change only themselves, nothing is stored or sent. */
export function ChoiceDemo({ tone }: { tone: 'paper' | 'field' }) {
  const [value, set] = useState('quarter');
  return (
    <Choice
      label={`Period, on ${tone === 'paper' ? 'paper' : 'a red plot'}`}
      tone={tone}
      value={value}
      onChange={set}
      options={(['month', 'quarter', 'year'] as const).map((id) => ({ id, text: copy.en.period[id] }))}
    />
  );
}

export function ChipDemo() {
  const name = useId();
  const [value, set] = useState('Importer');
  return (
    <fieldset>
      <legend className="text-base text-umber">I am a</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {['Importer', 'Food company', 'Trader'].map((text) => (
          <label key={text} className={chip}>
            <input type="radio" name={name} checked={value === text} onChange={() => set(text)} className="sr-only" />
            <span className="cap">{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function VarietyDemo() {
  const name = useId();
  const [value, set] = useState('byadgi');
  return (
    <fieldset>
      <legend className="text-base text-umber">Variety</legend>
      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {[...varieties.map((v) => ({ id: v.id, name: v.name, look: `${v.tone} text-husk` })), { id: '', name: 'Not sure yet', look: 'border border-soil/50' }].map(
          (choice) => (
            <label key={choice.id} className={`${choice.look} ${varietyPlot}`}>
              <input type="radio" name={name} checked={value === choice.id} onChange={() => set(choice.id)} className="peer sr-only" />
              <span className="px-1 pb-1 leading-tight">{choice.name}</span>
              <CheckIcon className="invisible size-6 shrink-0 peer-checked:visible" />
            </label>
          ),
        )}
      </div>
    </fieldset>
  );
}

export function TickDemo() {
  const [on, set] = useState(true);
  return (
    <Tick name="tick-example" value="yes" checked={on} onChange={set}>
      I want a sample before I decide
    </Tick>
  );
}

export function DateDemo({ dates, loading = false }: { dates: string[]; loading?: boolean }) {
  const [date, set] = useState(dates.at(-1)!);
  const at = dates.indexOf(date);
  return (
    <DatePicker
      date={date}
      previous={dates[at - 1] ?? null}
      next={dates[at + 1] ?? null}
      dates={dates}
      words={copy.en}
      opening={loading ? (dates.at(-2) ?? null) : null}
      onOpen={set}
    />
  );
}

/** The real board in one state at a time. Showing all of them at once would load the site eight times. */
export function BoardStates({ states }: { states: Record<string, string> }) {
  const name = useId();
  const [state, set] = useState(Object.keys(states)[0]!);
  const src = `/brand/price-states/${state}`;
  return (
    <>
      <fieldset>
        <legend className="sr-only">State of the price board</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(states).map(([id, words]) => (
            <label key={id} className={chip}>
              <input type="radio" name={name} checked={state === id} onChange={() => set(id)} className="sr-only" />
              {words}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 grid gap-3 md:grid-cols-[1.6fr_0.4621fr] md:gap-6">
        <div className="max-md:hidden">
          <Frame src={src} title={`${states[state]}, on a desktop`} width={1440} height={900} />
        </div>
        <Frame src={src} title={`${states[state]}, on a phone`} width={390} height={844} />
      </div>
      <Link href={src} className="mt-3 inline-flex min-h-11 items-center link">
        Open this board
      </Link>
    </>
  );
}
