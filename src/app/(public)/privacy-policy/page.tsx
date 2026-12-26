import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for Guntur Mirchi enquiry records and website usage.',
  alternates: { canonical: '/privacy-policy' },
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  return (
    <section className="surface-ivory bg-ivory text-dark">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-6">
        <p className="text-xs uppercase tracking-[0.22em] text-copper-dark font-medium">
          Legal · Draft Pending Owner Legal Review
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-dark">Privacy Policy</h1>
        <p className="text-xs text-muted-umber">
          Entity: {settings.legalEntity ?? '[Pending Owner Legal Entity Confirmation]'}
        </p>
        <div className="space-y-5 text-sm text-muted-umber leading-relaxed border-t border-ivory-border pt-6">
          <p>
            This policy describes how {settings.brandName} handles personal and business
            information submitted through this website, including the Business Enquiry
            form.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">1. Information Collected</h2>
          <p>
            When you submit an enquiry, we collect your name, company name, business email
            address, phone number, country, product or variety of interest, estimated
            quantity, and message. We also store a consent timestamp and a salted hash of
            the requester&apos;s network address purely for rate limiting and spam prevention.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">2. How Information Is Used</h2>
          <p>
            Enquiry details are stored in our database and routed to authorized trading
            desk personnel solely to respond to your request, maintain correspondence
            history, and prevent automated abuse.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">3. Cookies &amp; Security</h2>
          <p>
            Public browsing does not require authentication cookies. Only authorized
            administrators receive an HTTP-only session cookie when signing into the
            administrative workspace.
          </p>
          <h2 className="font-display text-2xl text-dark pt-2">4. Contact &amp; Legal Review</h2>
          <p>
            Questions regarding deletion or correction of enquiry data can be directed to{' '}
            {settings.email ?? 'the verified contact email once published'}. Final policy
            wording should be reviewed by legal counsel before production launch.
          </p>
        </div>
      </div>
    </section>
  );
}
