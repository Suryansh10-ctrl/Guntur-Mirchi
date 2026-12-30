import { CalyxMark, GaMark, PlotMark } from '@/components/brand/marks';

export type DirectionId = 'a' | 'b' | 'c';

export interface Swatch {
  name: string;
  hex: string;
  /** Rough share of a typical screen, in percent. */
  share: number;
  use: string;
}

export interface Direction {
  id: DirectionId;
  name: string;
  idea: string;
  summary: string;
  views: { view: string; caption: string }[];
  full: { href: string; label: string };
  logo: {
    name: string;
    Mark: typeof GaMark;
    why: string;
    stencil: string;
  };
  wordmarkClass: string;
  headingClass: string;
  palette: Swatch[];
  paletteNote: string;
  type: { heading: string; text: string; note: string };
  strengths: string[];
  risks: string[];
}

export const directions: Record<DirectionId, Direction> = {
  a: {
    id: 'a',
    name: 'The Yard',
    idea: 'Chillies drying on open ground, seen from above.',
    summary:
      'Large red fields run to the edge of the screen. Ivory paths divide them and carry the words. The opening photograph splits into five plots, one for each variety.',
    views: [
      { view: 'a-open', caption: 'The opening. One photograph will fill this screen. The five tones stand in for it.' },
      { view: 'a-split', caption: 'After one scroll. The paths open and each plot shows its variety and price range.' },
    ],
    full: { href: '/brand/directions/hero/a', label: 'Scroll the opening yourself' },
    logo: {
      name: 'The letter గ',
      Mark: GaMark,
      why: 'గ is the first letter of గుంటూరు. Its body is drawn as two chillies hanging from one stem, and the top stroke is the stem.',
      stencil: 'It has no closed holes, so it cuts straight into a sack stencil.',
    },
    wordmarkClass: 'font-serif font-normal tracking-[-0.025em]',
    headingClass: 'font-serif font-light tracking-[-0.02em]',
    palette: [
      { name: 'Chilli and its five variety tones', hex: '#8F1D18', share: 58, use: 'Fields, plots, main button' },
      { name: 'Husk', hex: '#EFE8DA', share: 24, use: 'Paths and light sections' },
      { name: 'Oxblood', hex: '#43100F', share: 8, use: 'Footer and deep fields' },
      { name: 'Paper', hex: '#FAF7F0', share: 6, use: 'Price board and forms' },
      { name: 'Soil', hex: '#231C19', share: 4, use: 'Text' },
    ],
    paletteNote: 'Red covers more than half of the screen. The neighbouring tones are close, so every plot is also named.',
    type: {
      heading: 'Newsreader, light',
      text: 'Anek Telugu, one family for English and Telugu',
      note: 'The figures narrow to 80% width, so a full price range fits a phone at 28px.',
    },
    strengths: [
      'You would know it with the logo covered. The plots and paths are the identity.',
      'It comes from how chillies are dried around Guntur, so it means something to people who know the place.',
      'The same grid works for a sack, a carton, a trade stand and a price board.',
    ],
    risks: [
      'It needs one strong photograph of a yard from above, about 3,000px wide or more.',
      'On a phone, prices appear after the first scroll. The Prices link and button must stay on the first screen.',
    ],
  },
  b: {
    id: 'b',
    name: 'The Commission Ledger',
    idea: "A commission agent's account book, open at today's page.",
    summary:
      "A red cloth spine, then ruled pages. The first thing a visitor meets is the day's rate table, with a lot tag beside it. Photographs are few and small.",
    views: [{ view: 'b', caption: 'The rate table is the hero. On a phone the first rates show without scrolling.' }],
    full: { href: '/brand/directions/hero/b', label: 'Open this page full size' },
    logo: {
      name: 'The plot',
      Mark: PlotMark,
      why: 'A square plot with one path across it. The path is the outline of a chilli, so the chilli is the ground left empty.',
      stencil: 'The path stays joined at both ends, so the two halves cut cleanly.',
    },
    wordmarkClass: 'font-slab font-normal tracking-[-0.03em]',
    headingClass: 'font-slab font-normal tracking-[-0.025em]',
    palette: [
      { name: 'Paper', hex: '#FAF7F0', share: 70, use: 'Pages' },
      { name: 'Chilli', hex: '#8F1D18', share: 12, use: 'Spine and Deluxe prices' },
      { name: 'Husk', hex: '#EFE8DA', share: 8, use: 'Lot tags' },
      { name: 'Soil', hex: '#231C19', share: 7, use: 'Text and main button' },
      { name: 'Copper', hex: '#A5623A', share: 3, use: 'Column rules only' },
    ],
    paletteNote: 'Ivory leads. Red is held to the spine and the top price in each row.',
    type: {
      heading: 'Besley, a Clarendon used on old printed forms',
      text: 'Anek Telugu, set narrow for tables',
      note: 'Besley has no Telugu, so Telugu headings would switch to Anek Telugu.',
    },
    strengths: [
      'It is the quickest for a farmer or trader. The rates are on the first screen.',
      'It is the least dependent on photography.',
      'Tables, tags and rules suit contracts, invoices and quotations.',
    ],
    risks: [
      'It is the quietest at a distance. A sack or a trade stand needs more colour than this gives.',
      'Ivory with a serif is common on food and craft sites. The spine and tags have to work hard.',
    ],
  },
  c: {
    id: 'c',
    name: 'The Cross-section',
    idea: 'One chilli, cut open, larger than the screen.',
    summary:
      'Dark ground and one enormous pod. Skin, rib and seed become the diagram that explains colour and heat. Type is wide and light.',
    views: [{ view: 'c', caption: 'The drawing stands in for a macro photograph and marks where the callouts will sit.' }],
    full: { href: '/brand/directions/hero/c', label: 'Open this page full size' },
    logo: {
      name: 'The calyx',
      Mark: CalyxMark,
      why: 'The five-pointed crown of a chilli seen from above. The long point is the stem, and it reads as north on a compass.',
      stencil: 'The centre would drop out of a stencil, so the sack version needs a bridge, shown here.',
    },
    wordmarkClass: 'font-sans font-medium tracking-[-0.03em] [font-stretch:120%]',
    headingClass: 'font-sans font-[250] tracking-[-0.03em] [font-stretch:125%]',
    palette: [
      { name: 'Soil', hex: '#231C19', share: 48, use: 'Ground' },
      { name: 'Chilli', hex: '#8F1D18', share: 14, use: 'Skin' },
      { name: 'Oxblood', hex: '#43100F', share: 22, use: 'Inside of the pod' },
      { name: 'Husk', hex: '#EFE8DA', share: 10, use: 'Text and seeds' },
      { name: 'Jute', hex: '#B39A78', share: 6, use: 'Second text and rib' },
    ],
    paletteNote: 'Soil and oxblood never touch. The skin always sits between them.',
    type: {
      heading: 'Anek Telugu, wide and light',
      text: 'Anek Telugu, normal width',
      note: 'One family does everything, so Telugu headings match the English ones exactly.',
    },
    strengths: [
      'It explains quality well. Heat and colour are shown on the part of the chilli they come from.',
      'It has the most drama on a large screen.',
    ],
    risks: [
      'It needs five macro photographs of a high standard, one for each variety.',
      'Dark pages are harder to read outdoors in sunlight, where farmers check rates.',
      'It is about chillies, not about Guntur. A company anywhere could use it.',
      'The calyx symbol can be mistaken for a pen nib, mostly at small sizes.',
    ],
  },
};

/** Keeps "Cross-section" on one line in large headings (word joiner after the hyphen). */
export const unbroken = (name: string) => name.replaceAll('-', '-\u2060');

export const directionIds: DirectionId[] = ['a', 'b', 'c'];
