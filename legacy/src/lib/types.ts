export type DataStatus = 'verified' | 'historical' | 'demonstration' | 'unavailable';
export type PriceTableType = 'general' | 'fatki';
export type PriceGrade = 'medium' | 'medium_best' | 'best' | 'deluxe';
export type PriceSourceType = 'manual' | 'csv_import' | 'api_feed';
export type UserRole = 'admin' | 'editor';
export type PublicationStatus = 'published' | 'draft';

export type EnquiryType =
  | 'bulk_purchase'
  | 'export'
  | 'import'
  | 'distribution'
  | 'general';

export type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed' | 'spam';
export type QuantityUnit = 'kg' | 'quintal' | 'metric_ton' | 'container' | 'bags';

export type ArticleCategory = 'market' | 'crop' | 'trade' | 'quality' | 'heritage';
export type MarketSentiment = 'firm' | 'steady' | 'soft' | 'closed' | 'unknown';
export type ProductCategory = 'whole' | 'stemless' | 'crushed' | 'powder' | 'custom';

export interface MediaAsset {
  url: string | null;
  alt: string;
  credit: string | null;
  isNeutralPlaceholder: boolean;
  sourceConfirmed: boolean;
}

export interface VarietySpecs {
  podLength: string | null;
  skinTexture: string | null;
  stemOptions: string | null;
  moistureMax: string | null;
  shuMin: number | null;
  shuMax: number | null;
  shuSource: string | null;
  astaMin: number | null;
  astaMax: number | null;
  astaSource: string | null;
  foreignMatterMax: string | null;
  brokenSeedMax: string | null;
}

export interface VarietyDTO {
  id: string;
  slug: string;
  name: string;
  tradeCode: string | null;
  shortName: string;
  tagline: string;
  description: string;
  origin: string;
  physicalCharacteristics: string[];
  applications: string[];
  specs: VarietySpecs;
  image: MediaAsset;
  featured: boolean;
  sortOrder: number;
  status: PublicationStatus;
  updatedAt?: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
  source?: string | null;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  summary: string;
  description: string;
  packagingOptions: string[];
  moqNote: string | null;
  applications: string[];
  varietySlugs: string[];
  image: MediaAsset;
  specs: ProductSpecRow[];
  status: PublicationStatus;
  sortOrder: number;
}

export interface MarketPriceDTO {
  id: string;
  tradingDate: string; // YYYY-MM-DD
  marketName: string;
  varietySlug: string;
  varietyName: string;
  tableType: PriceTableType;
  grade: PriceGrade;
  minPrice: number;
  maxPrice: number;
  modalPrice: number | null;
  avgPrice: number | null;
  arrivalBags: number | null;
  arrivalQuintals: number | null;
  unit: string;
  sourceName: string;
  sourceType: PriceSourceType;
  dataStatus: DataStatus;
  recordedAtIst: string; // ISO string or formatted IST
  notes: string | null;
  updatedAt?: string;
}

export interface MarketSummaryRow {
  varietySlug: string;
  varietyName: string;
  tableType: PriceTableType;
  tradingDate: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number | null;
  avgPrice: number | null;
  arrivalBags: number | null;
  arrivalQuintals: number | null;
  prevMinPrice: number | null;
  prevMaxPrice: number | null;
  minChange: number | null;
  maxChange: number | null;
  trend: 'up' | 'down' | 'flat' | 'unavailable';
  dataStatus: DataStatus;
  sourceName: string;
  recordedAtIst: string;
}

export interface MarketSummaryDTO {
  configured: boolean;
  hasVerifiedData: boolean;
  hasAnyData: boolean;
  dataStatus: DataStatus;
  latestTradingDate: string | null;
  previousTradingDate: string | null;
  lastUpdatedAt: string | null;
  lastUpdatedIstLabel: string | null;
  isStale: boolean;
  staleReason: string | null;
  staleThresholdHours: number;
  marketName: string;
  unit: string;
  sourceName: string | null;
  totalArrivalBags: number | null;
  totalArrivalQuintals: number | null;
  rows: MarketSummaryRow[];
}

export interface MarketUpdateDTO {
  id: string;
  slug: string;
  title: string;
  tradingDate: string;
  summary: string;
  body: string;
  marketName: string;
  totalArrivalsBags: number | null;
  totalArrivalsQuintals: number | null;
  sentiment: MarketSentiment;
  sourceName: string;
  dataStatus: DataStatus;
  status: PublicationStatus;
  publishedAt: string | null;
}

export interface ArticleDTO {
  id: string;
  slug: string;
  title: string;
  category: ArticleCategory;
  excerpt: string;
  content: string;
  coverImage: MediaAsset;
  authorName: string;
  readTimeMinutes: number | null;
  dataStatus: DataStatus;
  status: PublicationStatus;
  publishedAt: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface EnquiryDTO {
  id: string;
  referenceCode: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  country: string;
  enquiryType: EnquiryType;
  productOrVariety: string;
  estimatedQuantity: number;
  quantityUnit: QuantityUnit;
  message: string;
  consentAccepted: boolean;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingsDTO {
  brandName: string;
  legalEntity: string | null;
  foundingLabel: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  businessHours: string | null;
  socialLinks: {
    linkedin: string | null;
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
    x: string | null;
  };
  staleThresholdHours: number;
  headlineInternationalEnabled: boolean;
  verifiedCertifications: string[];
  verifiedExportRegions: string[];
  enquiryNotificationEmail: string | null;
  relatedBrandNote: string | null;
  relatedBrandUrl: string | null;
}

export interface PriceAuditLogDTO {
  id: string;
  priceRecordId: string | null;
  action: 'create' | 'update' | 'delete' | 'csv_import';
  actorEmail: string;
  summary: string;
  previousValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  createdAt: string;
}
