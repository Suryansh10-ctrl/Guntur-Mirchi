'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { type Enquiry, enquiryFields, enquirySchema } from '@/lib/enquiry';

/**
 * Answers are kept in this browser tab, so a reload loses nothing. They are never sent
 * from here, and they go when the tab is closed.
 */
const key = 'guntur-mirchi-enquiry';
let memory = '';
const listeners = new Set<() => void>();

function read(): string {
  try {
    return sessionStorage.getItem(key) ?? memory;
  } catch {
    return memory; // Storage can be blocked. The answers then last until the page is left.
  }
}

function write(value: string) {
  memory = value;
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * Saved answers on top of the ones that came with the link. When someone arrives by a
 * new link, such as another variety, what the link says wins over what was saved.
 */
export function mergeDraft(saved: string, initial: Enquiry): Enquiry {
  const link = JSON.stringify(initial);
  try {
    const draft = JSON.parse(saved) as { link?: string; values?: Partial<Record<string, unknown>> };
    const values = Object.fromEntries(
      enquiryFields.flatMap((field) => {
        const value = draft.values?.[field];
        return typeof value === 'string' ? [[field, value]] : [];
      }),
    ) as Partial<Enquiry>;
    if (draft.link === link) return { ...initial, ...values };
    const fromLink = Object.entries(initial).filter(([field, value]) => value && field !== 'unit');
    const unit = initial.quantity ? { unit: initial.unit } : {};
    return { ...initial, ...values, ...Object.fromEntries(fromLink), ...unit };
  } catch {
    return initial;
  }
}

const pack = (initial: Enquiry, values: Enquiry) => JSON.stringify({ link: JSON.stringify(initial), values });

export function useDraft(initial: Enquiry) {
  const saved = useSyncExternalStore(subscribe, read, () => '');
  const values = useMemo(() => mergeDraft(saved, initial), [saved, initial]);
  const set = useCallback(
    (field: keyof Enquiry, value: string) => write(pack(initial, { ...mergeDraft(read(), initial), [field]: value })),
    [initial],
  );
  /** Empties every field, also the ones the link had filled in. */
  const blank = useCallback(() => write(pack(initial, enquirySchema.parse({}))), [initial]);
  /** Removes the saved answers once they have been sent. */
  const forget = useCallback(() => write(''), []);
  return { values, set, blank, forget };
}
