/** Dates and times in India, whatever the server or the visitor's phone is set to. */

const dayParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const timeParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** 2026-12-30 */
export const indiaDate = (at: Date | string) => dayParts.format(new Date(at));

/** 11:40 am */
export function indiaTime(at: Date | string): string {
  const [hour = 0, minute = 0] = timeParts.format(new Date(at)).split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;

export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);

export const addDays = (iso: string, days: number) =>
  new Date((dayNumber(iso) + days) * 86_400_000).toISOString().slice(0, 10);
