/**
 * Draws the letters used in pictures (price card, link previews, sack stencil) as outlines.
 * Pictures are made on the server, where the web fonts cannot be used directly.
 *
 *   npm run build && node scripts/letters.mjs
 *
 * Reads the font files that the build saved and writes src/lib/pictures/letters.json.
 * Newsreader and Anek Telugu are both under the SIL Open Font License.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const fontkit = createRequire(import.meta.url)('next/dist/compiled/@next/font/dist/fontkit').default;
const create = fontkit.create ?? fontkit;
const media = path.join(root, '.next/static/media');
const files = readdirSync(media).filter((file) => file.endsWith('.woff2')).map((file) => path.join(media, file));

const cuts = {
  serif: { family: 'Newsreader', wght: 300, opsz: 72 },
  text: { family: 'Anek Telugu', wght: 400, wdth: 100 },
  bold: { family: 'Anek Telugu', wght: 600, wdth: 100 },
  figures: { family: 'Anek Telugu', wght: 500, wdth: 80 },
};
const characters = [...Array.from({ length: 95 }, (_, i) => String.fromCodePoint(32 + i)), '₹', '©', '’', '“', '”'];

function open(file, { wght, opsz, wdth }) {
  const font = create(readFileSync(file));
  // Older compressed tables have to be unpacked before the axes can be set.
  font._transformGlyfTable();
  const at = { wght, opsz, wdth };
  font.variationCoords = font.fvar.axis.map((axis) => at[axis.axisTag.trim()] ?? axis.defaultValue);
  return font;
}

const letter = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };

/**
 * Closed holes, such as the one in "e", found by flooding the drawn letter from outside.
 * What stays dry is a hole, and a stencil has to bridge it. The letters are built from
 * overlapping pieces, so the outline alone does not show this.
 */
async function holesOf({ w, d }, em) {
  const step = 10;
  const [width, height] = [Math.ceil(w / step) + 40, 300];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${-20 * step} ${-em} ${width * step} ${height * step}"><path d="${d}"/></svg>`;
  const alpha = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
  const seen = new Uint8Array(alpha.length);
  const flood = (from) => {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    const stack = [from];
    let size = 0;
    seen[from] = 1;
    while (stack.length) {
      const at = stack.pop();
      const [x, y] = [at % width, Math.floor(at / width)];
      size++;
      box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const next = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || seen[next] || alpha[next] > 127) continue;
        seen[next] = 1;
        stack.push(next);
      }
    }
    return { box, size };
  };
  flood(0);
  const holes = [];
  for (let at = 0; at < alpha.length; at++) {
    if (seen[at] || alpha[at] > 127) continue;
    const { box, size } = flood(at);
    if (size > 12) holes.push([(box[0] - 20) * step, box[1] * step - em, (box[2] - 19) * step, (box[3] + 1) * step - em]);
  }
  return holes;
}

const out = {};
for (const [name, { family, ...axes }] of Object.entries(cuts)) {
  const fonts = files.map((file) => open(file, axes)).filter((font) => font.familyName.startsWith(family));
  const find = (ch) => fonts.find((font) => font.hasGlyphForCodePoint(ch.codePointAt(0)));
  const glyphs = {};
  for (const ch of characters) {
    const font = find(ch);
    if (!font) throw new Error(`${family} has no "${ch}"`);
    const run = font.layout(ch);
    let d = '';
    for (const { command, args } of run.glyphs[0].path.commands) {
      const points = [];
      for (let i = 0; i < args.length; i += 2) points.push([Math.round(args[i]), -Math.round(args[i + 1])]);
      d += letter[command] + points.map((p) => p.join(' ')).join(' ');
    }
    glyphs[ch] = { w: Math.round(run.positions[0].xAdvance), d };
    // Only this cut is used on the stencil.
    const holes = name === 'bold' && d ? await holesOf(glyphs[ch], fonts[0].unitsPerEm) : [];
    if (holes.length) glyphs[ch].holes = holes;
  }
  const kerning = {};
  for (const a of characters) {
    for (const b of characters) {
      const font = find(a);
      if (font !== find(b)) continue;
      const pair = font.layout(a + b);
      // Pairs such as "fl" become one joined letter. We draw them apart, so they need no change.
      if (pair.glyphs.length !== 2) continue;
      const by = Math.round(pair.positions[0].xAdvance - glyphs[a].w);
      if (by) kerning[a + b] = by;
    }
  }
  out[name] = { em: fonts[0].unitsPerEm, cap: fonts[0].capHeight, glyphs, kerning };
}

const file = path.join(root, 'src/lib/pictures/letters.json');
const text = JSON.stringify(out);
writeFileSync(file, `${text}\n`);
console.log(`${file}: ${Math.round(text.length / 1024)} KB, ${characters.length} characters in ${Object.keys(out).length} cuts`);
