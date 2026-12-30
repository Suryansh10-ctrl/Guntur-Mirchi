'use server';

import { headers } from 'next/headers';
import { checkEnquiry, enquiryFields, type Enquiry, type EnquiryErrors, enquiryMessage, enquirySchema } from '@/lib/enquiry';
import { mailReady, sendMail } from '@/lib/mail';
import { rateLimit } from '@/lib/rate-limit';
import { varietyBy } from '@/lib/varieties';

export type EnquiryResult =
  | { status: 'idle' }
  | { status: 'invalid'; errors: EnquiryErrors; values: Enquiry }
  | { status: 'failed'; reason: 'inbox' | 'refused' | 'busy'; values: Enquiry }
  | { status: 'sent'; message: string };

const allow = rateLimit(5, 10 * 60_000);

/** Checks the enquiry again on the server, then sends it. "Sent" means the email provider accepted it. */
export async function sendEnquiry(_: EnquiryResult, form: FormData): Promise<EnquiryResult> {
  const value = (name: string) => {
    const found = form.get(name);
    return typeof found === 'string' ? found : '';
  };
  const raw = Object.fromEntries(enquiryFields.map((field) => [field, value(field)])) as Record<keyof Enquiry, string>;

  // Sent back with every problem, so nothing is lost when the page works without JavaScript.
  const values = raw as Enquiry;

  // A field people cannot see, and a form filled in under three seconds: both point to a script.
  const seconds = (Date.now() - Number(value('opened'))) / 1000;
  if (value('website') || !(seconds > 3)) return { status: 'failed', reason: 'refused', values };

  const errors = checkEnquiry(raw);
  if (Object.keys(errors).length) return { status: 'invalid', errors, values };
  if (!mailReady()) return { status: 'failed', reason: 'inbox', values };

  const visitor = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!allow(visitor)) return { status: 'failed', reason: 'busy', values };

  const enquiry = enquirySchema.parse(raw);
  const about = [varietyBy(enquiry.variety)?.name, enquiry.quantity && `${enquiry.quantity} ${enquiry.unit}`, enquiry.country];
  const message = enquiryMessage(enquiry);
  try {
    await sendMail({
      subject: ['Enquiry', ...about.filter(Boolean)].join(', ').replace(/[\r\n]+/g, ' '),
      text: message,
      replyTo: enquiry.email || undefined,
    });
    return { status: 'sent', message };
  } catch (error) {
    console.error('An enquiry could not be sent.', error instanceof Error ? error.message : error);
    return { status: 'failed', reason: 'inbox', values };
  }
}
