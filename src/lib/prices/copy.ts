import type { Change } from './board';
import { dateParts, joinWords, longDate, marketDate, rupees, shortDate } from './format';
import type { Bags, Grade, Sentiment } from './types';

/**
 * Every word on the price board, in English and Telugu.
 * The Telugu still has to be read by a native speaker: see CONTENT-TODO.md.
 */
export type Lang = 'en' | 'te';
export type Unit = 'quintal' | 'kg';

/** Prices are kept per quintal. One quintal is 100 kg. */
export function price(value: number, unit: Unit = 'quintal'): string {
  if (unit === 'quintal') return rupees(value);
  const perKg = value / 100;
  return `₹${perKg.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(perKg) ? 0 : 2 })}`;
}

/** Keeps a time together on one line. */
const fixed = (text: string) => text.replace(/ /g, '\u00a0');

const english = {
  lang: 'en' as Lang,
  format: { joinWords, rupees, longDate, marketDate, shortDate },
  names: {
    'teja-s17': 'Teja S17',
    '334-sannam': '334 Sannam',
    '341': '341',
    byadgi: 'Byadgi',
    'devanur-deluxe': 'Devanur Deluxe',
    armoor: 'Armoor',
    'no-5': 'No 5',
    'teja-fatki': 'Teja fatki',
    '334-fatki': '334 fatki',
    'seed-variety': 'Seed variety fatki',
  } as Record<string, string>,
  grades: { Medium: 'Medium', 'Medium Best': 'Medium Best', Best: 'Best', Deluxe: 'Deluxe' } as Record<Grade, string>,
  ratesOf: 'Rates of',
  range: (low: string, high: string) => `${low} to ${high}`,
  /** The same words when the two prices are set apart. */
  beforeHigh: 'to',
  afterLow: '',
  change(change: Change, unit: Unit = 'quintal'): string {
    if (change.kind === 'same') return `Same since ${shortDate(change.since)}`;
    if (change.kind === 'mixed') return 'Up and down by grade';
    const [least, most] = [price(change.least, unit), price(change.most, unit)];
    return `${change.kind === 'up' ? 'Up' : 'Down'} ${least === most ? most : `${least} to ${most}`}`;
  },
  move: (move: number, unit: Unit) =>
    move === 0 ? 'Same' : `${move > 0 ? 'Up' : 'Down'} ${price(Math.abs(move), unit)}`,
  perUnit: { quintal: '₹ per quintal, which is 100 kg', kg: '₹ per kg' } as Record<Unit, string>,
  unitName: { quintal: 'Per quintal', kg: 'Per kg' } as Record<Unit, string>,
  arrivals: 'Arrivals',
  bags(bags: Bags): string {
    const kinds = { new: 'new arrivals', cold: 'cold storage', any: '' };
    return bags
      .map((b) => {
        const kind = kinds[b.kind];
        if (!b.bags) return b.kind === 'cold' ? 'none from cold storage' : `no ${kind || 'arrivals'}`;
        return `${b.bags.toLocaleString('en-IN')} bags${kind ? `, ${kind}` : ''}`;
      })
      .join('; ')
      .replace(/^n/, 'N');
  },
  notRecorded: 'Not recorded',
  market: 'Market',
  sentiment: { Firm: 'Firm', Steady: 'Steady', Weak: 'Weak' } as Record<Sentiment, string>,
  onSheet: 'On the sheet',
  source: 'Source',
  sourceName: 'Guntur Mirchi daily rate sheet',
  variety: 'Variety',
  minimum: 'Minimum',
  maximum: 'Maximum',
  changeHead: 'Change',
  trend: 'Three months',
  whole: 'Whole chilli',
  stems: 'With stem and stemless, mixed',
  fatki: 'Fatki',
  notQuoted: 'Not quoted',
  lastQuoted: (date: string) => `Last price ${marketDate(date)}`,
  mainLines: 'Main varieties',
  otherLines: 'Other lines',
  history: 'Price history',
  askQuote: 'Request a quote',
  openRow: (name: string) => `${name}: grades and forms`,
  minNote: 'Minimum is the Medium grade. Maximum is Deluxe, or Best for fatki.',
  terms: 'Basic farmer prices, 40 kg gunny bag. Hamali, cartage, cess, commission and GST extra.',
  updated: (date: string, time: string) => `Updated ${marketDate(date)}, ${fixed(`${time} IST`)}`,
  today: 'These are today’s rates.',
  recent: 'These are the latest rates on the sheet.',
  stale: (date: string, days: number) => `Last published ${marketDate(date)}, ${days} days ago.`,
  checked: (date: string, time: string) => `Sheet checked ${marketDate(date)}, ${fixed(`${time} IST`)}.`,
  checking: 'Checking for newer rates.',
  offline: (date: string, time: string) =>
    `We could not reach the rate sheet. This is the board we saved on ${marketDate(date)}, ${fixed(`${time} IST`)}.`,
  closed: 'The market is closed.',
  chooseDate: 'Choose a date',
  opening: (date: string) => `Opening ${marketDate(date)}`,
  weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  noRateDays: 'Struck-out days have no rate on the sheet.',
  previousDay: 'Previous market day',
  nextDay: 'Next market day',
  sample: 'Sample data. These are not real prices.',
  getRates: 'Get rates on WhatsApp',
  getRatesText: 'Please send me the latest Guntur chilli rates.',
  share: 'Share on WhatsApp',
  picture: 'Save as a picture',
  csv: 'Download CSV',
  print: 'Print',
  corrected: (written: string, date: string) => `The sheet has this day as ${written}. We read it as ${longDate(date)}.`,
  seeLatest: 'See the latest rates',
  middle: 'Middle',
  date: 'Date',
  periodTitle: { week: 'Last week', month: 'Last month', quarter: 'Last three months', year: 'Last year' },
  period: { week: '1 week', month: '1 month', quarter: '3 months', year: '1 year' },
  gaps: 'The band runs from the minimum to the maximum. The line is the middle. Gaps are days with no rate on the sheet.',
  asTable: 'Show these prices as a table',
  noPeriod: 'No price for this line in this period.',
  peak: (high: string, highDate: string, low: string, lowDate: string) =>
    `Highest ${high} on ${highDate}. Lowest ${low} on ${lowDate}.`,
};
export type Copy = typeof english;

const monthsTe = [
  'జనవరి',
  'ఫిబ్రవరి',
  'మార్చి',
  'ఏప్రిల్',
  'మే',
  'జూన్',
  'జూలై',
  'ఆగస్టు',
  'సెప్టెంబర్',
  'అక్టోబర్',
  'నవంబర్',
  'డిసెంబర్',
];
const longTe = (iso: string) => {
  const { y, m, d } = dateParts(iso);
  return `${d} ${monthsTe[m - 1]} ${y}`;
};
const shortTe = (iso: string) => {
  const { m, d } = dateParts(iso);
  return `${d} ${monthsTe[m - 1]}`;
};
function timeTe(time: string) {
  const [clock = '', half] = time.split(' ');
  const hour = Number(clock.split(':')[0]) % 12;
  if (half === 'am') return `ఉదయం ${clock}`;
  return `${hour < 4 ? 'మధ్యాహ్నం' : hour < 7 ? 'సాయంత్రం' : 'రాత్రి'} ${clock}`;
}

const telugu: Copy = {
  lang: 'te',
  format: { joinWords: (items) => items.join(', '), rupees, longDate: longTe, marketDate: longTe, shortDate: shortTe },
  names: {
    'teja-s17': 'తేజ S17',
    '334-sannam': '334 సన్నం',
    '341': '341',
    byadgi: 'బ్యాడిగి',
    'devanur-deluxe': 'దేవనూరు డీలక్స్',
    armoor: 'ఆర్మూర్',
    'no-5': 'నం. 5',
    'teja-fatki': 'తేజ తాలు',
    '334-fatki': '334 తాలు',
    'seed-variety': 'సీడ్ రకం తాలు',
  },
  grades: { Medium: 'మీడియం', 'Medium Best': 'మీడియం బెస్ట్', Best: 'బెస్ట్', Deluxe: 'డీలక్స్' },
  ratesOf: 'మిర్చి ధరలు,',
  range: (low, high) => `${low} నుంచి ${high}`,
  beforeHigh: '',
  afterLow: 'నుంచి',
  change(change, unit = 'quintal') {
    if (change.kind === 'same') return `${shortTe(change.since)} నుంచి మార్పు లేదు`;
    if (change.kind === 'mixed') return 'గ్రేడ్‌ను బట్టి మారింది';
    const [least, most] = [price(change.least, unit), price(change.most, unit)];
    return `${least === most ? most : `${least} నుంచి ${most}`} ${change.kind === 'up' ? 'పెరిగింది' : 'తగ్గింది'}`;
  },
  move: (move, unit) =>
    move === 0 ? 'మార్పు లేదు' : `${price(Math.abs(move), unit)} ${move > 0 ? 'పెరిగింది' : 'తగ్గింది'}`,
  perUnit: { quintal: 'క్వింటాల్‌కు (100 కిలోలు) ₹', kg: 'కిలోకు ₹' },
  unitName: { quintal: 'క్వింటాల్‌కు', kg: 'కిలోకు' },
  arrivals: 'వచ్చిన సరుకు',
  bags(bags) {
    const kinds = { new: 'కొత్త సరుకు', cold: 'కోల్డ్ స్టోరేజీ', any: '' };
    return bags
      .map((b) => {
        const kind = kinds[b.kind];
        if (!b.bags) return `${kind ? `${kind}: ` : ''}సరుకు రాలేదు`;
        return `${b.bags.toLocaleString('en-IN')} బస్తాలు${kind ? `, ${kind}` : ''}`;
      })
      .join('; ');
  },
  notRecorded: 'నమోదు కాలేదు',
  market: 'మార్కెట్',
  sentiment: { Firm: 'బలంగా ఉంది', Steady: 'నిలకడగా ఉంది', Weak: 'మందకొడిగా ఉంది' },
  onSheet: 'షీట్‌లో',
  source: 'ఆధారం',
  sourceName: 'గుంటూరు మిర్చి రోజువారీ ధరల షీట్',
  variety: 'రకం',
  minimum: 'కనిష్ఠ ధర',
  maximum: 'గరిష్ఠ ధర',
  changeHead: 'మార్పు',
  trend: 'మూడు నెలలు',
  whole: 'మిర్చి కాయ',
  stems: 'తొడిమ ఉన్నవి, లేనివి కలిపి',
  fatki: 'తాలు',
  notQuoted: 'ధర లేదు',
  lastQuoted: (date) => `చివరి ధర ${longTe(date)}`,
  mainLines: 'ప్రధాన రకాలు',
  otherLines: 'ఇతర రకాలు',
  history: 'ధరల చరిత్ర',
  askQuote: 'కొటేషన్ అడగండి',
  openRow: (name) => `${name}: గ్రేడ్‌ల ధరలు`,
  minNote: 'కనిష్ఠ ధర మీడియం గ్రేడ్‌ది. గరిష్ఠ ధర డీలక్స్‌ది, తాలుకు బెస్ట్‌ది.',
  terms: 'ఇవి రైతు ప్రాథమిక ధరలు, 40 కిలోల గోనె సంచి. హమాలీ, కార్టేజీ, సెస్, కమిషన్, GST అదనం.',
  updated: (date, time) => `${longTe(date)}, ${timeTe(time)}కు నవీకరించాం (IST)`,
  today: 'ఇవి ఈ రోజు ధరలు.',
  recent: 'ఇవి షీట్‌లోని తాజా ధరలు.',
  stale: (date, days) => `చివరిసారి ప్రచురించింది ${longTe(date)}, ${days} రోజుల క్రితం.`,
  checked: (date, time) => `షీట్‌ను ${longTe(date)}, ${timeTe(time)}కు చూశాం (IST).`,
  checking: 'కొత్త ధరల కోసం చూస్తున్నాం.',
  offline: (date, time) => `ధరల షీట్‌ను చేరలేకపోయాం. ఇది ${longTe(date)}, ${timeTe(time)}కు భద్రపరిచిన బోర్డు (IST).`,
  closed: 'మార్కెట్ మూసి ఉంది.',
  chooseDate: 'తేదీ ఎంచుకోండి',
  opening: (date) => `${longTe(date)} తెరుస్తున్నాం`,
  weekdays: ['సో', 'మం', 'బు', 'గు', 'శు', 'శ', 'ఆ'],
  noRateDays: 'కొట్టివేసిన తేదీలకు షీట్‌లో ధర లేదు.',
  previousDay: 'ముందటి మార్కెట్ రోజు',
  nextDay: 'తర్వాతి మార్కెట్ రోజు',
  sample: 'నమూనా డేటా. ఇవి నిజమైన ధరలు కావు.',
  getRates: 'వాట్సాప్‌లో ధరలు పొందండి',
  getRatesText: 'దయచేసి తాజా గుంటూరు మిర్చి ధరలు పంపండి.',
  share: 'వాట్సాప్‌లో పంచుకోండి',
  picture: 'చిత్రం డౌన్‌లోడ్',
  csv: 'CSV డౌన్‌లోడ్',
  print: 'ప్రింట్',
  corrected: (written, date) => `షీట్‌లో ఈ తేదీ ${written} అని ఉంది. మేము దీన్ని ${longTe(date)}గా తీసుకున్నాం.`,
  seeLatest: 'తాజా ధరలు చూడండి',
  middle: 'మధ్య ధర',
  date: 'తేదీ',
  periodTitle: { week: 'గత వారం', month: 'గత నెల', quarter: 'గత మూడు నెలలు', year: 'గత సంవత్సరం' },
  period: { week: '1 వారం', month: '1 నెల', quarter: '3 నెలలు', year: '1 సంవత్సరం' },
  gaps: 'పట్టీ కనిష్ఠ ధర నుంచి గరిష్ఠ ధర వరకు ఉంటుంది. గీత మధ్య ధర. ఖాళీలు షీట్‌లో ధర లేని రోజులు.',
  asTable: 'ఈ ధరలను పట్టికగా చూపించండి',
  noPeriod: 'ఈ కాలంలో ఈ రకానికి ధర లేదు.',
  peak: (high, highDate, low, lowDate) => `అత్యధికం ${highDate}న ${high}. అత్యల్పం ${lowDate}న ${low}.`,
};

export const copy: Record<Lang, Copy> = { en: english, te: telugu };
