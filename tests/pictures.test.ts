import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { artwork } from '@/lib/pictures/applications';
import { line, widthOf } from '@/lib/pictures/draw';
import letters from '@/lib/pictures/letters.json';
import { dayPreview } from '@/lib/pictures/link-previews';
import { priceCard } from '@/lib/pictures/price-card';
import type { Board } from '@/lib/prices/board';
import { longDate, rupees } from '@/lib/prices/format';
import { varieties } from '@/lib/varieties';

const board: Board = {
  marketDate: '2026-12-28',
  arrivals: '',
  note: '',
  isSample: false,
  others: [],
  unquoted: [],
  main: varieties.map((v) => ({ id: v.id, name: v.name, low: 16000, high: 20000, grades: [], change: null })),
} as unknown as Board;

const paths = (svg: string) => svg.split('<path').length;

describe('pictures made on the server', () => {
  it('has a drawing for every letter used in prices, dates and names', () => {
    const words = [longDate('2026-12-28'), rupees(1234567890), ...varieties.map((v) => v.name)].join('');
    for (const cut of Object.values(letters)) {
      for (const ch of words.replace(/\s/g, '')) expect(cut.glyphs).toHaveProperty(ch);
    }
  });

  it('makes a long line smaller instead of letting it run out of its plot', () => {
    const wide = widthOf('serif', 'Devanur Deluxe', 100);
    const scale = (svg: string) => Number(svg.match(/scale\(([\d.]+)\)/)![1]);
    const free = line({ cut: 'serif', text: 'Devanur Deluxe', size: 100, x: 0, y: 0 });
    const held = line({ cut: 'serif', text: 'Devanur Deluxe', size: 100, x: 0, y: 0, max: wide / 2 });
    expect(scale(held)).toBeCloseTo(scale(free) / 2, 3);
  });

  it('says on the picture itself when the prices are sample data', () => {
    for (const draw of [priceCard, dayPreview]) {
      expect(paths(draw({ ...board, isSample: true }))).toBeGreaterThan(paths(draw(board)) + 20);
    }
  });

  it('leaves out the price of a variety that was not quoted', () => {
    const without = priceCard({ ...board, main: board.main.slice(1) });
    expect(without).not.toEqual(priceCard(board));
    expect(without).not.toContain('NaN');
  });
});

describe('printed pieces', () => {
  it.each(Object.entries(artwork))('%s is drawn at its finished size', (_, { size, draw }) => {
    const svg = draw();
    expect(svg).toContain(`width="${size[0]}mm" height="${size[1]}mm"`);
    expect(svg).not.toMatch(/NaN|undefined/);
    // Printers get shapes, never live text.
    expect(svg).not.toContain('<text');
  });

  it('bridges every closed hole on the stencil', () => {
    const text = 'Produce of India';
    const holes = [...text].reduce((sum, ch) => {
      const glyph = letters.bold.glyphs[ch as keyof typeof letters.bold.glyphs] as { holes?: unknown[] };
      return sum + (glyph.holes?.length ?? 0);
    }, 0);
    expect(holes).toBeGreaterThan(4);
    const cut = line({ cut: 'bold', text, size: 40, x: 0, y: 0, fill: 'soil', bridge: 'jute' });
    expect(cut.split('<rect').length - 1).toBe(holes);
  });
});

it('every logo file offered on the guidelines page exists', () => {
  const page = readFileSync('src/app/brand/page.tsx', 'utf8');
  const files = [...page.matchAll(/'([\w-]+\.(?:svg|png))'/g)].map((m) => m[1]);
  expect(files.length).toBeGreaterThan(8);
  for (const file of files) expect(existsSync(`public/brand/${file}`), file).toBe(true);
});
