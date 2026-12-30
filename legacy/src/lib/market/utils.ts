import Papa from 'papaparse';
import { marketPriceSchema, type MarketPriceInput } from '@/lib/validation/schemas';
import type { DataStatus, PriceGrade, PriceTableType } from '@/lib/types';

export const GRADE_LABELS: Record<PriceGrade, string> = {
  medium: 'Medium',
  medium_best: 'Medium Best',
  best: 'Best',
  deluxe: 'Deluxe',
};

export const TABLE_TYPE_LABELS: Record<PriceTableType, string> = {
  general: 'General / Farmer Market',
  fatki: 'Fatki / Seed Table',
};

export const DATA_STATUS_META: Record<
  DataStatus,
  { label: string; shortLabel: string; description: string }
> = {
  verified: {
    label: 'Verified Record',
    shortLabel: 'Verified',
    description: 'Entered or imported from a confirmed trading source with timestamp.',
  },
  historical: {
    label: 'Historical Archive',
    shortLabel: 'Historical',
    description: 'Past trading-session record retained for trend comparison.',
  },
  demonstration: {
    label: 'Demonstration Data',
    shortLabel: 'Demo Only',
    description: 'Sample record for interface testing only. Never mixed into verified charts.',
  },
  unavailable: {
    label: 'Data Unavailable',
    shortLabel: 'Unavailable',
    description: 'No verified market record published for this trading session.',
  },
};

export const ENQUIRY_TYPE_LABELS = {
  bulk_purchase: 'Bulk Purchase',
  export: 'Export',
  import: 'Import',
  distribution: 'Distribution',
  general: 'General',
} as const;

export const QUANTITY_UNIT_LABELS = {
  kg: 'kg',
  quintal: 'Quintals (100 kg)',
  metric_ton: 'Metric Tons (MT)',
  container: 'Containers (FCL)',
  bags: 'Bags',
} as const;

export const ARTICLE_CATEGORY_LABELS = {
  market: 'Market Desk',
  crop: 'Crop & Harvest',
  trade: 'Global Trade',
  quality: 'Quality & Grading',
  heritage: 'Guntur Heritage',
} as const;

export function formatInr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumberIN(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatIstDateTime(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return '—';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '—';
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date) + ' IST'
  );
}

export function formatDisplayDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function getTodayIstIsoDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

/**
 * Evaluates whether the latest verified market timestamp is stale.
 * Never returns false when no timestamp exists.
 */
export function evaluateStaleness(
  lastUpdatedAt: Date | string | null | undefined,
  thresholdHours: number = 36,
  now: Date = new Date()
): { isStale: boolean; ageHours: number | null; reason: string | null } {
  if (!lastUpdatedAt) {
    return {
      isStale: true,
      ageHours: null,
      reason: 'No verified trading-session update has been published yet.',
    };
  }
  const updated = typeof lastUpdatedAt === 'string' ? new Date(lastUpdatedAt) : lastUpdatedAt;
  if (Number.isNaN(updated.getTime())) {
    return {
      isStale: true,
      ageHours: null,
      reason: 'Update timestamp could not be verified.',
    };
  }
  const diffMs = now.getTime() - updated.getTime();
  const ageHours = Math.max(0, Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10);

  if (ageHours > thresholdHours) {
    return {
      isStale: true,
      ageHours,
      reason: `Last updated ${ageHours} hours ago (threshold: ${thresholdHours} hours). Rates may reflect a previous session or holiday.`,
    };
  }
  return { isStale: false, ageHours, reason: null };
}

/**
 * Prevent spreadsheet formula injection when exporting CSV or displaying untrusted text cells.
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ').trim();
  const safe = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return safe;
}

export function buildDuplicateKey(record: {
  tradingDate: string;
  marketName: string;
  varietySlug: string;
  tableType: string;
  grade: string;
  dataStatus: string;
}): string {
  return [
    record.tradingDate.trim(),
    record.marketName.trim().toLowerCase(),
    record.varietySlug.trim().toLowerCase(),
    record.tableType.trim().toLowerCase(),
    record.grade.trim().toLowerCase(),
    record.dataStatus.trim().toLowerCase(),
  ].join('|');
}

export interface ParsedCsvRowResult {
  rowNumber: number;
  valid: boolean;
  isDuplicateInFile: boolean;
  duplicateKey: string | null;
  data?: MarketPriceInput;
  errors: string[];
  raw: Record<string, string>;
}

export interface ParsedCsvSummary {
  totalRows: number;
  validRows: ParsedCsvRowResult[];
  invalidRows: ParsedCsvRowResult[];
  duplicateInFileCount: number;
  headersFound: string[];
  headerErrors: string[];
}

const REQUIRED_CSV_HEADERS = [
  'tradingDate',
  'varietySlug',
  'varietyName',
  'grade',
  'minPrice',
  'maxPrice',
];

function normalizeHeader(header: string): string {
  const cleaned = header.trim().replace(/^\uFEFF/, '');
  const map: Record<string, string> = {
    date: 'tradingDate',
    trading_date: 'tradingDate',
    tradingdate: 'tradingDate',
    market: 'marketName',
    market_name: 'marketName',
    marketname: 'marketName',
    variety_slug: 'varietySlug',
    varietyslug: 'varietySlug',
    variety_name: 'varietyName',
    varietyname: 'varietyName',
    variety: 'varietyName',
    table_type: 'tableType',
    tabletype: 'tableType',
    grade: 'grade',
    min: 'minPrice',
    min_price: 'minPrice',
    minprice: 'minPrice',
    max: 'maxPrice',
    max_price: 'maxPrice',
    maxprice: 'maxPrice',
    modal: 'modalPrice',
    modal_price: 'modalPrice',
    modalprice: 'modalPrice',
    avg: 'avgPrice',
    avg_price: 'avgPrice',
    avgprice: 'avgPrice',
    average: 'avgPrice',
    arrival_bags: 'arrivalBags',
    arrivalbags: 'arrivalBags',
    bags: 'arrivalBags',
    arrival_quintals: 'arrivalQuintals',
    arrivalquintals: 'arrivalQuintals',
    source: 'sourceName',
    source_name: 'sourceName',
    sourcename: 'sourceName',
    data_status: 'dataStatus',
    datastatus: 'dataStatus',
    status: 'dataStatus',
    unit: 'unit',
    notes: 'notes',
  };
  return map[cleaned.toLowerCase()] ?? cleaned;
}

function normalizeGrade(value: string | undefined): string {
  if (!value) return '';
  const cleaned = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (cleaned === 'mediumbest') return 'medium_best';
  return cleaned;
}

export function parsePriceCsv(
  csvText: string,
  defaults: {
    marketName?: string;
    sourceName?: string;
    dataStatus?: DataStatus;
  } = {}
): ParsedCsvSummary {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: normalizeHeader,
  });

  const headersFound = parsed.meta.fields ?? [];
  const headerErrors: string[] = [];

  for (const req of REQUIRED_CSV_HEADERS) {
    if (!headersFound.includes(req)) {
      headerErrors.push(`Missing required CSV column: ${req}`);
    }
  }

  const seenKeys = new Set<string>();
  const validRows: ParsedCsvRowResult[] = [];
  const invalidRows: ParsedCsvRowResult[] = [];
  let duplicateInFileCount = 0;

  parsed.data.forEach((rawRow, idx) => {
    const rowNumber = idx + 2; // 1-indexed + header row
    const candidate = {
      tradingDate: rawRow.tradingDate ?? '',
      marketName: rawRow.marketName || defaults.marketName || 'Guntur Mirchi Yard',
      varietySlug: (rawRow.varietySlug || '').trim().toLowerCase(),
      varietyName: (rawRow.varietyName || '').trim(),
      tableType: (rawRow.tableType || 'general').trim().toLowerCase(),
      grade: normalizeGrade(rawRow.grade),
      minPrice: rawRow.minPrice ?? '',
      maxPrice: rawRow.maxPrice ?? '',
      modalPrice: rawRow.modalPrice ?? '',
      avgPrice: rawRow.avgPrice ?? '',
      arrivalBags: rawRow.arrivalBags ?? '',
      arrivalQuintals: rawRow.arrivalQuintals ?? '',
      unit: rawRow.unit || 'INR/quintal',
      sourceName: rawRow.sourceName || defaults.sourceName || 'Manual CSV Import',
      sourceType: 'csv_import' as const,
      dataStatus: (rawRow.dataStatus || defaults.dataStatus || 'verified').trim().toLowerCase(),
      notes: rawRow.notes || null,
    };

    const result = marketPriceSchema.safeParse(candidate);
    if (!result.success) {
      invalidRows.push({
        rowNumber,
        valid: false,
        isDuplicateInFile: false,
        duplicateKey: null,
        errors: result.error.issues.map((i) => `${i.path.join('.') || 'row'}: ${i.message}`),
        raw: rawRow,
      });
      return;
    }

    const dupKey = buildDuplicateKey(result.data);
    const isDup = seenKeys.has(dupKey);
    if (isDup) {
      duplicateInFileCount += 1;
      invalidRows.push({
        rowNumber,
        valid: false,
        isDuplicateInFile: true,
        duplicateKey: dupKey,
        data: result.data,
        errors: ['Duplicate record detected within uploaded CSV file.'],
        raw: rawRow,
      });
      return;
    }

    seenKeys.add(dupKey);
    validRows.push({
      rowNumber,
      valid: true,
      isDuplicateInFile: false,
      duplicateKey: dupKey,
      data: result.data,
      errors: [],
      raw: rawRow,
    });
  });

  return {
    totalRows: parsed.data.length,
    validRows,
    invalidRows,
    duplicateInFileCount,
    headersFound,
    headerErrors,
  };
}

export const CSV_TEMPLATE_SAMPLE = [
  'tradingDate,marketName,varietySlug,varietyName,tableType,grade,minPrice,maxPrice,modalPrice,avgPrice,arrivalBags,arrivalQuintals,sourceName,dataStatus,notes',
  '2026-12-26,Guntur Mirchi Yard,teja-s17,Teja (S17),general,best,,, , ,,,Verified Desk Sheet,verified,Replace blanks with verified rates before uploading',
].join('\n');
