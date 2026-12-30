import { z } from 'zod';
import { site } from './site';
import { soldAs, varieties } from './varieties';

export const buyerTypes = [
  { id: 'buyer', label: 'Buyer', text: 'For your own kitchen, shop or factory' },
  { id: 'trader', label: 'Trader', text: 'You buy and sell within India' },
  { id: 'exporter', label: 'Exporter', text: 'You ship chillies out of India' },
  { id: 'importer', label: 'Importer', text: 'You receive them in another country' },
  { id: 'bulk', label: 'Bulk purchaser', text: 'You need full truck or container loads' },
] as const;

export const units = ['bags', 'quintals', 'tonnes', 'kg'] as const;
export const grades = ['Medium', 'Medium Best', 'Best', 'Deluxe'] as const;

const limits = { name: 80, company: 80, country: 60, destination: 80, phone: 30, email: 120, note: 600 };

const text = (max: number) => z.string().trim().max(max).catch('');
const oneOf = (values: readonly string[]) =>
  z
    .string()
    .refine((value) => values.includes(value))
    .catch('');

/** Values from the address bar. Anything unexpected becomes blank, never an error. */
export const enquirySchema = z.object({
  type: oneOf(buyerTypes.map((t) => t.id)),
  name: text(limits.name),
  company: text(limits.company),
  variety: oneOf(varieties.map((v) => v.id)),
  form: oneOf(soldAs),
  grade: oneOf(grades),
  quantity: z.string().trim().regex(/^\d{1,7}(\.\d{1,2})?$/).catch(''),
  unit: z.enum(units).catch('bags'),
  sample: oneOf(['yes']),
  note: text(limits.note),
  country: text(limits.country),
  destination: text(limits.destination),
  phone: text(limits.phone),
  email: text(limits.email),
  /** Permission for promotional emails. Only the visitor may tick it: see `fromLink`. */
  offers: oneOf(['yes']),
});
export type Enquiry = z.infer<typeof enquirySchema>;

/** Answers carried in a link. A link can fill in the form, but it can never give permission. */
export const fromLink = (values: unknown): Enquiry => ({ ...enquirySchema.parse(values), offers: '' });

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;
export const enquiryFields = Object.keys(enquirySchema.shape) as (keyof Enquiry)[];

const labels: Partial<Record<keyof Enquiry, string>> = {
  name: 'name',
  company: 'company name',
  country: 'country',
  destination: 'city or port',
  phone: 'phone number',
  email: 'email address',
  note: 'note',
};

/** What stops an enquiry from being answered. Every message says how to put it right. */
export function checkEnquiry(e: Record<keyof Enquiry, string>): EnquiryErrors {
  const errors: EnquiryErrors = {};
  for (const [field, max] of Object.entries(limits) as [keyof typeof limits, number][]) {
    const over = e[field].trim().length - max;
    if (over > 0) errors[field] = `Shorten the ${labels[field]} by ${over} characters. ${max} is the most it can hold.`;
  }
  if (!e.name.trim()) errors.name = 'Write your name, so we know who to ask for.';

  const quantity = e.quantity.trim();
  if (quantity && !/^\d{1,7}(\.\d{1,2})?$/.test(quantity)) {
    errors.quantity = 'Write the quantity as a plain number, for example 20 or 2.5. Choose the unit beside it.';
  }

  const [phone, email] = [e.phone.trim(), e.email.trim()];
  const digits = phone.replace(/\D/g, '').length;
  if (!phone && !email) {
    errors.phone = 'Give a phone number or an email address, so we can reply.';
  } else if (phone && !errors.phone && (digits < 8 || digits > 15 || !/^[+()\d\s./-]+$/.test(phone))) {
    errors.phone = 'Check the number. Include the country code, for example +91 93905 72590.';
  }
  if (email && !errors.email && !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/.test(email)) {
    errors.email = 'Check the email address. It should look like name@company.com.';
  }
  return errors;
}

/** The enquiry as plain text, for WhatsApp, email and our own inbox. Blank answers are left out. */
export function enquiryMessage(e: Enquiry): string {
  const type = buyerTypes.find((t) => t.id === e.type)?.label;
  const variety = varieties.find((v) => v.id === e.variety)?.name;
  return [
    'Enquiry for Guntur Mirchi',
    type && `I am: ${type}`,
    e.name && `Name: ${e.name}`,
    e.company && `Company: ${e.company}`,
    variety && `Variety: ${variety}`,
    e.form && `Form: ${e.form}`,
    e.grade && `Grade: ${e.grade}`,
    e.quantity && `Quantity: ${e.quantity} ${e.unit}`,
    e.sample && 'Sample: yes, before I decide',
    e.note && `Details: ${e.note}`,
    (e.destination || e.country) && `Destination: ${[e.destination, e.country].filter(Boolean).join(', ')}`,
    e.phone && `Phone: ${e.phone}`,
    e.email && `Email: ${e.email}`,
    e.email && e.offers && 'Emails about new products and offers: yes',
  ]
    .filter(Boolean)
    .join('\n');
}

export const whatsappHref = (message: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

export const emailHref = (message: string) =>
  `mailto:${site.email}?subject=${encodeURIComponent('Chilli enquiry')}&body=${encodeURIComponent(message)}`;
