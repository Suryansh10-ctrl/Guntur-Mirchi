import { z } from 'zod';

export const dataStatusSchema = z.enum([
  'verified',
  'historical',
  'demonstration',
  'unavailable',
]);

export const priceTableTypeSchema = z.enum(['general', 'fatki']);
export const priceGradeSchema = z.enum(['medium', 'medium_best', 'best', 'deluxe']);
export const priceSourceTypeSchema = z.enum(['manual', 'csv_import', 'api_feed']);

export const enquiryTypeSchema = z.enum([
  'bulk_purchase',
  'export',
  'import',
  'distribution',
  'general',
]);

export const quantityUnitSchema = z.enum([
  'kg',
  'quintal',
  'metric_ton',
  'container',
  'bags',
]);

export const enquiryStatusSchema = z.enum([
  'new',
  'in_review',
  'quoted',
  'closed',
  'spam',
]);

export const articleCategorySchema = z.enum([
  'market',
  'crop',
  'trade',
  'quality',
  'heritage',
]);

export const marketSentimentSchema = z.enum([
  'firm',
  'steady',
  'soft',
  'closed',
  'unknown',
]);

export const productCategorySchema = z.enum([
  'whole',
  'stemless',
  'crushed',
  'powder',
  'custom',
]);

export const publicationStatusSchema = z.enum(['published', 'draft']);

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Shared Business Enquiry schema (React Hook Form client + API route server)
 */
export const businessEnquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name must be 120 characters or fewer.'),
  company: z
    .string()
    .trim()
    .min(1, 'Please enter your company or trading firm name.')
    .max(160, 'Company name must be 160 characters or fewer.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid business email address.')
    .max(180),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid contact phone number (with country code).')
    .max(30, 'Phone number is too long.')
    .regex(/^[+0-9()\s-]+$/, 'Phone number may only contain digits, spaces, +, -, and parentheses.'),
  country: z
    .string()
    .trim()
    .min(2, 'Please specify your country.')
    .max(100),
  enquiryType: enquiryTypeSchema,
  productOrVariety: z
    .string()
    .trim()
    .min(2, 'Please select or enter a product or variety.')
    .max(140),
  estimatedQuantity: z.coerce
    .number({ invalid_type_error: 'Enter a numeric quantity.' })
    .finite()
    .positive('Quantity must be greater than zero.')
    .max(1_000_000, 'Please enter a realistic quantity estimate.'),
  quantityUnit: quantityUnitSchema,
  message: z
    .string()
    .trim()
    .min(10, 'Please provide a brief note on your requirement (at least 10 characters).')
    .max(3000, 'Message must be 3,000 characters or fewer.'),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'Please accept the Privacy Policy to submit your enquiry.',
    }),
  }),
  // Honeypot anti-spam field — must stay empty for real users
  website: z.string().max(200).optional().default(''),
});

export type BusinessEnquiryInput = z.infer<typeof businessEnquirySchema>;

/**
 * Market Price Record Schema — enforces price integrity bounds
 */
export const marketPriceBaseSchema = z.object({
  tradingDate: z
    .string()
    .trim()
    .regex(isoDateRegex, 'Trading date must use YYYY-MM-DD format.'),
  marketName: z
    .string()
    .trim()
    .min(2, 'Market name is required.')
    .max(120)
    .default('Guntur Mirchi Yard'),
  varietySlug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Variety slug is required.')
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Variety slug may only contain lowercase letters, numbers, and hyphens.'),
  varietyName: z.string().trim().min(2, 'Variety name is required.').max(120),
  tableType: priceTableTypeSchema.default('general'),
  grade: priceGradeSchema,
  minPrice: z.coerce
    .number({ invalid_type_error: 'Minimum price must be a number.' })
    .finite()
    .nonnegative('Minimum price cannot be negative.')
    .max(500_000, 'Price exceeds realistic upper bound (₹5,00,000/quintal).'),
  maxPrice: z.coerce
    .number({ invalid_type_error: 'Maximum price must be a number.' })
    .finite()
    .positive('Maximum price must be greater than zero.')
    .max(500_000, 'Price exceeds realistic upper bound (₹5,00,000/quintal).'),
  modalPrice: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().finite().nonnegative().max(500_000).nullable()
  ),
  avgPrice: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().finite().nonnegative().max(500_000).nullable()
  ),
  arrivalBags: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().finite().int().nonnegative().max(1_000_000).nullable()
  ),
  arrivalQuintals: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().finite().nonnegative().max(10_000_000).nullable()
  ),
  unit: z.string().trim().min(2).max(40).default('INR/quintal'),
  sourceName: z
    .string()
    .trim()
    .min(2, 'Source attribution is required.')
    .max(160),
  sourceType: priceSourceTypeSchema.default('manual'),
  dataStatus: dataStatusSchema.default('verified'),
  notes: z
    .string()
    .trim()
    .max(600)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const marketPriceSchema = marketPriceBaseSchema.superRefine((data, ctx) => {
  if (data.minPrice > data.maxPrice) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['minPrice'],
      message: 'Minimum price cannot exceed maximum price.',
    });
  }
  if (data.modalPrice !== null && (data.modalPrice < data.minPrice || data.modalPrice > data.maxPrice)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['modalPrice'],
      message: 'Modal price must fall between minimum and maximum price.',
    });
  }
  if (data.avgPrice !== null && (data.avgPrice < data.minPrice || data.avgPrice > data.maxPrice)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['avgPrice'],
      message: 'Average price must fall between minimum and maximum price.',
    });
  }
});

export type MarketPriceInput = z.infer<typeof marketPriceSchema>;

/**
 * Auth & Admin Schemas
 */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const enquiryUpdateSchema = z.object({
  status: enquiryStatusSchema.optional(),
  internalNotes: z.string().max(4000).optional(),
});

export const articleSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  title: z.string().trim().min(4).max(180),
  category: articleCategorySchema,
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(40_000),
  authorName: z.string().trim().min(2).max(120).default('Trading Desk'),
  readTimeMinutes: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().int().min(1).max(60).nullable()
  ),
  dataStatus: dataStatusSchema.default('verified'),
  status: publicationStatusSchema.default('draft'),
  publishedAt: z.string().optional().nullable(),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(260).optional().nullable(),
});

export const marketUpdateSchema = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(4).max(180),
  tradingDate: z.string().trim().regex(isoDateRegex),
  summary: z.string().trim().min(10).max(600),
  body: z.string().trim().min(20).max(20_000),
  marketName: z.string().trim().min(2).max(120).default('Guntur Mirchi Yard'),
  totalArrivalsBags: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().int().nonnegative().nullable()
  ),
  totalArrivalsQuintals: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.coerce.number().nonnegative().nullable()
  ),
  sentiment: marketSentimentSchema.default('unknown'),
  sourceName: z.string().trim().min(2).max(160),
  dataStatus: dataStatusSchema.default('verified'),
  status: publicationStatusSchema.default('draft'),
});

export const varietyUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  tradeCode: z.string().trim().max(40).nullable().optional(),
  shortName: z.string().trim().min(1).max(60).optional(),
  tagline: z.string().trim().min(4).max(240).optional(),
  description: z.string().trim().min(10).max(4000).optional(),
  origin: z.string().trim().max(180).optional(),
  physicalCharacteristics: z.array(z.string().trim().min(1).max(240)).max(20).optional(),
  applications: z.array(z.string().trim().min(1).max(240)).max(20).optional(),
  specs: z
    .object({
      podLength: z.string().trim().max(80).nullable().optional(),
      skinTexture: z.string().trim().max(120).nullable().optional(),
      stemOptions: z.string().trim().max(120).nullable().optional(),
      moistureMax: z.string().trim().max(60).nullable().optional(),
      shuMin: z.number().finite().nonnegative().nullable().optional(),
      shuMax: z.number().finite().nonnegative().nullable().optional(),
      shuSource: z.string().trim().max(200).nullable().optional(),
      astaMin: z.number().finite().nonnegative().nullable().optional(),
      astaMax: z.number().finite().nonnegative().nullable().optional(),
      astaSource: z.string().trim().max(200).nullable().optional(),
      foreignMatterMax: z.string().trim().max(60).nullable().optional(),
      brokenSeedMax: z.string().trim().max(60).nullable().optional(),
    })
    .optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  status: publicationStatusSchema.optional(),
});

export const productUpdateSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  category: productCategorySchema.optional(),
  summary: z.string().trim().min(6).max(400).optional(),
  description: z.string().trim().min(10).max(4000).optional(),
  packagingOptions: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  moqNote: z.string().trim().max(200).nullable().optional(),
  applications: z.array(z.string().trim().min(1).max(200)).max(20).optional(),
  status: publicationStatusSchema.optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

const nullableCleanUrl = z
  .string()
  .trim()
  .url('Must be a valid URL starting with https://')
  .or(z.literal(''))
  .nullable()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

export const siteSettingsUpdateSchema = z.object({
  legalEntity: z.string().trim().max(180).nullable().optional(),
  foundingLabel: z.string().trim().max(120).nullable().optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  whatsapp: z.string().trim().max(40).nullable().optional(),
  email: z.string().trim().email().or(z.literal('')).nullable().optional().transform((v) => (v && v.length > 0 ? v : null)),
  address: z.string().trim().max(300).nullable().optional(),
  businessHours: z.string().trim().max(160).nullable().optional(),
  socialLinks: z
    .object({
      linkedin: nullableCleanUrl,
      instagram: nullableCleanUrl,
      facebook: nullableCleanUrl,
      youtube: nullableCleanUrl,
      x: nullableCleanUrl,
    })
    .optional(),
  staleThresholdHours: z.coerce.number().int().min(6).max(240).optional(),
  headlineInternationalEnabled: z.boolean().optional(),
  verifiedCertifications: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
  verifiedExportRegions: z.array(z.string().trim().min(1).max(120)).max(40).optional(),
  enquiryNotificationEmail: z
    .string()
    .trim()
    .email()
    .or(z.literal(''))
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  relatedBrandNote: z.string().trim().max(260).nullable().optional(),
  relatedBrandUrl: nullableCleanUrl,
});

export const csvImportRequestSchema = z.object({
  csvText: z.string().min(10, 'CSV content is empty.').max(2_000_000, 'CSV exceeds 2 MB limit.'),
  mode: z.enum(['preview', 'commit']).default('preview'),
  defaultSourceName: z.string().trim().min(2).max(160).optional(),
  defaultDataStatus: dataStatusSchema.optional().default('verified'),
  defaultMarketName: z.string().trim().min(2).max(120).optional().default('Guntur Mirchi Yard'),
});
