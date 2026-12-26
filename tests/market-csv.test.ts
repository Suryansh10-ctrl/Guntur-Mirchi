import { describe, it, expect } from 'vitest';
import {
  buildDuplicateKey,
  evaluateStaleness,
  parsePriceCsv,
  sanitizeCsvCell,
} from '@/lib/market/utils';

describe('parsePriceCsv', () => {
  it('validates clean CSV rows and computes duplicate keys', () => {
    const csv = [
      'tradingDate,varietySlug,varietyName,grade,minPrice,maxPrice,arrivalBags,sourceName',
      '2026-12-26,teja-s17,Teja (S17),best,16000,19000,1200,AMC Bulletin',
      '2026-12-26,sannam-334,Sannam 334,medium_best,15500,18000,850,AMC Bulletin',
    ].join('\n');

    const result = parsePriceCsv(csv);
    expect(result.headerErrors).toEqual([]);
    expect(result.validRows.length).toBe(2);
    expect(result.invalidRows.length).toBe(0);
    expect(result.duplicateInFileCount).toBe(0);
    expect(result.validRows[0]?.duplicateKey).toBe(
      buildDuplicateKey({
        tradingDate: '2026-12-26',
        marketName: 'Guntur Mirchi Yard',
        varietySlug: 'teja-s17',
        tableType: 'general',
        grade: 'best',
        dataStatus: 'verified',
      })
    );
  });

  it('flags missing required headers', () => {
    const csv = 'tradingDate,varietyName,minPrice\n2026-12-26,Teja,15000';
    const result = parsePriceCsv(csv);
    expect(result.headerErrors.length).toBeGreaterThan(0);
  });

  it('detects duplicate rows inside the same CSV file', () => {
    const csv = [
      'tradingDate,varietySlug,varietyName,grade,minPrice,maxPrice,sourceName',
      '2026-12-26,teja-s17,Teja (S17),best,16000,19000,AMC Bulletin',
      '2026-12-26,teja-s17,Teja (S17),best,16200,19100,AMC Bulletin',
    ].join('\n');

    const result = parsePriceCsv(csv);
    expect(result.validRows.length).toBe(1);
    expect(result.duplicateInFileCount).toBe(1);
    expect(result.invalidRows[0]?.isDuplicateInFile).toBe(true);
  });

  it('rejects rows where minPrice > maxPrice', () => {
    const csv = [
      'tradingDate,varietySlug,varietyName,grade,minPrice,maxPrice,sourceName',
      '2026-12-26,byadgi,Byadgi,deluxe,22000,18000,AMC Bulletin',
    ].join('\n');

    const result = parsePriceCsv(csv);
    expect(result.validRows.length).toBe(0);
    expect(result.invalidRows.length).toBe(1);
  });
});

describe('evaluateStaleness', () => {
  it('marks missing timestamp as stale', () => {
    const res = evaluateStaleness(null, 36);
    expect(res.isStale).toBe(true);
    expect(res.ageHours).toBeNull();
  });

  it('marks recent update as fresh', () => {
    const now = new Date('2026-12-26T12:00:00Z');
    const updated = new Date('2026-12-26T06:00:00Z');
    const res = evaluateStaleness(updated, 36, now);
    expect(res.isStale).toBe(false);
    expect(res.ageHours).toBe(6);
  });

  it('flags updates older than threshold as stale', () => {
    const now = new Date('2026-12-26T12:00:00Z');
    const updated = new Date('2026-12-24T00:00:00Z');
    const res = evaluateStaleness(updated, 36, now);
    expect(res.isStale).toBe(true);
    expect(res.ageHours).toBe(60);
  });
});

describe('sanitizeCsvCell', () => {
  it('neutralizes formula injection prefixes', () => {
    expect(sanitizeCsvCell('=CMD|calc')).toBe("'=CMD|calc");
    expect(sanitizeCsvCell('+1+1')).toBe("'+1+1");
    expect(sanitizeCsvCell('Guntur')).toBe('Guntur');
  });
});
