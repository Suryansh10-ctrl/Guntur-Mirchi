import { describe, it, expect } from 'vitest';
import { businessEnquirySchema, marketPriceSchema } from '@/lib/validation/schemas';
import { hashPassword, verifyPassword } from '@/lib/auth/password';

describe('businessEnquirySchema', () => {
  const validPayload = {
    fullName: 'Anil Kumar',
    company: 'Deccan Spice Exports',
    email: 'buyer@deccanspice.example',
    phone: '+91 98765 43210',
    country: 'India',
    enquiryType: 'export' as const,
    productOrVariety: 'Teja (S17)',
    estimatedQuantity: 25,
    quantityUnit: 'metric_ton' as const,
    message: 'Looking for stemless Teja S17 lots with moisture spec confirmation.',
    consentAccepted: true as const,
    website: '',
  };

  it('accepts a complete valid business enquiry', () => {
    const res = businessEnquirySchema.safeParse(validPayload);
    expect(res.success).toBe(true);
  });

  it('rejects enquiry when consentAccepted is false', () => {
    const res = businessEnquirySchema.safeParse({
      ...validPayload,
      consentAccepted: false,
    });
    expect(res.success).toBe(false);
  });

  it('rejects invalid email and non-positive quantity', () => {
    const res = businessEnquirySchema.safeParse({
      ...validPayload,
      email: 'not-an-email',
      estimatedQuantity: 0,
    });
    expect(res.success).toBe(false);
  });

  it('rejects short messages under 10 characters', () => {
    const res = businessEnquirySchema.safeParse({
      ...validPayload,
      message: 'Hi',
    });
    expect(res.success).toBe(false);
  });
});

describe('marketPriceSchema', () => {
  const validPrice = {
    tradingDate: '2026-12-26',
    marketName: 'Guntur Mirchi Yard',
    varietySlug: 'teja-s17',
    varietyName: 'Teja (S17)',
    tableType: 'general' as const,
    grade: 'best' as const,
    minPrice: 16000,
    maxPrice: 19000,
    modalPrice: 17500,
    avgPrice: null,
    arrivalBags: 1200,
    arrivalQuintals: null,
    unit: 'INR/quintal',
    sourceName: 'Verified Desk Bulletin',
    sourceType: 'manual' as const,
    dataStatus: 'verified' as const,
  };

  it('accepts a valid price record', () => {
    const res = marketPriceSchema.safeParse(validPrice);
    expect(res.success).toBe(true);
  });

  it('rejects when minPrice exceeds maxPrice', () => {
    const res = marketPriceSchema.safeParse({
      ...validPrice,
      minPrice: 21000,
      maxPrice: 19000,
    });
    expect(res.success).toBe(false);
  });

  it('rejects when modalPrice falls outside [minPrice, maxPrice]', () => {
    const res = marketPriceSchema.safeParse({
      ...validPrice,
      modalPrice: 25000,
    });
    expect(res.success).toBe(false);
  });

  it('rejects malformed trading dates', () => {
    const res = marketPriceSchema.safeParse({
      ...validPrice,
      tradingDate: '26-12-2026',
    });
    expect(res.success).toBe(false);
  });
});

describe('password hashing', () => {
  it('hashes with bcrypt and verifies accurately', async () => {
    const hash = await hashPassword('StrongSecret#2026');
    expect(hash).not.toBe('StrongSecret#2026');
    expect(await verifyPassword('StrongSecret#2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword', hash)).toBe(false);
  });
});
