import { describe, expect, it } from 'vitest';
import { mergeDraft } from '@/components/enquiry/draft';
import { checkEnquiry, emailHref, enquiryMessage, enquirySchema, fromLink, whatsappHref } from '@/lib/enquiry';
import { rateLimit } from '@/lib/rate-limit';

const blank = enquirySchema.parse({});
const full = { ...blank, name: 'Test Buyer', phone: '+91 93905 72590' };

describe('enquiry message', () => {
  it('fills in from the homepage bar', () => {
    const e = enquirySchema.parse({ variety: 'teja-s17', quantity: '20', unit: 'tonnes', destination: 'Hamburg' });
    expect(enquiryMessage(e)).toBe('Enquiry for Guntur Mirchi\nVariety: Teja S17\nQuantity: 20 tonnes\nDestination: Hamburg');
  });

  it('turns unexpected values into blanks, never an error', () => {
    const e = enquirySchema.parse({ type: 'spy', variety: ['a', 'b'], grade: 'Ultra', quantity: '-4', unit: 'boats', destination: 'x'.repeat(500) });
    expect(e).toEqual(blank);
    expect(enquiryMessage(e)).toBe('Enquiry for Guntur Mirchi');
  });

  it('escapes the message in both links', () => {
    const text = 'Teja & 334?\nHamburg';
    expect(whatsappHref(text)).toBe('https://wa.me/919390572590?text=Teja%20%26%20334%3F%0AHamburg');
    expect(emailHref(text)).toContain('body=Teja%20%26%20334%3F%0AHamburg');
  });
});

describe('permission for promotional emails', () => {
  const buyer = { ...full, email: 'buyer@example.com' };

  it('is never given by a link', () => {
    expect(fromLink({ variety: 'byadgi', offers: 'yes' })).toMatchObject({ variety: 'byadgi', offers: '' });
  });

  it('is in the message only when the buyer ticked it', () => {
    expect(enquiryMessage(buyer)).not.toContain('offers');
    expect(enquiryMessage({ ...buyer, offers: 'yes' })).toContain('Emails about new products and offers: yes');
  });
});

describe('checking an enquiry', () => {
  it('needs a name and one way to reply', () => {
    expect(Object.keys(checkEnquiry(blank))).toEqual(['name', 'phone']);
    expect(checkEnquiry(full)).toEqual({});
    expect(checkEnquiry({ ...full, phone: '', email: 'buyer@example.com' })).toEqual({});
  });

  it('says how to put each answer right', () => {
    expect(checkEnquiry({ ...full, quantity: 'twenty' }).quantity).toMatch(/plain number/);
    expect(checkEnquiry({ ...full, phone: '12' }).phone).toMatch(/country code/);
    expect(checkEnquiry({ ...full, email: 'buyer@example' }).email).toMatch(/name@company\.com/);
    expect(checkEnquiry({ ...full, note: 'x'.repeat(612) }).note).toMatch(/by 12 characters/);
  });
});

describe('the saved draft', () => {
  const link = enquirySchema.parse({ variety: 'byadgi' });
  const saved = (from: typeof blank, values: Partial<typeof blank>) =>
    JSON.stringify({ link: JSON.stringify(from), values: { ...from, ...values } });

  it('comes back after a reload', () => {
    expect(mergeDraft(saved(link, { variety: '341', name: 'Test Buyer' }), link)).toMatchObject({ variety: '341', name: 'Test Buyer' });
  });

  it('gives way to what a new link says, and keeps the rest', () => {
    expect(mergeDraft(saved(blank, { variety: '341', name: 'Test Buyer' }), link)).toMatchObject({ variety: 'byadgi', name: 'Test Buyer' });
  });

  it('ignores damaged or unexpected data', () => {
    expect(mergeDraft('{oops', link)).toEqual(link);
    expect(mergeDraft(JSON.stringify({ link: JSON.stringify(link), values: { name: 4, evil: 'x' } }), link)).toEqual(link);
  });
});

it('lets five enquiries through, then waits', () => {
  const allow = rateLimit(5, 60_000);
  expect(Array.from({ length: 6 }, () => allow('a'))).toEqual([true, true, true, true, true, false]);
  expect(allow('b')).toBe(true);
});
