import { describe, expect, it } from 'vitest';
import { readBags, readSentiment, saysClosed } from '@/lib/prices/words';

describe('arrivals', () => {
  it('reads clear numbers', () => {
    expect(readBags('50,000 New Arrivals')).toEqual([{ kind: 'new', bags: 50000 }]);
  });

  it('leaves unclear numbers as the sheet wrote them', () => {
    for (const text of ['70,0000 Arrivals', '50.000 bags', 'Balance stock']) expect(readBags(text)).toBeNull();
  });
});

describe('market comments', () => {
  it('reads one clear direction', () => {
    expect(readSentiment('Market Steady')).toBe('Steady');
    expect(readSentiment('Market Slow')).toBe('Weak');
  });

  it('does not read a lock-down as a falling market', () => {
    expect(readSentiment('Guntur Lock-Down Until 3rd May')).toBeNull();
    expect(readSentiment('Lockdown')).toBeNull();
    expect(saysClosed('Guntur Lock-Down Until 3rd May')).toBe(true);
  });
});
