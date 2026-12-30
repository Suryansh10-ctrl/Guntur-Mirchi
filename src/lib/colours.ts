/** The colour tokens for places that cannot read CSS: pictures, print and the guidelines. A test compares them with globals.css. */
export const colours = {
  soil: '#231c19',
  oxblood: '#43100f',
  chilli: '#8f1d18',
  husk: '#efe8da',
  paper: '#faf7f0',
  umber: '#6b5b4c',
  jute: '#b39a78',
  copper: '#a5623a',
  'tone-334': '#a63a22',
  'tone-teja': '#97241a',
  'tone-341': '#7f1b1a',
  'tone-devanur': '#691517',
  'tone-byadgi': '#541012',
} as const;
export type Colour = keyof typeof colours;

/** Variety id to its tone. */
export const toneOf: Record<string, Colour> = {
  'teja-s17': 'tone-teja',
  '334-sannam': 'tone-334',
  '341': 'tone-341',
  byadgi: 'tone-byadgi',
  'devanur-deluxe': 'tone-devanur',
};

function luminance(hex: string): number {
  const channel = (at: number) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG contrast between two colours, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** Every text colour we allow, and the fields it may stand on. A test holds each pair to 4.5 or more. */
export const textPairs: [text: Colour, ground: Colour][] = [
  ['soil', 'husk'],
  ['soil', 'paper'],
  ['soil', 'jute'],
  ['umber', 'husk'],
  ['umber', 'paper'],
  ['chilli', 'husk'],
  ['chilli', 'paper'],
  ['husk', 'soil'],
  ['husk', 'oxblood'],
  ['husk', 'chilli'],
  ['husk', 'tone-334'],
  ['husk', 'tone-teja'],
  ['husk', 'tone-341'],
  ['husk', 'tone-devanur'],
  ['husk', 'tone-byadgi'],
  ['jute', 'soil'],
];
