import type { Article } from '@/lib/articles';
import { type Colour, toneOf } from '@/lib/colours';
import { type Board, mainVarietyIds } from '@/lib/prices/board';
import { copy } from '@/lib/prices/copy';
import { longDate, rupees } from '@/lib/prices/format';
import { type Variety, varietyBy } from '@/lib/varieties';
import { field, line, lockup, paragraph, picture, teluguName, widthOf } from './draw';

/** The size that WhatsApp, LinkedIn and email programs show beside a link. */
export const previewSize = { width: 1200, height: 630 };
const { width, height } = previewSize;
const edge = 48;

/** The five plots of the homepage under one ivory path. */
const plots = [
  { id: 'teja-s17', x: 0, y: 214, w: 380, h: 416, name: 66, price: 64 },
  { id: '341', x: 400, y: 214, w: 236, h: 416, name: 46, price: 40 },
  { id: 'byadgi', x: 656, y: 214, w: 544, h: 198, name: 54, price: 54 },
  { id: '334-sannam', x: 656, y: 432, w: 274, h: 198, name: 40, price: 40 },
  { id: 'devanur-deluxe', x: 950, y: 432, w: 250, h: 198, name: 34, price: 40 },
];
const inset = (x: number) => (x === 0 ? edge : x + 24);

/** Every page that has no picture of its own. */
export function sitePreview(): string {
  return picture(width, height, [
    field(0, 0, width, height, 'husk'),
    lockup(edge, 42, 72, 'chilli'),
    line({ cut: 'text', text: 'Dried red chillies from Guntur', size: 34, x: edge, y: 172, fill: 'soil' }),
    line({ cut: 'text', text: 'gunturmirchi.in', size: 34, x: width - edge, y: 172, fill: 'soil', align: 'right' }),
    ...plots.map(({ id, x, y, w, h, name }) =>
      [
        field(x, y, w, h, toneOf[id]!),
        line({ cut: 'serif', text: varietyBy(id)!.name, size: name, x: inset(x), y: y + h - 34, track: -0.012, max: x + w - inset(x) - 20 }),
      ].join(''),
    ),
  ]);
}

/** One market day: the date and all five ranges. */
export function dayPreview(board: Board): string {
  return picture(width, height, [
    field(0, 0, width, height, 'husk'),
    lockup(edge, 34, 48, 'chilli'),
    line({ cut: 'text', text: 'Guntur chilli rates, ₹ per quintal', size: 28, x: width - edge, y: 70, fill: 'soil', align: 'right' }),
    line({ cut: 'serif', text: longDate(board.marketDate), size: 92, x: edge - 4, y: 178, fill: 'soil', track: -0.02 }),
    ...plots.map(({ id, x, y, w, h, name, price }) => {
      const quoted = board.main.find((l) => l.id === id);
      const range = quoted ? [rupees(quoted.low), `to ${rupees(quoted.high)}`] : [copy.en.notQuoted];
      const room = x + w - inset(x) - 20;
      const whole = range.join(' ');
      const rows = widthOf('figures', whole, price) <= room ? [whole] : range;
      const base = y + h - 34;
      return [
        field(x, y, w, h, toneOf[id]!),
        line({ cut: 'serif', text: varietyBy(id)!.name, size: name, x: inset(x), y: base - (rows.length - 1) * price - price * 1.12, track: -0.012, max: room }),
        ...rows.map((text, i) => line({ cut: 'figures', text, size: price, max: room, x: inset(x), y: base - (rows.length - 1 - i) * price })),
      ].join('');
    }),
    ...(board.isSample
      ? [field(0, 0, width, 30, 'soil'), line({ cut: 'bold', text: copy.en.sample, size: 20, x: edge, y: 22 })]
      : []),
  ]);
}

/** One variety on its own tone, with the other four as narrow plots beside it. */
export function varietyPreview(variety: Variety): string {
  const others = mainVarietyIds.filter((id) => id !== variety.id);
  const heights = [208, 96, 168, 98];
  let y = 0;
  return picture(width, height, [
    field(0, 0, width, height, 'husk'),
    field(0, 0, 980, height, toneOf[variety.id]!),
    ...others.map((id, i) => {
      const plot = field(1000, y, 200, heights[i]!, toneOf[id]!);
      y += heights[i]! + 20;
      return plot;
    }),
    lockup(edge, 44, 52, 'husk'),
    teluguName(variety.id, 980 - edge, 92, 44, 'husk'),
    line({ cut: 'serif', text: variety.name, size: 190, x: edge - 6, y: 404, track: -0.03, max: 980 - 2 * edge }),
    line({ cut: 'text', text: variety.inShort, size: 38, x: edge, y: 500 }),
    line({ cut: 'figures', text: `Heat ${variety.heat}. Colour value ${variety.colour}.`, size: 38, x: edge, y: 566 }),
  ]);
}

/** An article's title on the colour it has in the list. */
export function articlePreview({ title, published, tone }: Pick<Article, 'title' | 'published' | 'tone'>): string {
  const own = tone.replace('bg-', '') as Colour;
  const beside = (['tone-341', 'tone-334', 'tone-byadgi'] as const).filter((c) => c !== own).slice(0, 2);
  return picture(width, height, [
    field(0, 0, width, height, 'husk'),
    field(0, 0, 980, height, own),
    field(1000, 0, 200, 390, beside[0]!),
    field(1000, 410, 200, 220, beside[1]!),
    lockup(edge, 44, 52, 'husk'),
    paragraph({ cut: 'serif', text: title, size: 104, leading: 108, x: edge - 4, y: 256, track: -0.022, width: 980 - 2 * edge }),
    line({ cut: 'text', text: longDate(published), size: 34, x: edge, y: height - edge }),
  ]);
}
