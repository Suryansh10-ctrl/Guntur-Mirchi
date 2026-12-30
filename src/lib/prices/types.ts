import { z } from 'zod';

export const gradeNames = ['Medium', 'Medium Best', 'Best', 'Deluxe'] as const;
export type Grade = (typeof gradeNames)[number];

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Dates are written YYYY-MM-DD');

export const priceRowSchema = z
  .object({
    varietyId: z.string().min(1),
    /** Null until the team confirms what the sheet's main rates describe. */
    form: z.enum(['with-stem', 'stemless', 'fatki']).nullable(),
    grade: z.enum(gradeNames).nullable(),
    /** Rupees per quintal (100 kg). The sheet holds one price per grade, stored as both ends. */
    min: z.number().int().positive(),
    max: z.number().int().positive(),
  })
  .refine((row) => row.min <= row.max, { message: 'min is greater than max' });

/** Bags by kind. `any` means the sheet does not say which. */
export const bagsSchema = z.array(
  z.object({ kind: z.enum(['new', 'cold', 'any']), bags: z.number().int().nonnegative() }),
);

export const marketDaySchema = z.object({
  marketDate: isoDate,
  /** Null when the sheet has no time of day. No time is shown then. */
  publishedAt: z.string().datetime({ offset: true }).nullable(),
  source: z.string(),
  /** The sheet's own words, for example "50,000 New Arrivals". */
  arrivals: z.string().nullable(),
  /** Read from those words. Null when they are not clear enough to count. */
  bags: bagsSchema.nullable(),
  /** The sheet's own comment, for example "Market Steady". */
  note: z.string().nullable(),
  /** Read from the comment. Null when it is mixed or unclear. */
  sentiment: z.enum(['Firm', 'Steady', 'Weak']).nullable(),
  /** The sheet says the market was closed, and there are no prices. */
  closed: z.boolean(),
  /** The date as typed on the sheet, when it was corrected. */
  correctedFrom: z.string().nullable(),
  rows: z.array(priceRowSchema),
  isSample: z.boolean(),
});

export type PriceRow = z.infer<typeof priceRowSchema>;
export type Bags = z.infer<typeof bagsSchema>;
export type MarketDay = z.infer<typeof marketDaySchema>;
export type Sentiment = NonNullable<MarketDay['sentiment']>;
