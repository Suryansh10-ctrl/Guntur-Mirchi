/**
 * Published limits for dried chilli. Read from the source documents on 30 Dec 2026.
 * They are the rules of the trade, not a claim about our stock.
 */
export const sources = {
  fssai: {
    name: 'FSSAI, Food Products Standards, item 2.9.3, version 4 of 1 August 2025',
    href: 'https://www.fssai.gov.in/upload/uploadfiles/files/Chapter%202_9_Salt_Spices_Condiments%20and%20related%20products.pdf',
  },
  agmark: {
    name: 'Agmark, Schedule IV, Dry Chillies and Capsicums',
    href: 'https://wdra.gov.in/documents/d/wdra/chillies_agmark',
  },
  cbi: {
    name: 'CBI, Exporting dried chillies to Europe, updated 17 February 2025',
    href: 'https://www.cbi.eu/node/7164',
  },
  spicesBoard: {
    name: 'Spices Board, Circular 19/2020 of 31 December 2020',
    href: 'https://indianspices.com/sites/default/files/Mandatory_Tests.pdf',
  },
  customs: {
    name: 'Spices Board, ITC HS codes',
    href: 'https://indianspices.com/node/117.html',
  },
} as const;

/**
 * The most that is allowed, in percent by weight. Agmark sets organic and
 * inorganic foreign matter apart (0.75 and 0.10, 0.50 and none). They are added here.
 */
export const wholeLimits = [
  { name: 'Moisture', fssai: '11.0', standard: '11.0', special: '10.0' },
  { name: 'Unripe and marked pods', fssai: '2.0', standard: '2.0', special: '1.0' },
  { name: 'Broken pods, seed and fragments', fssai: '5.0', standard: '5.0', special: '3.0' },
  { name: 'Stems, chaff, dust and stones', fssai: '1.0', standard: '0.85', special: '0.50' },
  { name: 'Insect damage', fssai: '1.0', standard: '0.50', special: '0.20' },
  { name: 'Total ash, dry basis', fssai: '8.0', standard: '7.0', special: '6.0' },
  { name: 'Ash insoluble in acid, dry basis', fssai: '1.3', standard: '1.3', special: '1.2' },
] as const;

export const powderLimits = [
  { name: 'Moisture', limit: '11.0% at most' },
  { name: 'Total ash, dry basis', limit: '8.0% at most' },
  { name: 'Ash insoluble in acid, dry basis', limit: '1.3% at most' },
  { name: 'Crude fibre', limit: '30.0% at most' },
  { name: 'Non-volatile ether extract, dry basis', limit: '12.0% at least' },
  { name: 'Added edible oil', limit: '2.0% at most, and declared on the label' },
] as const;

/** Micrograms per kilogram, for dried chilli entering the European Union. */
export const aflatoxinEu = { b1: 5, total: 10 };

export const customsCodes = { whole: '0904 21 10', powder: '0904 22 11', crushed: '0904 22' };
