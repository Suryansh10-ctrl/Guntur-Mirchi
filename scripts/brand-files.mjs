/**
 * Makes PNG copies of the logo for programs that cannot open SVG, such as Word and WhatsApp.
 *
 *   node scripts/brand-files.mjs
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const folder = path.resolve(import.meta.dirname, '../public/brand');
const css = readFileSync(path.resolve(import.meta.dirname, '../src/app/globals.css'), 'utf8');
const colour = (name) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6})`))[1];
const draw = (file, width) => sharp(path.join(folder, `${file}.svg`), { density: 1200 }).resize({ width });

// Clear backgrounds, wide enough for an A4 page at 300 dots per inch.
for (const file of ['lockup', 'lockup-on-dark']) await draw(file, 2400).png().toFile(path.join(folder, `${file}.png`));

// WhatsApp and Google cut a circle out of the square, so the symbol stays well inside it.
const side = 1024;
const symbol = readFileSync(path.join(folder, 'symbol.svg'), 'utf8').replace(/fill="#[0-9a-f]{6}"/i, `fill="${colour('husk')}"`);
const mark = await sharp(Buffer.from(symbol), { density: 1200 }).resize({ height: Math.round(side * 0.56) }).png().toBuffer();
await sharp({ create: { width: side, height: side, channels: 3, background: colour('chilli') } })
  .composite([{ input: mark }])
  .png()
  .toFile(path.join(folder, 'profile-picture.png'));
