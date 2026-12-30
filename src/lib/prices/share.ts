import type { Board } from './board';
import { type Copy, copy, price, type Unit } from './copy';

/** Works offline and on any phone: plain text, one line per variety. */
export function shareText(board: Board, address: string, words: Copy = copy.en, unit: Unit = 'quintal'): string {
  const lines = [...board.main, ...board.others].map((l) => {
    const change = l.change ? words.change(l.change, unit) : '';
    return `${words.names[l.id] ?? l.name}: ${words.range(price(l.low, unit), price(l.high, unit))}${change ? ` (${change})` : ''}`;
  });
  return [
    `${words.ratesOf} ${words.format.longDate(board.marketDate)}`,
    words.perUnit[unit],
    '',
    ...lines,
    '',
    words.terms,
    `${address}/prices/${board.marketDate}`,
  ].join('\n');
}

const cell = (value: string | number | null) => {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function boardCsv(board: Board): string {
  const rows = [...board.main, ...board.others].flatMap((line) =>
    line.grades.map((g) => [
      board.marketDate,
      line.name,
      /fatki/i.test(line.id) || line.id === 'seed-variety' ? 'Fatki' : 'Not stated',
      g.grade,
      g.price,
      g.move,
    ]),
  );
  return [
    ['Market date', 'Variety', 'Form', 'Grade', 'Rupees per quintal (100 kg)', 'Change since previous market day'],
    ...rows,
    [],
    [copy.en.terms],
  ]
    .map((row) => row.map(cell).join(','))
    .join('\r\n');
}
