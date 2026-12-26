import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import {
  ArticleModel,
  MarketPriceModel,
  MarketUpdateModel,
  ProductModel,
  SiteSettingsModel,
  VarietyModel,
} from '@/lib/db/models';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_VARIETIES,
} from '@/lib/content/defaults';
import { evaluateStaleness, formatIstDateTime } from '@/lib/market/utils';
import type {
  ArticleDTO,
  DataStatus,
  MarketPriceDTO,
  MarketSummaryDTO,
  MarketSummaryRow,
  MarketUpdateDTO,
  PriceGrade,
  PriceTableType,
  ProductDTO,
  SiteSettingsDTO,
  VarietyDTO,
} from '@/lib/types';

function mapVariety(doc: Record<string, unknown>): VarietyDTO {
  const specs = (doc.specs ?? {}) as Record<string, unknown>;
  const image = (doc.image ?? {}) as Record<string, unknown>;
  return {
    id: String(doc._id),
    slug: String(doc.slug),
    name: String(doc.name),
    tradeCode: (doc.tradeCode as string | null) ?? null,
    shortName: String(doc.shortName ?? doc.name),
    tagline: String(doc.tagline ?? ''),
    description: String(doc.description ?? ''),
    origin: String(doc.origin ?? 'Guntur, Andhra Pradesh'),
    physicalCharacteristics: Array.isArray(doc.physicalCharacteristics)
      ? (doc.physicalCharacteristics as string[])
      : [],
    applications: Array.isArray(doc.applications) ? (doc.applications as string[]) : [],
    specs: {
      podLength: (specs.podLength as string | null) ?? null,
      skinTexture: (specs.skinTexture as string | null) ?? null,
      stemOptions: (specs.stemOptions as string | null) ?? null,
      moistureMax: (specs.moistureMax as string | null) ?? null,
      shuMin: typeof specs.shuMin === 'number' ? specs.shuMin : null,
      shuMax: typeof specs.shuMax === 'number' ? specs.shuMax : null,
      shuSource: (specs.shuSource as string | null) ?? null,
      astaMin: typeof specs.astaMin === 'number' ? specs.astaMin : null,
      astaMax: typeof specs.astaMax === 'number' ? specs.astaMax : null,
      astaSource: (specs.astaSource as string | null) ?? null,
      foreignMatterMax: (specs.foreignMatterMax as string | null) ?? null,
      brokenSeedMax: (specs.brokenSeedMax as string | null) ?? null,
    },
    image: {
      url: (image.url as string | null) ?? null,
      alt: String(image.alt ?? ''),
      credit: (image.credit as string | null) ?? null,
      isNeutralPlaceholder: Boolean(image.isNeutralPlaceholder ?? true),
      sourceConfirmed: Boolean(image.sourceConfirmed ?? false),
    },
    featured: Boolean(doc.featured),
    sortOrder: Number(doc.sortOrder ?? 10),
    status: (doc.status as 'published' | 'draft') ?? 'published',
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as Date).toISOString() : undefined,
  };
}

function mapProduct(doc: Record<string, unknown>): ProductDTO {
  const image = (doc.image ?? {}) as Record<string, unknown>;
  return {
    id: String(doc._id),
    slug: String(doc.slug),
    name: String(doc.name),
    category: doc.category as ProductDTO['category'],
    summary: String(doc.summary ?? ''),
    description: String(doc.description ?? ''),
    packagingOptions: Array.isArray(doc.packagingOptions)
      ? (doc.packagingOptions as string[])
      : [],
    moqNote: (doc.moqNote as string | null) ?? null,
    applications: Array.isArray(doc.applications) ? (doc.applications as string[]) : [],
    varietySlugs: Array.isArray(doc.varietySlugs) ? (doc.varietySlugs as string[]) : [],
    image: {
      url: (image.url as string | null) ?? null,
      alt: String(image.alt ?? ''),
      credit: (image.credit as string | null) ?? null,
      isNeutralPlaceholder: Boolean(image.isNeutralPlaceholder ?? true),
      sourceConfirmed: Boolean(image.sourceConfirmed ?? false),
    },
    specs: Array.isArray(doc.specs) ? (doc.specs as ProductDTO['specs']) : [],
    status: (doc.status as 'published' | 'draft') ?? 'published',
    sortOrder: Number(doc.sortOrder ?? 10),
  };
}

function mapPrice(doc: Record<string, unknown>): MarketPriceDTO {
  return {
    id: String(doc._id),
    tradingDate: String(doc.tradingDate),
    marketName: String(doc.marketName ?? 'Guntur Mirchi Yard'),
    varietySlug: String(doc.varietySlug),
    varietyName: String(doc.varietyName),
    tableType: (doc.tableType as PriceTableType) ?? 'general',
    grade: doc.grade as PriceGrade,
    minPrice: Number(doc.minPrice),
    maxPrice: Number(doc.maxPrice),
    modalPrice: typeof doc.modalPrice === 'number' ? doc.modalPrice : null,
    avgPrice: typeof doc.avgPrice === 'number' ? doc.avgPrice : null,
    arrivalBags: typeof doc.arrivalBags === 'number' ? doc.arrivalBags : null,
    arrivalQuintals: typeof doc.arrivalQuintals === 'number' ? doc.arrivalQuintals : null,
    unit: String(doc.unit ?? 'INR/quintal'),
    sourceName: String(doc.sourceName ?? 'Unspecified'),
    sourceType: (doc.sourceType as MarketPriceDTO['sourceType']) ?? 'manual',
    dataStatus: (doc.dataStatus as DataStatus) ?? 'verified',
    recordedAtIst: doc.recordedAtIst
      ? new Date(doc.recordedAtIst as Date).toISOString()
      : new Date().toISOString(),
    notes: (doc.notes as string | null) ?? null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as Date).toISOString() : undefined,
  };
}

function mapArticle(doc: Record<string, unknown>): ArticleDTO {
  const cover = (doc.coverImage ?? {}) as Record<string, unknown>;
  return {
    id: String(doc._id),
    slug: String(doc.slug),
    title: String(doc.title),
    category: doc.category as ArticleDTO['category'],
    excerpt: String(doc.excerpt ?? ''),
    content: String(doc.content ?? ''),
    coverImage: {
      url: (cover.url as string | null) ?? null,
      alt: String(cover.alt ?? ''),
      credit: (cover.credit as string | null) ?? null,
      isNeutralPlaceholder: Boolean(cover.isNeutralPlaceholder ?? true),
      sourceConfirmed: Boolean(cover.sourceConfirmed ?? false),
    },
    authorName: String(doc.authorName ?? 'Trading Desk'),
    readTimeMinutes: typeof doc.readTimeMinutes === 'number' ? doc.readTimeMinutes : null,
    dataStatus: (doc.dataStatus as DataStatus) ?? 'verified',
    status: (doc.status as 'published' | 'draft') ?? 'draft',
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt as Date).toISOString() : null,
    seoTitle: (doc.seoTitle as string | null) ?? null,
    seoDescription: (doc.seoDescription as string | null) ?? null,
  };
}

function mapMarketUpdate(doc: Record<string, unknown>): MarketUpdateDTO {
  return {
    id: String(doc._id),
    slug: String(doc.slug),
    title: String(doc.title),
    tradingDate: String(doc.tradingDate),
    summary: String(doc.summary ?? ''),
    body: String(doc.body ?? ''),
    marketName: String(doc.marketName ?? 'Guntur Mirchi Yard'),
    totalArrivalsBags:
      typeof doc.totalArrivalsBags === 'number' ? doc.totalArrivalsBags : null,
    totalArrivalsQuintals:
      typeof doc.totalArrivalsQuintals === 'number' ? doc.totalArrivalsQuintals : null,
    sentiment: (doc.sentiment as MarketUpdateDTO['sentiment']) ?? 'unknown',
    sourceName: String(doc.sourceName ?? 'Unspecified'),
    dataStatus: (doc.dataStatus as DataStatus) ?? 'verified',
    status: (doc.status as 'published' | 'draft') ?? 'draft',
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt as Date).toISOString() : null,
  };
}

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  if (!isDbConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    await connectToDatabase();
    const doc = await SiteSettingsModel.findOne({ key: 'default' }).lean();
    if (!doc) return DEFAULT_SITE_SETTINGS;
    return {
      brandName: doc.brandName ?? DEFAULT_SITE_SETTINGS.brandName,
      legalEntity: doc.legalEntity ?? null,
      foundingLabel: doc.foundingLabel ?? null,
      phone: doc.phone ?? null,
      whatsapp: doc.whatsapp ?? null,
      email: doc.email ?? null,
      address: doc.address ?? null,
      businessHours: doc.businessHours ?? null,
      socialLinks: {
        linkedin: doc.socialLinks?.linkedin ?? null,
        instagram: doc.socialLinks?.instagram ?? null,
        facebook: doc.socialLinks?.facebook ?? null,
        youtube: doc.socialLinks?.youtube ?? null,
        x: doc.socialLinks?.x ?? null,
      },
      staleThresholdHours: doc.staleThresholdHours ?? 36,
      headlineInternationalEnabled: doc.headlineInternationalEnabled ?? true,
      verifiedCertifications: doc.verifiedCertifications ?? [],
      verifiedExportRegions: doc.verifiedExportRegions ?? [],
      enquiryNotificationEmail: doc.enquiryNotificationEmail ?? null,
      relatedBrandNote: doc.relatedBrandNote ?? null,
      relatedBrandUrl: doc.relatedBrandUrl ?? null,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublishedVarieties(): Promise<VarietyDTO[]> {
  if (!isDbConfigured()) return DEFAULT_VARIETIES;
  try {
    await connectToDatabase();
    const docs = await VarietyModel.find({ status: 'published' })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    if (docs.length === 0) return DEFAULT_VARIETIES;
    return docs.map((d) => mapVariety(d as unknown as Record<string, unknown>));
  } catch {
    return DEFAULT_VARIETIES;
  }
}

export async function getVarietyBySlug(slug: string): Promise<VarietyDTO | null> {
  const all = await getPublishedVarieties();
  return all.find((v) => v.slug === slug) ?? null;
}

export async function getPublishedProducts(): Promise<ProductDTO[]> {
  if (!isDbConfigured()) return DEFAULT_PRODUCTS;
  try {
    await connectToDatabase();
    const docs = await ProductModel.find({ status: 'published' })
      .sort({ sortOrder: 1, name: 1 })
      .lean();
    if (docs.length === 0) return DEFAULT_PRODUCTS;
    return docs.map((d) => mapProduct(d as unknown as Record<string, unknown>));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getMarketSummary(): Promise<MarketSummaryDTO> {
  const settings = await getSiteSettings();
  const baseUnavailable: MarketSummaryDTO = {
    configured: isDbConfigured(),
    hasVerifiedData: false,
    hasAnyData: false,
    dataStatus: 'unavailable',
    latestTradingDate: null,
    previousTradingDate: null,
    lastUpdatedAt: null,
    lastUpdatedIstLabel: null,
    isStale: true,
    staleReason: isDbConfigured()
      ? 'No market price records have been published yet. Add verified records in the Admin Panel.'
      : 'Database connection (MONGODB_URI) is not configured yet. Market data is unavailable until connected.',
    staleThresholdHours: settings.staleThresholdHours,
    marketName: 'Guntur Mirchi Yard',
    unit: 'INR/quintal',
    sourceName: null,
    totalArrivalBags: null,
    totalArrivalQuintals: null,
    rows: [],
  };

  if (!isDbConfigured()) return baseUnavailable;

  try {
    await connectToDatabase();

    // Strictly prefer verified/historical records; never silently blend demo data!
    const verifiedDates = (await MarketPriceModel.distinct('tradingDate', {
      dataStatus: { $in: ['verified', 'historical'] },
    })) as string[];

    const sortedDates = [...verifiedDates].sort().reverse();
    let effectiveStatusFilter: DataStatus[] = ['verified', 'historical'];
    let isVerifiedSet = true;

    if (sortedDates.length === 0) {
      // Check if demonstration data exists so UI can explicitly label it (never as verified!)
      const demoDates = (await MarketPriceModel.distinct('tradingDate', {
        dataStatus: 'demonstration',
      })) as string[];
      if (demoDates.length === 0) {
        return baseUnavailable;
      }
      sortedDates.push(...[...demoDates].sort().reverse());
      effectiveStatusFilter = ['demonstration'];
      isVerifiedSet = false;
    }

    const latestDate = sortedDates[0] as string;
    const prevDate = sortedDates[1] ?? null;

    const latestDocs = await MarketPriceModel.find({
      tradingDate: latestDate,
      dataStatus: { $in: effectiveStatusFilter },
    })
      .sort({ varietyName: 1, grade: 1 })
      .lean();

    const prevDocs = prevDate
      ? await MarketPriceModel.find({
          tradingDate: prevDate,
          dataStatus: { $in: effectiveStatusFilter },
        }).lean()
      : [];

    const latestByVariety = new Map<string, MarketPriceDTO[]>();
    let latestUpdatedTs = 0;
    let totalBags: number | null = null;
    let totalQuintals: number | null = null;
    const bagSeenVarieties = new Set<string>();

    for (const d of latestDocs) {
      const mapped = mapPrice(d as unknown as Record<string, unknown>);
      const list = latestByVariety.get(mapped.varietySlug) ?? [];
      list.push(mapped);
      latestByVariety.set(mapped.varietySlug, list);

      const ts = new Date(mapped.recordedAtIst).getTime();
      if (ts > latestUpdatedTs) latestUpdatedTs = ts;

      if (mapped.arrivalBags !== null && !bagSeenVarieties.has(mapped.varietySlug)) {
        bagSeenVarieties.add(mapped.varietySlug);
        totalBags = (totalBags ?? 0) + mapped.arrivalBags;
      }
      if (mapped.arrivalQuintals !== null) {
        totalQuintals = (totalQuintals ?? 0) + mapped.arrivalQuintals;
      }
    }

    const prevByVariety = new Map<string, { min: number; max: number }>();
    for (const d of prevDocs) {
      const mapped = mapPrice(d as unknown as Record<string, unknown>);
      const cur = prevByVariety.get(mapped.varietySlug);
      if (!cur) {
        prevByVariety.set(mapped.varietySlug, { min: mapped.minPrice, max: mapped.maxPrice });
      } else {
        prevByVariety.set(mapped.varietySlug, {
          min: Math.min(cur.min, mapped.minPrice),
          max: Math.max(cur.max, mapped.maxPrice),
        });
      }
    }

    const rows: MarketSummaryRow[] = [];
    for (const [slug, group] of latestByVariety.entries()) {
      const first = group[0]!;
      const minPrice = Math.min(...group.map((g) => g.minPrice));
      const maxPrice = Math.max(...group.map((g) => g.maxPrice));
      const modals = group.map((g) => g.modalPrice).filter((v): v is number => v !== null);
      const avgs = group.map((g) => g.avgPrice).filter((v): v is number => v !== null);
      const bags = group.map((g) => g.arrivalBags).filter((v): v is number => v !== null);
      const quints = group
        .map((g) => g.arrivalQuintals)
        .filter((v): v is number => v !== null);

      const prev = prevByVariety.get(slug);
      const minChange = prev ? minPrice - prev.min : null;
      const maxChange = prev ? maxPrice - prev.max : null;
      const trend: MarketSummaryRow['trend'] = !prev
        ? 'unavailable'
        : (maxChange ?? 0) > 0
          ? 'up'
          : (maxChange ?? 0) < 0
            ? 'down'
            : 'flat';

      rows.push({
        varietySlug: slug,
        varietyName: first.varietyName,
        tableType: first.tableType,
        tradingDate: latestDate,
        minPrice,
        maxPrice,
        modalPrice: modals.length ? Math.round(modals.reduce((a, b) => a + b, 0) / modals.length) : null,
        avgPrice: avgs.length ? Math.round(avgs.reduce((a, b) => a + b, 0) / avgs.length) : null,
        arrivalBags: bags.length ? bags[0]! : null,
        arrivalQuintals: quints.length ? quints.reduce((a, b) => a + b, 0) : null,
        prevMinPrice: prev?.min ?? null,
        prevMaxPrice: prev?.max ?? null,
        minChange,
        maxChange,
        trend,
        dataStatus: first.dataStatus,
        sourceName: first.sourceName,
        recordedAtIst: first.recordedAtIst,
      });
    }

    const lastIso = latestUpdatedTs ? new Date(latestUpdatedTs).toISOString() : null;
    const staleness = evaluateStaleness(lastIso, settings.staleThresholdHours);

    return {
      configured: true,
      hasVerifiedData: isVerifiedSet,
      hasAnyData: rows.length > 0,
      dataStatus: isVerifiedSet ? (rows[0]?.dataStatus ?? 'verified') : 'demonstration',
      latestTradingDate: latestDate,
      previousTradingDate: prevDate,
      lastUpdatedAt: lastIso,
      lastUpdatedIstLabel: lastIso ? formatIstDateTime(lastIso) : null,
      isStale: isVerifiedSet ? staleness.isStale : true,
      staleReason: isVerifiedSet
        ? staleness.reason
        : 'Showing explicitly labelled demonstration records only. No verified trading data is published yet.',
      staleThresholdHours: settings.staleThresholdHours,
      marketName: latestDocs[0]?.marketName ?? 'Guntur Mirchi Yard',
      unit: latestDocs[0]?.unit ?? 'INR/quintal',
      sourceName: latestDocs[0]?.sourceName ?? null,
      totalArrivalBags: totalBags,
      totalArrivalQuintals: totalQuintals,
      rows: rows.sort((a, b) => a.varietyName.localeCompare(b.varietyName)),
    };
  } catch {
    return baseUnavailable;
  }
}

export async function queryMarketPrices(params: {
  variety?: string;
  tableType?: PriceTableType;
  grade?: PriceGrade;
  from?: string;
  to?: string;
  dataStatus?: DataStatus | 'verified_and_historical';
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}): Promise<{
  items: MarketPriceDTO[];
  total: number;
  page: number;
  limit: number;
  configured: boolean;
}> {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(200, Math.max(1, params.limit ?? 50));

  if (!isDbConfigured()) {
    return { items: [], total: 0, page, limit, configured: false };
  }

  await connectToDatabase();
  const filter: Record<string, unknown> = {};

  if (params.dataStatus === 'verified_and_historical' || !params.dataStatus) {
    filter.dataStatus = { $in: ['verified', 'historical'] };
  } else {
    filter.dataStatus = params.dataStatus;
  }

  if (params.variety) filter.varietySlug = params.variety.toLowerCase();
  if (params.tableType) filter.tableType = params.tableType;
  if (params.grade) filter.grade = params.grade;
  if (params.from || params.to) {
    const dateRange: Record<string, string> = {};
    if (params.from) dateRange.$gte = params.from;
    if (params.to) dateRange.$lte = params.to;
    filter.tradingDate = dateRange;
  }
  if (params.search && params.search.trim()) {
    const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { varietyName: { $regex: escaped, $options: 'i' } },
      { marketName: { $regex: escaped, $options: 'i' } },
      { sourceName: { $regex: escaped, $options: 'i' } },
    ];
  }

  const allowedSorts: Record<string, string> = {
    tradingDate: 'tradingDate',
    varietyName: 'varietyName',
    minPrice: 'minPrice',
    maxPrice: 'maxPrice',
    arrivalBags: 'arrivalBags',
    recordedAtIst: 'recordedAtIst',
  };
  const sortField = allowedSorts[params.sort ?? 'tradingDate'] ?? 'tradingDate';
  const sortDir = params.order === 'asc' ? 1 : -1;

  const [docs, total] = await Promise.all([
    MarketPriceModel.find(filter)
      .sort({ [sortField]: sortDir, varietyName: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    MarketPriceModel.countDocuments(filter),
  ]);

  return {
    items: docs.map((d) => mapPrice(d as unknown as Record<string, unknown>)),
    total,
    page,
    limit,
    configured: true,
  };
}

/**
 * Chart-safe price history: strictly isolates demonstration data from verified/historical series.
 */
export async function getPriceHistory(params: {
  variety?: string;
  grade?: PriceGrade;
  from?: string;
  to?: string;
  includeDemoOnly?: boolean;
}): Promise<MarketPriceDTO[]> {
  if (!isDbConfigured()) return [];
  await connectToDatabase();

  const filter: Record<string, unknown> = {
    dataStatus: params.includeDemoOnly
      ? 'demonstration'
      : { $in: ['verified', 'historical'] },
  };
  if (params.variety) filter.varietySlug = params.variety.toLowerCase();
  if (params.grade) filter.grade = params.grade;
  if (params.from || params.to) {
    const r: Record<string, string> = {};
    if (params.from) r.$gte = params.from;
    if (params.to) r.$lte = params.to;
    filter.tradingDate = r;
  }

  const docs = await MarketPriceModel.find(filter)
    .sort({ tradingDate: 1, varietyName: 1 })
    .limit(1000)
    .lean();

  return docs.map((d) => mapPrice(d as unknown as Record<string, unknown>));
}

export async function getPublishedMarketUpdates(limit = 30): Promise<MarketUpdateDTO[]> {
  if (!isDbConfigured()) return [];
  try {
    await connectToDatabase();
    const docs = await MarketUpdateModel.find({ status: 'published' })
      .sort({ tradingDate: -1, publishedAt: -1 })
      .limit(limit)
      .lean();
    return docs.map((d) => mapMarketUpdate(d as unknown as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getPublishedArticles(params?: {
  category?: string;
  limit?: number;
}): Promise<ArticleDTO[]> {
  if (!isDbConfigured()) return [];
  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = { status: 'published' };
    if (params?.category && params.category !== 'all') {
      filter.category = params.category;
    }
    const docs = await ArticleModel.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(params?.limit ?? 30)
      .lean();
    return docs.map((d) => mapArticle(d as unknown as Record<string, unknown>));
  } catch {
    return [];
  }
}

export async function getArticleBySlug(slug: string): Promise<ArticleDTO | null> {
  if (!isDbConfigured()) return null;
  try {
    await connectToDatabase();
    const doc = await ArticleModel.findOne({ slug, status: 'published' }).lean();
    if (!doc) return null;
    return mapArticle(doc as unknown as Record<string, unknown>);
  } catch {
    return null;
  }
}
