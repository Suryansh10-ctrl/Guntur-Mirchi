import type { ComponentType } from 'react';

export interface Policy {
  slug: string;
  title: string;
  description: string;
  load: () => Promise<{ default: ComponentType }>;
}

/** Carried over from the current site. The text is in content/policies. */
export const policies: Policy[] = [
  {
    slug: 'privacy',
    title: 'Privacy',
    description: 'What this website keeps, what we do with an enquiry, and how to correct what we hold about you.',
    load: () => import('../../content/policies/privacy.mdx'),
  },
  {
    slug: 'terms',
    title: 'Terms',
    description: 'The terms for using this website and buying from Guntur Mirchi Company, under the laws of India.',
    load: () => import('../../content/policies/terms.mdx'),
  },
  {
    slug: 'shipping',
    title: 'Shipping',
    description: 'How parcels are sent within India and abroad, and when they leave Guntur.',
    load: () => import('../../content/policies/shipping.mdx'),
  },
  {
    slug: 'refunds',
    title: 'Refunds and cancellations',
    description: 'When an order can be cancelled, and what to do if the goods arrive damaged or are not as expected.',
    load: () => import('../../content/policies/refunds.mdx'),
  },
];
