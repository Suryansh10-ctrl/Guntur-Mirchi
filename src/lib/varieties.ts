export type VarietyId = 'teja-s17' | '334-sannam' | '341' | 'byadgi' | 'devanur-deluxe';

/**
 * Facts as stated on the current site. A null is an open item in CONTENT-TODO.md.
 * Heat and colour are the usual ranges for the variety, not a test of one lot.
 */
export interface Variety {
  id: VarietyId;
  name: string;
  tone: string;
  /** Scoville heat units, lowest and highest. */
  shu: [low: number, high: number];
  heat: string;
  /** ASTA colour units, lowest and highest. */
  colourRange: [low: number, high: number];
  colour: string;
  /** One line that says what sets it apart. */
  inShort: string;
  description: string;
  colourWord: string;
  skin: string;
  grownIn: string;
  crushed: string | null;
  types: string[];
  forms: string;
  packing: string;
  bestFor: string;
}

export const soldAs = ['With stem', 'Stemless', 'Crushed flakes', 'Powder'] as const;

const shared = { forms: 'With stem, stemless, crushed flakes and powder', packing: 'Jute or PP bag, sun dried' };

const range = (low: number, high: number) => `${low.toLocaleString('en-IN')} to ${high.toLocaleString('en-IN')}`;

function variety(v: Omit<Variety, 'heat' | 'colour' | keyof typeof shared>): Variety {
  return { ...v, ...shared, heat: `${range(...v.shu)} SHU`, colour: `${range(...v.colourRange)} ASTA` };
}

export const varieties: Variety[] = [
  variety({
    id: 'teja-s17',
    name: 'Teja S17',
    tone: 'bg-tone-teja',
    shu: [65_000, 85_000],
    colourRange: [50, 70],
    inShort: 'The hottest of the five',
    description:
      'Thin skin, bright red, and well above the other four in heat. It is grown mostly in southern India. Many foreign buyers know it simply as S17. Choose it when heat matters more than colour.',
    colourWord: 'Bright red',
    skin: 'Thin',
    grownIn: 'Southern India',
    crushed: null,
    types: [],
    bestFor: 'Soups, stir-fries, stews and spice blends',
  }),
  variety({
    id: '334-sannam',
    name: '334 Sannam',
    tone: 'bg-tone-334',
    shu: [35_000, 40_000],
    colourRange: [30, 35],
    inShort: 'The one with Guntur in its registered name',
    description:
      'Also sold as S4 and as Guntur Sannam. The skin is thick and red, and the chilli stays red and hot when crushed. It has the narrowest range of heat of the five, and the lowest colour value.',
    colourWord: 'Bright red',
    skin: 'Thick',
    grownIn: 'Guntur, Khammam and Prakasam districts',
    crushed: 'Thick, red and hot',
    types: ['S4'],
    bestFor: 'Chilli powder',
  }),
  variety({
    id: '341',
    name: '341',
    tone: 'bg-tone-341',
    shu: [25_000, 50_000],
    colourRange: [90, 100],
    inShort: 'Dark colour with middling heat',
    description:
      'Dark red with a thin skin. Masala and chilli powder companies buy it. Crushed, it is dark red and less spicy.',
    colourWord: 'Dark red',
    skin: 'Thin',
    grownIn: 'Guntur district',
    crushed: 'Dark red, less hot',
    types: [],
    bestFor: 'Masala and chilli powder',
  }),
  variety({
    id: 'byadgi',
    name: 'Byadgi',
    tone: 'bg-tone-byadgi',
    shu: [15_000, 30_000],
    colourRange: [100, 140],
    inShort: 'Bought for its colour, not its heat',
    description:
      'Longer than the others, wrinkled and mild. It goes to kitchens that want a red dish without much heat, and to factories that extract the colour.',
    colourWord: 'Bright red',
    skin: 'Thin, wrinkled',
    grownIn: 'Guntur, Kurnool, Prakasam and Karnataka',
    crushed: null,
    types: ['355', '668', 'Syngenta', 'Kaddi', 'Dabbi'],
    bestFor: 'Colour extraction and mild cooking',
  }),
  variety({
    id: 'devanur-deluxe',
    name: 'Devanur Deluxe',
    tone: 'bg-tone-devanur',
    shu: [25_000, 35_000],
    colourRange: [90, 180],
    inShort: 'Long, dark, and fewer seeds',
    description:
      'Traders call it DD. It is long, dark red and half wrinkled, with fewer seeds than the others. Its colour varies more than any other variety here, so ask for the figure of the lot you are buying.',
    colourWord: 'Dark red',
    skin: 'Semi-wrinkled',
    grownIn: 'Kurnool, Telangana and Andhra Pradesh',
    crushed: 'Thick, red and hot',
    types: ['DD'],
    bestFor: 'Chilli powder',
  }),
];

export const varietyTone: Record<string, string> = Object.fromEntries(varieties.map((v) => [v.id, v.tone]));

export const varietyBy = (id: string) => varieties.find((v) => v.id === id);

/** The chart is laid out on these scales everywhere, so a bar always means the same thing. */
export const heatScale = { top: 90_000, ticks: [0, 30_000, 60_000, 90_000] };
export const colourScale = { top: 200, ticks: [0, 50, 100, 150, 200] };
