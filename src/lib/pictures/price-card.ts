import { toneOf } from '@/lib/colours';
import { type Board, type BoardLine, changeWords, sheetWords } from '@/lib/prices/board';
import { copy } from '@/lib/prices/copy';
import { longDate, rupees } from '@/lib/prices/format';
import { site } from '@/lib/site';
import { varietyBy } from '@/lib/varieties';
import { field, line, lockup, picture, teluguName, widthOf } from './draw';

/** Portrait size that WhatsApp shows without cropping. */
export const cardSize = { width: 1080, height: 1350 };

/** The same five unequal plots as on the homepage. Paths are 20 wide. */
const plots = [
  { id: 'teja-s17', x: 0, y: 244, w: 1080, h: 292, name: 88, price: 112 },
  { id: '341', x: 0, y: 556, w: 440, h: 276, name: 56, price: 62 },
  { id: 'byadgi', x: 460, y: 556, w: 620, h: 276, name: 76, price: 64 },
  { id: '334-sannam', x: 0, y: 852, w: 480, h: 276, name: 56, price: 62 },
  { id: 'devanur-deluxe', x: 500, y: 852, w: 580, h: 276, name: 60, price: 60 },
];
const edge = 52;

function plot({ id, x, y, w, h, name, price }: (typeof plots)[number], quoted: BoardLine | undefined): string {
  // Text starts on one line down the left side, and a little closer in the plots on the right.
  const left = x === 0 ? edge : x + 36;
  const right = x + w - (x + w === cardSize.width ? edge : 36);
  const room = right - left;
  const bottom = y + h;
  const range = quoted ? [rupees(quoted.low), `to ${rupees(quoted.high)}`] : [copy.en.notQuoted];
  const whole = range.join(' ');
  const oneLine = widthOf('figures', whole, price) <= room;
  const prices = oneLine
    ? line({ cut: 'figures', text: whole, size: price, x: left, y: bottom - 90 })
    : line({ cut: 'figures', text: range[0]!, size: price, x: left, y: bottom - 140 }) +
      line({ cut: 'figures', text: range[1] ?? '', size: price, x: left, y: bottom - 80 });
  return [
    field(x, y, w, h, toneOf[id]!),
    line({ cut: 'serif', text: varietyBy(id)?.name ?? id, size: name, x: left, y: y + 38 + name * 0.62, track: -0.012, max: room }),
    prices,
    line({ cut: 'text', text: quoted ? (changeWords(quoted.change) ?? '') : '', size: 27, x: left, y: bottom - 32 }),
    teluguName(id, right, bottom - 32, 28, 'husk'),
  ].join('');
}

/** The day's rates as one picture, for WhatsApp. Everything on it comes from that day on the sheet. */
export function priceCard(board: Board): string {
  const { width, height } = cardSize;
  const small = (text: string, y: number) => line({ cut: 'text', text, size: 28, x: edge, y, fill: 'soil', max: width - 2 * edge });
  return picture(width, height, [
    field(0, 0, width, height, 'husk'),
    lockup(edge, 42, 62, 'chilli'),
    line({ cut: 'text', text: 'Guntur chilli rates', size: 34, x: width - edge, y: 86, fill: 'soil', align: 'right' }),
    line({ cut: 'serif', text: longDate(board.marketDate), size: 100, x: edge - 4, y: 210, fill: 'soil', track: -0.02 }),
    ...plots.map((p) => plot(p, board.main.find((l) => l.id === p.id))),
    small(`${copy.en.perUnit.quintal}. From the Medium grade to Deluxe.`, 1172),
    small(copy.en.terms, 1210),
    small(sheetWords(board), 1248),
    line({ cut: 'bold', text: `${site.url.replace('https://', '')}/prices`, size: 34, x: edge, y: 1314, fill: 'soil' }),
    line({ cut: 'bold', text: site.phone, size: 34, x: width - edge, y: 1314, fill: 'soil', align: 'right' }),
    ...(board.isSample
      ? [field(0, 0, width, 40, 'soil'), line({ cut: 'bold', text: copy.en.sample, size: 26, x: edge, y: 29 })]
      : []),
  ]);
}
