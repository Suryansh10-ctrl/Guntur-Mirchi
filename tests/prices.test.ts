import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { boardAt, changeWords, niceTicks, recentUpdates, scaleFor, seriesUntil, updateFor } from '@/lib/prices/board';
import { bandPath, dateTicks, middlePath, nearest, pointsFor, runsOf } from '@/lib/prices/chart';
import { daysBetween, indiaDate, indiaTime } from '@/lib/prices/clock';
import { copy, price } from '@/lib/prices/copy';
import { joinWords, longDate, marketDate, rupees, shortDate } from '@/lib/prices/format';
import { parseCsv, readSheet, sheetDate } from '@/lib/prices/sheet';
import { boardCsv, shareText } from '@/lib/prices/share';
import { marketDaySchema, priceRowSchema } from '@/lib/prices/types';

const tab = (name: string) => readFileSync(`content/prices/archive/${name}.csv`, 'utf8');
const tabs = { prices: tab('prices'), arrivals: tab('arrivals'), fatki: tab('fatki') };
const { days, quiet } = readSheet(tabs);
const at = (date: string) => boardAt(days, days.findIndex((d) => d.marketDate === date));
const line = (date: string, id: string) => {
  const board = at(date);
  return [...board.main, ...board.others].find((l) => l.id === id)!;
};

describe('reading the rate sheet', () => {
  it('reads every market day once, in date order', () => {
    expect(days).toHaveLength(1317);
    const dates = days.map((d) => d.marketDate);
    expect(new Set(dates).size).toBe(dates.length);
    expect(dates).toEqual([...dates].sort());
    expect(dates[0]).toBe('2019-07-10');
    expect(dates.at(-1)).toBe('2026-12-28');
  });

  it('keeps the sheet’s own words and never invents a time', () => {
    const last = days.at(-1)!;
    expect(last).toMatchObject({ arrivals: '50,000 New Arrivals', note: 'Market Steady', publishedAt: null, isSample: false });
  });

  it('handles quotes, commas and line endings in CSV', () => {
    expect(parseCsv('a,"1,2","say ""hi"""\r\nb,,c')).toEqual([
      ['a', '1,2', 'say "hi"'],
      ['b', '', 'c'],
    ]);
  });

  it('refuses dates that do not exist', () => {
    expect(sheetDate('12/28/2026')).toBe('2026-12-28');
    expect(sheetDate('2/30/2026')).toBeNull();
    expect(sheetDate('28/12/2026')).toBeNull();
    expect(sheetDate('')).toBeNull();
  });

  it('leaves out empty and broken prices without losing the day', () => {
    const sheet = readSheet({ ...tabs, prices: `${tabs.prices.split('\n')[0]}\n1/2/2099,"10,000",x,,12000\n` });
    const day = sheet.days.find((d) => d.marketDate === '2099-01-02');
    expect(day?.rows.map((r) => [r.grade, r.min])).toEqual([
      ['Medium', 10000],
      ['Deluxe', 12000],
    ]);
    expect(day?.arrivals).toBeNull();
  });

  it('refuses a tab whose headings changed, so a wrong tab is never read as prices', () => {
    expect(() => readSheet({ ...tabs, prices: tabs.arrivals })).toThrow();
    // Google sends the first tab when a name is not found.
    expect(() => readSheet({ ...tabs, fatki: tabs.prices })).toThrow(/fatki/);
    expect(() => readSheet({ ...tabs, prices: tabs.prices.replace('Byadgi', 'Something') })).toThrow();
  });

  it('keeps days without rates, and knows which ones were closed', () => {
    expect(quiet).toHaveLength(100);
    expect(quiet.filter((d) => d.closed)).toHaveLength(84);
    expect(quiet.every((d) => d.rows.length === 0)).toBe(true);
  });

  it('reads a publish time when the team adds that column', () => {
    const [head, ...rest] = tabs.arrivals.trimEnd().split('\n');
    const arrivals = [`${head!.trim()},Published at`, ...rest].join('\n').replace(/^(12\/28\/2026.*?)\r?$/m, '$1,11:40 AM');
    const last = readSheet({ ...tabs, arrivals }).days.at(-1)!;
    expect(last.publishedAt && [indiaDate(last.publishedAt), indiaTime(last.publishedAt)]).toEqual(['2026-12-28', '11:40 am']);
  });

  it('corrects the one date that was typed with the wrong year, and says so', () => {
    const day = days.find((d) => d.marketDate === '2021-01-05');
    expect(day?.correctedFrom).toBe('1/5/2020');
    expect(days.filter((d) => d.correctedFrom)).toHaveLength(1);
  });

  it('rejects min above max, and a time with no time zone', () => {
    const row = { varietyId: 'teja-s17', form: null, grade: 'Best', min: 2, max: 1 };
    expect(priceRowSchema.safeParse(row).success).toBe(false);
    const day = days.at(-1)!;
    expect(marketDaySchema.safeParse({ ...day, publishedAt: '2026-12-28T11:40:00' }).success).toBe(false);
    expect(marketDaySchema.safeParse({ ...day, publishedAt: '2026-12-28T11:40:00+05:30' }).success).toBe(true);
  });
});

describe('the board', () => {
  it('shows the five varieties, then the other lines', () => {
    const board = boardAt(days);
    expect(board.main.map((l) => l.name)).toEqual(['Teja S17', '334 Sannam', '341', 'Byadgi', 'Devanur Deluxe']);
    expect(board.others.map((l) => l.id)).toEqual(['armoor', 'teja-fatki', '334-fatki', 'seed-variety']);
    expect(board.main[0]).toMatchObject({ low: 16000, high: 20000 });
  });

  it('compares with the previous market day, in words', () => {
    expect(changeWords(line('2026-12-28', 'teja-s17').change)).toBe('Same since 17 Dec');
    expect(changeWords(line('2026-12-28', 'armoor').change)).toBe('Same since 26 Nov');
    expect(changeWords(line('2026-12-17', 'teja-s17').change)).toBe('Down ₹500 to ₹1,000');
    expect(changeWords(line('2026-12-10', '334-sannam').change)).toBe('Up ₹1,000');
    expect(changeWords({ kind: 'mixed' })).toBe('Up and down by grade');
  });

  it('shows no comparison on the first day', () => {
    const first = boardAt(days, 0);
    expect(first.previousDate).toBeNull();
    expect(first.main.every((l) => l.change === null)).toBe(true);
    expect(changeWords(null)).toBeNull();
  });

  it('keeps every range inside the shared scale', () => {
    const { main } = boardAt(days);
    const scale = scaleFor(main);
    expect(scale.ticks).toEqual([16000, 20000, 24000, 28000]);
    expect(niceTicks(18000, 18000)).toHaveLength(2);
    expect(niceTicks(7500, 23000).length).toBeLessThanOrEqual(5);
    for (const l of main) {
      expect(scale.at(l.low)).toBeGreaterThanOrEqual(0);
      expect(scale.at(l.high)).toBeLessThanOrEqual(100);
    }
  });
});

describe('lines the sheet did not price', () => {
  it('are listed with their last price date, never with an old price', () => {
    const at = days.length - 1;
    const without = days.map((d, i) => (i === at ? { ...d, rows: d.rows.filter((r) => r.varietyId !== 'byadgi') } : d));
    const board = boardAt(without);
    expect(board.main.map((l) => l.id)).not.toContain('byadgi');
    expect(board.unquoted).toContainEqual({ id: 'byadgi', name: 'Byadgi', lastQuoted: '2026-12-24' });
  });

  it('are left out when the sheet has never had them', () => {
    expect(boardAt(days).unquoted.map((l) => l.id)).not.toContain('no-5');
  });
});

describe('the chart', () => {
  const series = seriesUntil(days);

  it('covers one year up to the last market day', () => {
    expect(series.dates.at(-1)).toBe('2026-12-28');
    expect(daysBetween(series.dates[0]!, '2026-12-28')).toBeLessThan(365);
    expect(Object.keys(series.lines)).not.toContain('no-5');
  });

  it('never joins across a day with no rate', () => {
    for (const span of [7, 30, 91, 365]) {
      const runs = runsOf(pointsFor(series, 'teja-s17', span));
      for (const run of runs) run.forEach((p, i) => i && expect(p.day).toBe(run[i - 1]!.day + 1));
      // One move, and so one separate stroke, for every run.
      expect(middlePath(runs, (v) => v).match(/M/g)).toHaveLength(runs.length);
      expect(bandPath(runs, (v) => v).match(/Z/g)).toHaveLength(runs.length);
    }
  });

  it('draws the exact prices', () => {
    const runs = runsOf([
      { date: '2026-01-01', day: 0, low: 10, high: 20 },
      { date: '2026-01-02', day: 1, low: 12, high: 24 },
      { date: '2026-01-05', day: 4, low: 8, high: 8 },
    ]);
    expect(runs.map((r) => r.length)).toEqual([2, 1]);
    expect(bandPath(runs, (v) => v)).toBe('M0 20H1L1 24H2L2 12H1L1 10H0ZM4 8H5L5 8H4Z');
    expect(middlePath(runs, (v) => v)).toBe('M0 15H1L1 18H2M4 8H5');
  });

  it('finds the closest market day and labels the dates', () => {
    const points = pointsFor(series, 'teja-s17', 7);
    expect(points[nearest(points, 7)]?.date).toBe('2026-12-28');
    expect(dateTicks('2026-12-28', 7).map((t) => t.label)).toEqual(['22 Dec', '23', '24', '25', '26', '27', '28']);
    expect(dateTicks('2026-12-28', 365).map((t) => t.label)).toContain('Jan 2026');
  });
});

describe('sharing and saving', () => {
  const board = boardAt(days);

  it('writes a message that stands on its own', () => {
    const text = shareText(board, 'https://gunturmirchi.in');
    expect(text).toContain('Rates of 28 December 2026\n₹ per quintal, which is 100 kg');
    expect(text).toContain('Teja S17: ₹16,000 to ₹20,000 (Same since 17 Dec)');
    expect(text).toContain('Hamali, cartage, cess, commission and GST extra.');
    expect(text).toMatch(/https:\/\/gunturmirchi\.in\/prices\/2026-12-28$/);
  });

  it('writes a spreadsheet that can be read back', () => {
    const rows = parseCsv(boardCsv(board));
    expect(rows[1]).toEqual(['2026-12-28', 'Teja S17', 'Not stated', 'Medium', '16000', '0']);
    const grades = [...board.main, ...board.others].flatMap((l) => l.grades);
    expect(rows.filter((row) => row[0] === '2026-12-28')).toHaveLength(grades.length);
  });
});

describe('per kg and Telugu', () => {
  it('divides by 100 and keeps the paise', () => {
    expect(price(20000, 'kg')).toBe('₹200');
    expect(price(16050, 'kg')).toBe('₹160.50');
    expect(copy.en.move(-1500, 'kg')).toBe('Down ₹15');
  });

  it('has Telugu for every English word, with no English left in the changes', () => {
    expect(Object.keys(copy.te).sort()).toEqual(Object.keys(copy.en).sort());
    expect(Object.keys(copy.te.names)).toEqual(Object.keys(copy.en.names));
    const change = line('2026-12-17', 'teja-s17').change!;
    expect(copy.te.change(change)).toMatch(/₹500.*₹1,000.*తగ్గింది/);
    expect(copy.te.change(change)).not.toMatch(/[a-z]/i);
    expect(copy.te.checked('2026-12-30', '2:31 pm')).toContain('30 డిసెంబర్ 2026, మధ్యాహ్నం 2:31');
  });

  it('never calls a price live, in any state', () => {
    const en = copy.en;
    const words = [en.today, en.recent, en.stale('2026-12-26', 4), en.offline('2026-12-30', '2:31 pm'), en.checking];
    expect(words.join(' ')).not.toMatch(/\blive\b|real.?time/i);
    expect(en.stale('2026-12-26', 4)).toMatch(/^Last published 26 Dec 2026/);
  });

  it('reads the clock in India', () => {
    expect(indiaDate(new Date('2026-12-29T19:00:00Z'))).toBe('2026-12-30');
    expect(indiaTime('2026-12-30T06:10:00Z')).toBe('11:40 am');
  });
});

describe('daily updates', () => {
  it('writes them from the numbers', () => {
    const [latest, ...moves] = recentUpdates(days);
    expect(latest).toEqual({
      marketDate: '2026-12-28',
      headline: 'All five varieties hold their price',
      text: 'No rate has moved since the last market day, 24 Dec. The last to move was Teja S17, on 17 Dec. On the sheet: 50,000 New Arrivals, Market Steady.',
    });
    expect(moves.map((m) => [m.marketDate, m.headline])).toEqual([
      ['2026-12-17', 'Teja S17 down ₹500 to ₹1,000'],
      ['2026-12-10', '334 Sannam up ₹1,000, four varieties down'],
      ['2026-11-26', 'Teja S17 and 334 Sannam down'],
    ]);
  });

  it('never uses the word "live"', () => {
    for (let i = days.length - 200; i < days.length; i++) {
      const update = updateFor(boardAt(days, i));
      expect(`${update.headline} ${update.text}`).not.toMatch(/\blive\b|undefined|null|NaN/i);
    }
  });
});

describe('formatting', () => {
  it('groups digits the Indian way', () => {
    expect(rupees(125000)).toBe('₹1,25,000');
    expect(rupees(16000)).toBe('₹16,000');
  });

  it('prints dates as written on the sheet', () => {
    expect(longDate('2026-12-28')).toBe('28 December 2026');
    expect(marketDate('2026-05-01')).toBe('1 May 2026');
    expect(shortDate('2026-12-01')).toBe('1 Dec');
    expect(() => marketDate('28/12/2026')).toThrow();
  });

  it('joins names', () => {
    expect(joinWords(['a'])).toBe('a');
    expect(joinWords(['a', 'b', 'c'])).toBe('a, b and c');
  });
});
