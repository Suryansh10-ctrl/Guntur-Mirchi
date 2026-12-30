'use client';

import { LabelTelugu } from '@/components/brand/logo';
import { useSettings } from '@/components/prices/settings';
import { copy, type Unit } from '@/lib/prices/copy';

/** Two or more choices, one of them on. */
export function Choice({
  label,
  options,
  value,
  onChange,
  tone = 'paper',
}: {
  label: string;
  options: { id: string; text: React.ReactNode; name?: string }[];
  value: string;
  onChange: (id: string) => void;
  /** `field` sits on a red or dark plot, `paper` on ivory. */
  tone?: 'paper' | 'field';
}) {
  const on = tone === 'paper' ? 'aria-pressed:bg-soil aria-pressed:text-husk' : 'aria-pressed:bg-husk aria-pressed:text-soil';
  return (
    <div role="group" aria-label={label} className="flex border border-current max-md:w-full">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          aria-label={option.name}
          onClick={() => onChange(option.id)}
          className={`flex min-h-11 cursor-pointer items-center justify-center border-l border-current px-4 text-base whitespace-nowrap max-md:text-[0.9375rem] transition-colors duration-200 first:border-l-0 focus-visible:z-1 max-md:flex-auto max-md:px-1.5 ${on}`}
        >
          {typeof option.text === 'string' ? <span className="cap">{option.text}</span> : option.text}
        </button>
      ))}
    </div>
  );
}

export function UnitAndLanguage() {
  const [{ lang, unit }, set] = useSettings();
  const words = copy[lang];
  return (
    <>
      <Choice
        label="Unit"
        value={unit}
        onChange={(id) => set({ unit: id as Unit })}
        options={[
          { id: 'quintal', text: words.unitName.quintal },
          { id: 'kg', text: words.unitName.kg },
        ]}
      />
      <Choice
        label="Language"
        value={lang}
        onChange={(id) => set({ lang: id === 'te' ? 'te' : 'en' })}
        options={[
          { id: 'en', text: 'English' },
          { id: 'te', name: 'తెలుగు', text: <LabelTelugu className="h-3.5 w-auto" /> },
        ]}
      />
    </>
  );
}
