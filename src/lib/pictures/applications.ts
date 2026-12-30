import type { Colour } from '@/lib/colours';
import { site } from '@/lib/site';
import { field, line, lockup, mark, nameInEnglish, nameInTelugu, paragraph, picture } from './draw';

/**
 * Printed pieces, drawn at their real size. Ten units are one millimetre, on the sack one unit is one.
 * Anything we do not know yet, or that changes with every lot, is an empty line to fill in.
 */
export interface Artwork {
  /** Finished size in millimetres. */
  size: [wide: number, high: number];
  alt: string;
  draw: () => string;
}

const soil: Colour = 'soil';

/** A label with a ruled space after it. */
function blank(label: string, x: number, y: number, width: number, size: number, ink: Colour = soil): string {
  return line({ cut: 'text', text: label, size: size * 0.72, x, y: y - size * 1.5, fill: ink }) + field(x, y, width, 2, ink);
}

const cardFront = () =>
  picture(900, 550, [
    field(0, 0, 900, 550, 'husk'),
    field(0, 0, 606, 550, 'chilli'),
    field(620, 0, 280, 322, 'tone-byadgi'),
    field(620, 336, 280, 214, 'tone-334'),
    `<svg x="0" y="0" width="606" height="550" viewBox="0 0 606 550">${mark(200, -54, 560, 'tone-341')}</svg>`,
    lockup(48, 424, 78, 'husk'),
  ], [90, 55]);

const cardBack = () =>
  picture(900, 550, [
    field(0, 0, 900, 550, 'husk'),
    field(0, 0, 900, 96, 'chilli'),
    mark(818, 24, 48, 'husk'),
    line({ cut: 'serif', text: 'Name', size: 88, x: 45, y: 214, fill: soil }),
    line({ cut: 'text', text: 'What this person does', size: 30, x: 48, y: 262, fill: soil }),
    line({ cut: 'text', text: site.phone, size: 27, x: 48, y: 398, fill: soil }),
    line({ cut: 'text', text: site.email, size: 27, x: 48, y: 444, fill: soil }),
    line({ cut: 'text', text: 'gunturmirchi.in', size: 27, x: 48, y: 490, fill: soil }),
    ...[site.legalName, ...site.address].map((text, i) => line({ cut: 'text', text, size: 27, x: 478, y: 352 + i * 46, fill: soil })),
  ], [90, 55]);

const letter = [
  'This page shows how the letter paper is used. Start the text here, 25 mm from the left edge, on the same line as the logo above it.',
  'Set the text in Anek Telugu at 11 points, or in Noto Sans Telugu where Anek is not installed. Both have Telugu and English letters. Leave a full empty line between paragraphs and do not indent.',
  'Write prices with their date and unit, for example per quintal of 100 kg. If the letter gives a rate, say how long it holds.',
  'Keep to one page where you can. A second page goes on plain paper without the red plots.',
];

const letterhead = () => {
  let y = 1010;
  return picture(2100, 2970, [
    `<rect width="2100" height="2970" fill="#ffffff"/>`,
    field(0, 0, 1380, 330, 'chilli'),
    field(1404, 0, 696, 330, 'tone-341'),
    lockup(250, 130, 96, 'husk'),
    line({ cut: 'text', text: 'Date', size: 39, x: 250, y: 560, fill: soil }),
    line({ cut: 'text', text: 'Name and address of the person you write to', size: 39, x: 250, y: 660, fill: soil }),
    line({ cut: 'serif', text: 'What the letter is about', size: 84, x: 246, y: 880, fill: soil }),
    ...letter.map((text) => {
      const drawn = paragraph({ cut: 'text', text, size: 39, x: 250, y, width: 1480, leading: 60, fill: soil });
      y += (drawn.split('<g ').length - 1) * 60 + 50;
      return drawn;
    }),
    line({ cut: 'text', text: 'Name', size: 39, x: 250, y: 2140, fill: soil }),
    line({ cut: 'text', text: 'What this person does', size: 39, x: 250, y: 2200, fill: soil }),
    field(250, 2690, 1600, 2, 'copper'),
    line({ cut: 'text', text: [site.legalName, ...site.address].join(', '), size: 31, x: 250, y: 2760, fill: soil }),
    line({ cut: 'text', text: `${site.phone}    ${site.email}    gunturmirchi.in`, size: 31, x: 250, y: 2808, fill: soil }),
  ], [210, 297]);
};

/** Everything a stencil needs, in one ink. `ground` is what shows through the bridges. */
function stencil(ground: Colour, y: number): string[] {
  const text = (words: string, size: number, at: number) =>
    line({ cut: 'bold', text: words, size, x: 70, y: y + at, fill: soil, bridge: ground });
  const space = (label: string, at: number, x: number, width: number) =>
    line({ cut: 'bold', text: label, size: 26, x, y: y + at, fill: soil, bridge: ground }) + field(x, y + at + 52, width, 4, soil);
  return [
    mark(66, y, 236, soil),
    nameInEnglish(68, y + 284, 56, soil),
    text('Dried red chilli', 44, 412),
    space('Variety', 480, 70, 300),
    space('Grade', 480, 400, 130),
    space('Lot', 582, 70, 220),
    space('Net weight, kg', 582, 320, 210),
    text('Produce of India', 34, 706),
  ];
}

/** The front of a sack. The cloth is a plain field: the real one brings its own weave. */
const sack = () => picture(600, 950, [field(0, 0, 600, 950, 'jute'), ...stencil('jute', 110)], [600, 950]);

const stencilPlate = () =>
  picture(600, 780, [`<rect width="600" height="780" fill="#ffffff"/>`, ...stencil('paper', 36).map((part) => part.replaceAll('#faf7f0', '#ffffff'))], [600, 780]);

const carton = () => {
  const x = 700;
  const wide = 2100 - x - 70;
  const half = (wide - 50) / 2;
  const right = x + half + 50;
  return picture(2100, 1480, [
    field(0, 0, 2100, 1480, 'husk'),
    field(0, 0, 630, 900, 'chilli'),
    field(0, 924, 630, 556, 'tone-byadgi'),
    `<svg x="0" y="0" width="630" height="900" viewBox="0 0 630 900">${mark(70, 220, 760, 'tone-341')}</svg>`,
    lockup(66, 74, 76, 'husk'),
    line({ cut: 'serif', text: 'Produce', size: 128, x: 64, y: 1290, fill: 'husk' }),
    line({ cut: 'serif', text: 'of India', size: 128, x: 64, y: 1408, fill: 'husk' }),
    line({ cut: 'serif', text: 'Dried red chilli', size: 190, x: x - 8, y: 220, fill: soil, track: -0.02 }),
    blank('Variety', x, 420, half, 50), blank('Grade', right, 420, half, 50),
    blank('Form: whole, stemless, flakes or powder', x, 580, half, 50), blank('Lot number', right, 580, half, 50),
    blank('Net weight, kg', x, 740, half, 50), blank('Gross weight, kg', right, 740, half, 50),
    blank('Packed on', x, 900, half, 50), blank('Best before', right, 900, half, 50),
    blank('Packed and exported by, with licence number', x, 1100, wide, 50),
    blank('For', x, 1260, wide, 50),
    line({ cut: 'text', text: 'Keep dry and away from sunlight. Carton', size: 40, x, y: 1408, fill: soil }),
    field(x + 760, 1412, 110, 2, soil),
    line({ cut: 'text', text: 'of', size: 40, x: x + 892, y: 1408, fill: soil }),
    field(x + 946, 1412, 110, 2, soil),
  ], [210, 148]);
};

const pouchFront = () =>
  picture(1600, 2400, [
    field(0, 0, 1600, 2400, 'husk'),
    field(0, 0, 1600, 1500, 'chilli'),
    field(0, 1524, 990, 876, 'tone-334'),
    field(1014, 1524, 586, 876, 'tone-byadgi'),
    `<svg x="0" y="0" width="1600" height="1500" viewBox="0 0 1600 1500">${mark(420, 250, 1500, 'tone-341')}</svg>`,
    lockup(110, 120, 150, 'husk'),
    nameInTelugu(114, 330, 116, 'husk'),
    line({ cut: 'serif', text: 'Chilli', size: 420, x: 94, y: 1010, fill: 'husk', track: -0.035 }),
    line({ cut: 'serif', text: 'powder', size: 420, x: 94, y: 1356, fill: 'husk', track: -0.035 }),
    line({ cut: 'text', text: 'Net weight', size: 78, x: 110, y: 1990, fill: 'husk' }),
    line({ cut: 'serif', text: '1 kg', size: 300, x: 100, y: 2280, fill: 'husk', track: -0.02 }),
    `<rect x="1094" y="1624" width="150" height="150" fill="none" stroke="#efe8da" stroke-width="5" stroke-dasharray="18 14"/>`,
    line({ cut: 'text', text: 'Vegetarian mark', size: 50, x: 1094, y: 1850, fill: 'husk' }),
    line({ cut: 'text', text: 'Batch and dates', size: 50, x: 1094, y: 2210, fill: 'husk' }),
    line({ cut: 'text', text: 'are on the back', size: 50, x: 1094, y: 2276, fill: 'husk' }),
  ], [160, 240]);

const pouchBack = () => {
  const [x, wide] = [110, 1380];
  const half = 660;
  return picture(1600, 2400, [
    field(0, 0, 1600, 2400, 'husk'),
    field(0, 0, 1600, 420, 'chilli'),
    lockup(110, 150, 120, 'husk'),
    line({ cut: 'serif', text: 'Chilli powder, 1 kg', size: 150, x: 102, y: 640, fill: soil, track: -0.02 }),
    blank('Ingredients. If edible oil was added, the law asks for it here', x, 860, wide, 70),
    blank('Nutrition for 100 g', x, 1050, wide, 70),
    blank('Allergy information', x, 1240, wide, 70),
    blank('Batch number', x, 1430, half, 70), blank('Price, with all taxes, ₹', x + 720, 1430, half, 70),
    blank('Packed on', x, 1620, half, 70), blank('Best before', x + 720, 1620, half, 70),
    blank('Packed by, with full address', x, 1810, wide, 70),
    blank('FSSAI licence number', x, 2000, wide, 70),
    line({ cut: 'text', text: 'Questions or complaints', size: 50, x, y: 2140, fill: soil }),
    line({ cut: 'bold', text: site.shopPhone, size: 78, x, y: 2230, fill: soil }),
    `<rect x="1010" y="2090" width="480" height="200" fill="none" stroke="#231c19" stroke-width="4" stroke-dasharray="18 14"/>`,
    line({ cut: 'text', text: 'Barcode', size: 50, x: 1160, y: 2206, fill: soil }),
  ], [160, 240]);
};

export const artwork = {
  'business-card-front': {
    size: [90, 55],
    alt: 'Business card, front: a large chilli plot with the logo, beside two smaller plots in dark and light red',
    draw: cardFront,
  },
  'business-card-back': {
    size: [90, 55],
    alt: 'Business card, back: room for a name and a job, then phone, email, website and address on husk',
    draw: cardBack,
  },
  letterhead: {
    size: [210, 297],
    alt: 'Letter paper: two red plots along the top with the logo, a sample letter that explains the layout, and the address at the foot',
    draw: letterhead,
  },
  sack: {
    size: [600, 950],
    alt: 'Front of a jute sack stencilled in one dark ink: symbol, name, dried red chilli, empty lines for variety, grade, lot and weight, and Produce of India',
    draw: sack,
  },
  'stencil-plate': { size: [600, 780], alt: 'The stencil alone, black on white', draw: stencilPlate },
  'carton-label': {
    size: [210, 148],
    alt: 'Export carton label: red plots on the left with Produce of India, and lines to fill in for variety, grade, lot, weights, dates and exporter',
    draw: carton,
  },
  'powder-pouch-front': {
    size: [160, 240],
    alt: 'Chilli powder pouch, front: a large chilli field with the name in English and Telugu, and a smaller plot with net weight 1 kg',
    draw: pouchFront,
  },
  'powder-pouch-back': {
    size: [160, 240],
    alt: 'Chilli powder pouch, back: empty lines for ingredients, nutrition, batch, price, dates, packer and licence number',
    draw: pouchBack,
  },
} satisfies Record<string, Artwork>;

export type ArtworkName = keyof typeof artwork;
