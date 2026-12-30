import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { articles } from '@/lib/articles';
import { oldHashes, oldPages } from '@/lib/old-links';
import { photos, type PhotoFacts } from '@/lib/photos';
import { policies } from '@/lib/policies';
import { closingTally, summerClosings, yearRanges } from '@/lib/prices/history';
import type { MarketDay } from '@/lib/prices/types';
import { specSheetVersion } from '@/lib/spec-sheet';
import { varieties } from '@/lib/varieties';

const pages = [
  '/',
  ...['about', 'contact', 'enquiry', 'export', 'insights', 'prices', 'products', 'quality', 'varieties'].map((p) => `/${p}`),
  ...varieties.map((v) => `/varieties/${v.id}`),
  ...policies.map((p) => `/${p.slug}`),
];

describe('links', () => {
  it('sends every old address to a page that exists', () => {
    for (const target of [...Object.values(oldPages), ...Object.values(oldHashes)]) expect(pages).toContain(target);
  });

  it('has a text for every article and policy', () => {
    for (const { slug } of articles) expect(existsSync(`content/insights/${slug}.mdx`), slug).toBe(true);
    for (const { slug } of policies) expect(existsSync(`content/policies/${slug}.mdx`), slug).toBe(true);
  });
});

it('says so when a borrowed picture stands in for a variety', () => {
  for (const { id, name } of varieties) {
    const { caption, close, licence }: PhotoFacts = photos[id];
    expect(close, id).toBeDefined();
    if (id === 'byadgi') expect(licence?.name).toBe('CC BY-SA 3.0');
    else expect(caption).toContain(`in place of ${name}`);
  }
});

it('the spec sheet PDF matches the facts on the site', () => {
  const made = JSON.parse(readFileSync('content/spec-sheet.json', 'utf8')) as { version: string };
  expect(made.version, 'Run "npm run spec-sheet" to make the PDF again').toBe(specSheetVersion());
});

describe('figures in the articles', () => {
  const day = (marketDate: string, max: number): MarketDay =>
    ({ marketDate, rows: [{ varietyId: 'teja-s17', grade: 'Deluxe', min: max, max }] }) as unknown as MarketDay;
  const days = [day('2023-05-10', 24_000), day('2023-05-11', 24_000), day('2023-06-12', 24_500), day('2023-06-13', 23_000)];

  it('finds the summer closing and compares both sides of it', () => {
    const closings = summerClosings(days);
    expect(closings).toEqual([
      { year: 2023, lastRates: '2023-05-11', firstRates: '2023-06-12', days: 32, prices: [{ id: 'teja-s17', before: 24_000, after: 24_500 }] },
    ]);
    expect(closingTally(closings)).toEqual({ all: 1, higher: 1, same: 0, lower: 0 });
  });

  it('gives the lowest, middle and highest price of a year', () => {
    expect(yearRanges(days, 'teja-s17')).toEqual([{ year: 2023, low: 23_000, high: 24_500, middle: 24_000 }]);
  });
});
