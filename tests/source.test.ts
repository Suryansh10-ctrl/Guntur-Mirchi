import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
// Outside Next.js there is no cache: every call reads the sheet, and a failure reaches the fallback.
vi.mock('next/cache', () => ({ unstable_cache: (read: unknown) => read }));
vi.mock('react', async (original) => ({ ...(await original<object>()), cache: (read: unknown) => read }));

const tab = (name: string) => readFileSync(`content/prices/archive/${name}.csv`, 'utf8');
const sheet: Record<string, string> = {
  'Consolidated Prices': tab('prices'),
  'Daily Snapshot': tab('arrivals'),
  'Fatki Table': tab('fatki'),
};
const answer = (change: (name: string, text: string) => Response) =>
  vi.stubGlobal('fetch', async (url: string) => {
    const name = new URL(url).searchParams.get('sheet')!;
    return change(name, sheet[name]!);
  });

beforeEach(() => {
  vi.resetModules();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.unstubAllGlobals());

const read = async () => (await import('@/lib/prices/source')).priceBook();

describe('where prices come from', () => {
  it('uses the sheet when it answers', async () => {
    answer((_, text) => new Response(text));
    const book = await read();
    expect(book.connected).toBe(true);
    expect(book.days.at(-1)?.marketDate).toBe('2026-12-28');
  });

  it('uses the saved copy, with its own date, when the sheet fails', async () => {
    for (const fail of [
      () => new Response('', { status: 500 }),
      // Google answers 200 with the first tab when a tab has been renamed.
      () => new Response(sheet['Daily Snapshot']),
      () => new Response('<html>Sign in</html>'),
    ]) {
      vi.resetModules();
      answer(fail);
      vi.useFakeTimers({ now: new Date('2026-12-31T06:00:00Z'), toFake: ['Date'] });
      const book = await read();
      vi.useRealTimers();
      expect(book.connected).toBe(false);
      expect(book.readAt).toBe('2026-12-30T14:07:00+05:30');
      expect(book.days).toHaveLength(1317);
    }
  });

  it('reports a closed market only when the note is newer than the last rates', async () => {
    const { closureAfter, priceBook } = await import('@/lib/prices/source');
    answer((_, text) => new Response(text));
    const book = await priceBook();
    expect(closureAfter(book)).toBeNull();
    const holiday = { ...book.quiet.find((d) => d.closed)!, marketDate: '2026-12-29', note: 'Market closed', arrivals: null };
    expect(closureAfter({ ...book, quiet: [...book.quiet, holiday] })).toBe('Market closed');
  });
});
