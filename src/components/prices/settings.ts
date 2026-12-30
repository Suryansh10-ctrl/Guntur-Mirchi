'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { indiaDate } from '@/lib/prices/clock';
import type { Lang, Unit } from '@/lib/prices/copy';

/** Language, unit and the variety on the chart, shared by every part of the price page. */
interface Settings {
  lang: Lang;
  unit: Unit;
  line: string;
}

const key = 'guntur-mirchi-prices';
const initial: Settings = { lang: 'en', unit: 'quintal', line: 'teja-s17' };
let current: Settings | undefined;
const listeners = new Set<() => void>();

function read(): Settings {
  if (current) return current;
  current = initial;
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}') as Partial<Settings>;
    current = {
      ...initial,
      lang: saved.lang === 'te' ? 'te' : 'en',
      unit: saved.unit === 'kg' ? 'kg' : 'quintal',
    };
  } catch {
    // Storage can be blocked. The choice then lasts for this visit only.
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useSettings() {
  const settings = useSyncExternalStore(subscribe, read, () => initial);
  const set = useCallback((change: Partial<Settings>) => {
    current = { ...read(), ...change };
    try {
      localStorage.setItem(key, JSON.stringify({ lang: current.lang, unit: current.unit }));
    } catch {
      // See above.
    }
    listeners.forEach((listener) => listener());
  }, []);
  return [settings, set] as const;
}

function onReturn(listener: () => void) {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
}

/** Today in India. Starts with the server's date, so a page saved yesterday corrects itself in the browser. */
export function useToday(rendered: string, fixed?: string): string {
  const today = useSyncExternalStore(
    onReturn,
    () => indiaDate(new Date()),
    () => rendered,
  );
  return fixed ?? today;
}
