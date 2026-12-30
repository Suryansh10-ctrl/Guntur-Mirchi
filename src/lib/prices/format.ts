export const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Reads the date as written, with no time zone shift. */
export function dateParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || m > 12 || !d) throw new Error(`Not a market date: "${iso}"`);
  return { y, m, d, month: months[m - 1]! };
}

/** Indian digit grouping: 125000 becomes ₹1,25,000. */
export function rupees(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

/** 28 December 2026 */
export function longDate(iso: string): string {
  const { y, month, d } = dateParts(iso);
  return `${d} ${month} ${y}`;
}

/** 28 Dec 2026 */
export function marketDate(iso: string): string {
  const { y, month, d } = dateParts(iso);
  return `${d} ${month.slice(0, 3)} ${y}`;
}

/** 28 Dec. Only where the year is already on screen. */
export function shortDate(iso: string): string {
  const { month, d } = dateParts(iso);
  return `${d} ${month.slice(0, 3)}`;
}

/** a, b and c */
export function joinWords(items: string[]): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
