import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { colours, contrast, textPairs, toneOf } from '@/lib/colours';
import { varieties } from '@/lib/varieties';

const css = readFileSync('src/app/globals.css', 'utf8');
const inCss = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, name, hex]) => [name, hex]));

it('the colours used in pictures and print are the same as on the website', () => {
  expect(colours).toEqual(inCss);
});

it('every variety has one tone, the same everywhere', () => {
  for (const v of varieties) expect(`bg-${toneOf[v.id]}`).toBe(v.tone);
});

describe('text colour pairs meet WCAG AA (4.5 to 1)', () => {
  it.each(textPairs)('%s on %s', (text, ground) => {
    expect(contrast(colours[text], colours[ground])).toBeGreaterThanOrEqual(4.5);
  });
});
