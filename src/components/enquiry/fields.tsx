import type { ReactNode } from 'react';
import { CheckIcon, ChevronIcon } from '@/components/icons';

const label = 'block text-base text-umber';

/** One of a few short answers. The input inside is `sr-only`. */
export const chip =
  'flex min-h-12 cursor-pointer items-center rounded-[2px] border border-soil/50 px-4 transition-colors duration-200 hover:border-soil has-checked:border-chilli has-checked:bg-chilli has-checked:text-husk has-focus-visible:focus-ring';

/** One of the varieties, on its own tone. */
export const varietyPlot =
  'flex min-h-20 cursor-pointer items-end justify-between gap-2 p-3 has-checked:outline-3 has-checked:outline-offset-[-7px] has-checked:outline-current has-focus-visible:shadow-[0_0_0_2px_var(--color-husk),0_0_0_5px_var(--color-soil)]';

/** Yes or no. */
export function Tick({ name, value, checked, onChange, children }: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-4">
      <span className="relative size-7 shrink-0 border border-soil has-checked:bg-chilli has-focus-visible:focus-ring">
        <input
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer absolute inset-0 size-full cursor-pointer opacity-0"
        />
        <CheckIcon className="pointer-events-none invisible absolute inset-0 m-auto size-5 text-husk peer-checked:visible" />
      </span>
      {children}
    </label>
  );
}

export function Problem({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex gap-2.5 text-base text-chilli">
      <span aria-hidden="true" className="mt-[0.3em] h-[1em] w-[3px] shrink-0 bg-chilli" />
      {children}
    </p>
  );
}

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

interface Wiring {
  id: string;
  name: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

/** Label, hint, field and error, tied together for screen readers. */
export function Field({ name, label: text, hint, error, className, children }: FieldProps & { children: (wiring: Wiring) => ReactNode }) {
  const id = `enquiry-${name}`;
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div className={className}>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children({
        id,
        name,
        ...(error ? { 'aria-invalid': true as const } : {}),
        ...(described ? { 'aria-describedby': described } : {}),
      })}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-base text-umber">
          {hint}
        </p>
      )}
      <Problem id={`${id}-error`}>{error}</Problem>
    </div>
  );
}

/** A native select with our own arrow. */
export const Select = ({ children }: { children: ReactNode }) => (
  <span className="relative block">
    {children}
    <ChevronIcon className="pointer-events-none absolute right-1 bottom-3" />
  </span>
);

/** One paper plot of the form, with its question on the left. */
export function Group({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  const id = `group-${title.toLowerCase().replaceAll(' ', '-')}`;
  return (
    <div role="group" aria-labelledby={id} className="grid gap-x-8 gap-y-7 bg-paper px-4 py-9 md:grid-cols-[13rem_1fr] md:py-12 md:pr-8 md:pl-[var(--gutter)] lg:grid-cols-1 xl:grid-cols-[13rem_1fr]">
      <div>
        <h2 id={id} className="type-section">
          {title}
        </h2>
        {text && <p className="mt-2 max-w-[34ch] text-base text-umber">{text}</p>}
      </div>
      <div className="grid min-w-0 content-start gap-8">{children}</div>
    </div>
  );
}
