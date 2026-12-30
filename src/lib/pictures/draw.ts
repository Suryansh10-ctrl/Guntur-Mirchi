import { symbol, wordmark, wordmarkTelugu } from '@/components/brand/paths';
import { teluguNames } from '@/components/brand/variety-names';
import { type Colour, colours } from '@/lib/colours';
import letters from './letters.json';

/**
 * Small helpers that write SVG with our own letters as outlines.
 * Made for pictures the server draws, where web fonts are not available.
 * Use it in server code only: the letters are 230 KB.
 */
export type Cut = 'serif' | 'text' | 'bold' | 'figures';

interface Glyph {
  w: number;
  d: string;
  holes?: number[][];
}
interface Font {
  em: number;
  cap: number;
  glyphs: Record<string, Glyph>;
  kerning: Record<string, number>;
}
const fonts = letters as unknown as Record<Cut, Font>;

/** Letters we have no drawing for are left out, so a picture never fails. */
const known = (font: Font, text: string) => [...text.replace(/\u00a0/g, ' ')].filter((ch) => font.glyphs[ch]);

function place(cut: Cut, text: string, track: number) {
  const font = fonts[cut];
  const chars = known(font, text);
  let x = 0;
  const placed = chars.map((ch, i) => {
    const glyph = font.glyphs[ch]!;
    const at = x;
    x += glyph.w + (font.kerning[ch + chars[i + 1]] ?? 0) + track * font.em;
    return { glyph, at };
  });
  return { font, placed, width: x - track * font.em };
}

export const widthOf = (cut: Cut, text: string, size: number, track = 0) => {
  const { font, width } = place(cut, text, track);
  return (width / font.em) * size;
};

interface LineOptions {
  cut: Cut;
  text: string;
  size: number;
  x: number;
  /** The line the letters stand on. */
  y: number;
  fill?: Colour;
  align?: 'left' | 'right';
  track?: number;
  /** Makes the text smaller until it fits this width. */
  max?: number;
  /** Bridges every closed hole with a cut of the ground colour, as a stencil does. */
  bridge?: Colour;
}

export function line({ cut, text, x, y, fill = 'husk', align = 'left', track = 0, max, bridge, ...rest }: LineOptions): string {
  const full = widthOf(cut, text, rest.size, track);
  const size = max && full > max ? (rest.size * max) / full : rest.size;
  const { font, placed, width } = place(cut, text, track);
  const scale = size / font.em;
  const left = align === 'right' ? x - width * scale : x;
  const paths = placed.map(({ glyph, at }) => (glyph.d ? `<path transform="translate(${Math.round(at)} 0)" d="${glyph.d}"/>` : '')).join('');
  const gap = font.em * 0.055;
  const cuts = bridge
    ? placed
        .flatMap(({ glyph, at }) => (glyph.holes ?? []).map(([x0, y0, x1, y1]) => [at + (x0! + x1!) / 2 - gap / 2, y0! - 240, y1! - y0! + 480] as const))
        .map(([cx, cy, h]) => `<rect x="${Math.round(cx)}" y="${Math.round(cy)}" width="${gap}" height="${Math.round(h)}" fill="${colours[bridge]}"/>`)
        .join('')
    : '';
  return `<g transform="translate(${left.toFixed(1)} ${y}) scale(${scale.toFixed(5)})" fill="${colours[fill]}">${paths}${cuts}</g>`;
}

export const field = (x: number, y: number, w: number, h: number, fill: Colour) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colours[fill]}"/>`;

function shape({ viewBox, d }: { viewBox: string; d: string }, x: number, y: number, height: number, fill: Colour) {
  const [vx, vy, , vh] = viewBox.split(' ').map(Number) as [number, number, number, number];
  const scale = height / vh;
  return `<path transform="translate(${x} ${y}) scale(${scale.toFixed(5)}) translate(${-vx} ${-vy})" fill="${colours[fill]}" d="${d}"/>`;
}

export const mark = (x: number, y: number, height: number, fill: Colour) => shape(symbol, x, y, height, fill);

/** Symbol and wordmark, spaced as on the site. */
export const lockup = (x: number, y: number, height: number, fill: Colour) =>
  mark(x, y, height, fill) + shape(wordmark, x + height * 1.31, y + height * 0.19, height * 0.62, fill);

/** The name in Telugu, for artwork read in Andhra and Telangana first. */
export const nameInTelugu = (x: number, y: number, height: number, fill: Colour) => shape(wordmarkTelugu, x, y, height, fill);

export const nameInEnglish = (x: number, y: number, height: number, fill: Colour) => shape(wordmark, x, y, height, fill);

/** A paragraph, broken into lines that fit the width. `y` is the first line. */
export function paragraph({ text, width, leading, ...rest }: Omit<LineOptions, 'max' | 'align' | 'bridge'> & { width: number; leading: number }) {
  const rows: string[] = [];
  for (const word of text.split(' ')) {
    const longer = rows.length ? `${rows.at(-1)} ${word}` : word;
    if (rows.length && widthOf(rest.cut, longer, rest.size, rest.track) <= width) rows[rows.length - 1] = longer;
    else rows.push(word);
  }
  return rows.map((row, i) => line({ ...rest, text: row, y: rest.y + i * leading })).join('');
}

/** A variety's name in Telugu. Numbers in the name stay in our own figures. */
export function teluguName(id: string, right: number, y: number, size: number, fill: Colour): string {
  const name = teluguNames[id];
  if (!name) return '';
  const [, vy, vw, vh] = name.viewBox.split(' ').map(Number) as [number, number, number, number];
  const scale = size / 2000;
  const space = size * 0.25;
  let x = right;
  const parts: string[] = [];
  if (name.after) {
    parts.push(line({ cut: 'text', text: name.after, size, x, y, fill, align: 'right' }));
    x -= widthOf('text', name.after, size) + space;
  }
  x -= vw * scale;
  parts.push(shape({ viewBox: name.viewBox, d: name.d }, x, y + vy * scale, vh * scale, fill));
  if (name.before) parts.push(line({ cut: 'text', text: name.before, size, x: x - space, y, fill, align: 'right' }));
  return parts.join('');
}

/** `print` gives the finished size in millimetres, for artwork that goes to a printer. */
export const picture = (width: number, height: number, parts: string[], print?: [wide: number, high: number]) => {
  const [w, h] = print ? [`${print[0]}mm`, `${print[1]}mm`] : [width, height];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${width} ${height}">${parts.join('')}</svg>`;
};
