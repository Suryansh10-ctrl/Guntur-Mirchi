import mongoose, { Schema, type Model, type InferSchemaType } from 'mongoose';

const mediaAssetSchema = new Schema(
  {
    url: { type: String, default: null },
    alt: { type: String, required: true, default: '' },
    credit: { type: String, default: null },
    isNeutralPlaceholder: { type: Boolean, default: true },
    sourceConfirmed: { type: Boolean, default: false },
  },
  { _id: false }
);

/* ---------------------------------- Users --------------------------------- */
const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ['admin', 'editor'], default: 'editor', required: true },
    active: { type: Boolean, default: true, required: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: 'users' }
);

/* -------------------------------- Sessions -------------------------------- */
const sessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['admin', 'editor'], required: true },
    userAgent: { type: String, default: '' },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'sessions' }
);
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/* -------------------------------- Varieties ------------------------------- */
const varietySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    tradeCode: { type: String, default: null, trim: true },
    shortName: { type: String, required: true, trim: true },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    origin: { type: String, required: true, default: 'Guntur, Andhra Pradesh' },
    physicalCharacteristics: { type: [String], default: [] },
    applications: { type: [String], default: [] },
    specs: {
      podLength: { type: String, default: null },
      skinTexture: { type: String, default: null },
      stemOptions: { type: String, default: null },
      moistureMax: { type: String, default: null },
      shuMin: { type: Number, default: null },
      shuMax: { type: Number, default: null },
      shuSource: { type: String, default: null },
      astaMin: { type: Number, default: null },
      astaMax: { type: Number, default: null },
      astaSource: { type: String, default: null },
      foreignMatterMax: { type: String, default: null },
      brokenSeedMax: { type: String, default: null },
    },
    image: { type: mediaAssetSchema, required: true },
    featured: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 10, index: true },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
  },
  { timestamps: true, collection: 'varieties' }
);

/* -------------------------------- Products -------------------------------- */
const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['whole', 'stemless', 'crushed', 'powder', 'custom'],
      required: true,
      index: true,
    },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    packagingOptions: { type: [String], default: [] },
    moqNote: { type: String, default: null },
    applications: { type: [String], default: [] },
    varietySlugs: { type: [String], default: [] },
    image: { type: mediaAssetSchema, required: true },
    specs: {
      type: [
        new Schema(
          {
            label: { type: String, required: true },
            value: { type: String, required: true },
            source: { type: String, default: null },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
    sortOrder: { type: Number, default: 10, index: true },
  },
  { timestamps: true, collection: 'products' }
);

/* ------------------------------ Market Prices ----------------------------- */
const marketPriceSchema = new Schema(
  {
    tradingDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    marketName: { type: String, required: true, trim: true, default: 'Guntur Mirchi Yard' },
    varietySlug: { type: String, required: true, lowercase: true, trim: true },
    varietyName: { type: String, required: true, trim: true },
    tableType: { type: String, enum: ['general', 'fatki'], required: true, default: 'general' },
    grade: {
      type: String,
      enum: ['medium', 'medium_best', 'best', 'deluxe'],
      required: true,
    },
    minPrice: { type: Number, required: true, min: 0 },
    maxPrice: { type: Number, required: true, min: 0 },
    modalPrice: { type: Number, default: null },
    avgPrice: { type: Number, default: null },
    arrivalBags: { type: Number, default: null },
    arrivalQuintals: { type: Number, default: null },
    unit: { type: String, required: true, default: 'INR/quintal' },
    sourceName: { type: String, required: true, trim: true },
    sourceType: {
      type: String,
      enum: ['manual', 'csv_import', 'api_feed'],
      required: true,
      default: 'manual',
    },
    dataStatus: {
      type: String,
      enum: ['verified', 'historical', 'demonstration', 'unavailable'],
      required: true,
      default: 'verified',
    },
    recordedAtIst: { type: Date, required: true, default: () => new Date() },
    notes: { type: String, default: null },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'market_prices' }
);

// Compound unique index enforcing strict duplicate detection
marketPriceSchema.index(
  {
    tradingDate: 1,
    marketName: 1,
    varietySlug: 1,
    tableType: 1,
    grade: 1,
    dataStatus: 1,
  },
  { unique: true, name: 'unique_market_price_record' }
);
marketPriceSchema.index({ dataStatus: 1, tradingDate: -1, varietySlug: 1 });

/* ----------------------------- Market Updates ----------------------------- */
const marketUpdateSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    tradingDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    summary: { type: String, required: true },
    body: { type: String, required: true },
    marketName: { type: String, required: true, default: 'Guntur Mirchi Yard' },
    totalArrivalsBags: { type: Number, default: null },
    totalArrivalsQuintals: { type: Number, default: null },
    sentiment: {
      type: String,
      enum: ['firm', 'steady', 'soft', 'closed', 'unknown'],
      default: 'unknown',
    },
    sourceName: { type: String, required: true },
    dataStatus: {
      type: String,
      enum: ['verified', 'historical', 'demonstration', 'unavailable'],
      default: 'verified',
    },
    status: { type: String, enum: ['published', 'draft'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true, collection: 'market_updates' }
);
marketUpdateSchema.index({ status: 1, tradingDate: -1 });

/* ----------------------------- Price Audit Log ---------------------------- */
const priceAuditLogSchema = new Schema(
  {
    priceRecordId: { type: Schema.Types.ObjectId, ref: 'MarketPrice', default: null },
    action: {
      type: String,
      enum: ['create', 'update', 'delete', 'csv_import'],
      required: true,
    },
    actorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    actorEmail: { type: String, required: true },
    summary: { type: String, required: true },
    previousValues: { type: Schema.Types.Mixed, default: null },
    newValues: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'price_audit_logs' }
);
priceAuditLogSchema.index({ createdAt: -1 });

/* -------------------------------- Enquiries ------------------------------- */
const enquirySchema = new Schema(
  {
    referenceCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    enquiryType: {
      type: String,
      enum: ['bulk_purchase', 'export', 'import', 'distribution', 'general'],
      required: true,
    },
    productOrVariety: { type: String, required: true, trim: true },
    estimatedQuantity: { type: Number, required: true, min: 0 },
    quantityUnit: {
      type: String,
      enum: ['kg', 'quintal', 'metric_ton', 'container', 'bags'],
      required: true,
    },
    message: { type: String, required: true },
    consentAccepted: { type: Boolean, required: true },
    consentTimestamp: { type: Date, required: true, default: () => new Date() },
    status: {
      type: String,
      enum: ['new', 'in_review', 'quoted', 'closed', 'spam'],
      default: 'new',
      index: true,
    },
    internalNotes: { type: String, default: '' },
    ipHash: { type: String, default: null },
  },
  { timestamps: true, collection: 'enquiries' }
);
enquirySchema.index({ status: 1, createdAt: -1 });

/* -------------------------------- Articles -------------------------------- */
const articleSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['market', 'crop', 'trade', 'quality', 'heritage'],
      required: true,
      index: true,
    },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    coverImage: {
      type: mediaAssetSchema,
      default: () => ({
        url: null,
        alt: 'Article cover placeholder',
        credit: null,
        isNeutralPlaceholder: true,
        sourceConfirmed: false,
      }),
    },
    authorName: { type: String, required: true, default: 'Trading Desk' },
    readTimeMinutes: { type: Number, default: null },
    dataStatus: {
      type: String,
      enum: ['verified', 'historical', 'demonstration', 'unavailable'],
      default: 'verified',
    },
    status: { type: String, enum: ['published', 'draft'], default: 'draft', index: true },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, default: null },
    seoDescription: { type: String, default: null },
  },
  { timestamps: true, collection: 'articles' }
);
articleSchema.index({ status: 1, category: 1, publishedAt: -1 });

/* ------------------------------ Site Settings ----------------------------- */
const siteSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    brandName: { type: String, default: 'Guntur Mirchi' },
    legalEntity: { type: String, default: null },
    foundingLabel: { type: String, default: null },
    phone: { type: String, default: null },
    whatsapp: { type: String, default: null },
    email: { type: String, default: null },
    address: { type: String, default: null },
    businessHours: { type: String, default: null },
    socialLinks: {
      linkedin: { type: String, default: null },
      instagram: { type: String, default: null },
      facebook: { type: String, default: null },
      youtube: { type: String, default: null },
      x: { type: String, default: null },
    },
    staleThresholdHours: { type: Number, default: 36 },
    headlineInternationalEnabled: { type: Boolean, default: true },
    verifiedCertifications: { type: [String], default: [] },
    verifiedExportRegions: { type: [String], default: [] },
    enquiryNotificationEmail: { type: String, default: null },
    relatedBrandNote: { type: String, default: null },
    relatedBrandUrl: { type: String, default: null },
  },
  { timestamps: true, collection: 'site_settings' }
);

/* ---------------------------- Rate Limit Bucket --------------------------- */
const rateLimitBucketSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 1 },
    resetAt: { type: Date, required: true },
  },
  { collection: 'rate_limit_buckets' }
);
rateLimitBucketSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

export type UserDoc = InferSchemaType<typeof userSchema>;
export type SessionDoc = InferSchemaType<typeof sessionSchema>;
export type VarietyDoc = InferSchemaType<typeof varietySchema>;
export type ProductDoc = InferSchemaType<typeof productSchema>;
export type MarketPriceDoc = InferSchemaType<typeof marketPriceSchema>;
export type MarketUpdateDoc = InferSchemaType<typeof marketUpdateSchema>;
export type PriceAuditLogDoc = InferSchemaType<typeof priceAuditLogSchema>;
export type EnquiryDoc = InferSchemaType<typeof enquirySchema>;
export type ArticleDoc = InferSchemaType<typeof articleSchema>;
export type SiteSettingsDoc = InferSchemaType<typeof siteSettingsSchema>;
export type RateLimitBucketDoc = InferSchemaType<typeof rateLimitBucketSchema>;

export const UserModel: Model<UserDoc> =
  (mongoose.models.User as Model<UserDoc> | undefined) ??
  mongoose.model<UserDoc>('User', userSchema);
export const SessionModel: Model<SessionDoc> =
  (mongoose.models.Session as Model<SessionDoc> | undefined) ??
  mongoose.model<SessionDoc>('Session', sessionSchema);
export const VarietyModel: Model<VarietyDoc> =
  (mongoose.models.Variety as Model<VarietyDoc> | undefined) ??
  mongoose.model<VarietyDoc>('Variety', varietySchema);
export const ProductModel: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc> | undefined) ??
  mongoose.model<ProductDoc>('Product', productSchema);
export const MarketPriceModel: Model<MarketPriceDoc> =
  (mongoose.models.MarketPrice as Model<MarketPriceDoc> | undefined) ??
  mongoose.model<MarketPriceDoc>('MarketPrice', marketPriceSchema);
export const MarketUpdateModel: Model<MarketUpdateDoc> =
  (mongoose.models.MarketUpdate as Model<MarketUpdateDoc> | undefined) ??
  mongoose.model<MarketUpdateDoc>('MarketUpdate', marketUpdateSchema);
export const PriceAuditLogModel: Model<PriceAuditLogDoc> =
  (mongoose.models.PriceAuditLog as Model<PriceAuditLogDoc> | undefined) ??
  mongoose.model<PriceAuditLogDoc>('PriceAuditLog', priceAuditLogSchema);
export const EnquiryModel: Model<EnquiryDoc> =
  (mongoose.models.Enquiry as Model<EnquiryDoc> | undefined) ??
  mongoose.model<EnquiryDoc>('Enquiry', enquirySchema);
export const ArticleModel: Model<ArticleDoc> =
  (mongoose.models.Article as Model<ArticleDoc> | undefined) ??
  mongoose.model<ArticleDoc>('Article', articleSchema);
export const SiteSettingsModel: Model<SiteSettingsDoc> =
  (mongoose.models.SiteSettings as Model<SiteSettingsDoc> | undefined) ??
  mongoose.model<SiteSettingsDoc>('SiteSettings', siteSettingsSchema);
export const RateLimitBucketModel: Model<RateLimitBucketDoc> =
  (mongoose.models.RateLimitBucket as Model<RateLimitBucketDoc> | undefined) ??
  mongoose.model<RateLimitBucketDoc>('RateLimitBucket', rateLimitBucketSchema);
