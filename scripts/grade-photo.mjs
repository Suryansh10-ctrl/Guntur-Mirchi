/**
 * Gives a photograph the site's look: true reds, deep shadow, quiet greens and blues.
 *
 *   node scripts/grade-photo.mjs <picture> <name> [--crop=left,top,width,height] [--width=2400] [--light=1] [--colour=1] [--greys=1] [--tint=1,1,1] [--depth=1]
 *
 * `--greys` below 1 darkens only what has little colour, such as sun on water, so text stays readable.
 * `--tint` multiplies red, green and blue. 1,0.8,0.75 takes out the pink that phone cameras give to red chilli.
 * `--depth` above 1 deepens a pale, flat picture and keeps its highlights.
 * Crop values are parts of the picture from 0 to 1. The result goes to src/photos/<name>.jpg.
 */
import path from 'node:path';
import sharp from 'sharp';

const [source, name, ...options] = process.argv.slice(2);
if (!source || !name) throw new Error('Usage: node scripts/grade-photo.mjs <picture> <name>');
const option = (key, fallback) => options.find((o) => o.startsWith(`--${key}=`))?.split('=')[1] ?? fallback;

let image = sharp(source).rotate();
const size = await sharp(source).metadata();
const crop = option('crop', '0,0,1,1').split(',').map(Number);
image = image
  .extract({
    left: Math.round(crop[0] * size.width),
    top: Math.round(crop[1] * size.height),
    width: Math.round(crop[2] * size.width),
    height: Math.round(crop[3] * size.height),
  })
  .resize({ width: Number(option('width', '2400')), withoutEnlargement: true });

const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
const light = Number(option('light', '1'));
const colour = Number(option('colour', '1'));
const greys = Number(option('greys', '1'));
const depth = Number(option('depth', '1'));
const tint = option('tint', '1,1,1').split(',').map(Number);

for (let i = 0; i < data.length; i += 3) {
  let [r, g, b] = [0, 1, 2].map((c) => (data[i + c] / 255) ** depth * tint[c]);
  const max = Math.max(r, g, b);
  const spread = max - Math.min(r, g, b);
  let hue = 0;
  if (spread > 0) {
    if (max === r) hue = ((g - b) / spread) * 60;
    else if (max === g) hue = ((b - r) / spread) * 60 + 120;
    else hue = ((r - g) / spread) * 60 + 240;
  }
  // Reds stay. From orange onwards colour is held back, most of all in blue and green.
  const away = Math.min(1, Math.max(0, (Math.abs(((hue + 540) % 360) - 180) - 25) / 55));
  const keep = (1 - 0.62 * away) * colour;
  const grey = 0.299 * r + 0.587 * g + 0.114 * b;
  [r, g, b] = [r, g, b].map((v) => grey + (v - grey) * keep);
  const dim = greys + (1 - greys) * Math.min(1, spread / Math.max(max, 0.001) / 0.35);
  [r, g, b] = [r * dim, g * dim, b * dim];
  // A gentle S-curve for deeper shadow, then a warm paper white.
  const curve = (v) => {
    const x = Math.min(1, Math.max(0, v * light));
    return x * 0.62 + x * x * (3 - 2 * x) * 0.38;
  };
  data[i] = Math.round(curve(r) * 250);
  data[i + 1] = Math.round(curve(g) * 240);
  data[i + 2] = Math.round(curve(b) * 226);
}

const file = path.resolve(import.meta.dirname, `../src/photos/${name}.jpg`);
const saved = await sharp(data, { raw: info }).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
console.log(`${name}.jpg ${saved.width} x ${saved.height}, ${Math.round(saved.size / 1024)} KB`);
