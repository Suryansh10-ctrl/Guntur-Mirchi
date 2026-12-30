import type { ComponentType } from 'react';

export interface Article {
  slug: string;
  title: string;
  /** One or two sentences for the list, search engines and shared links. */
  summary: string;
  published: string;
  tone: string;
  load: () => Promise<{ default: ComponentType }>;
}

/** Newest first. The text is in content/insights. */
export const articles: Article[] = [
  {
    slug: 'seven-years-of-prices',
    title: 'What seven years of Guntur prices show',
    summary:
      'The same grade of 334 Sannam has been worth ₹10,000 and ₹32,000 a quintal. Five varieties, year by year, from our own rate sheet.',
    published: '2026-12-30',
    tone: 'bg-tone-teja',
    load: () => import('../../content/insights/seven-years-of-prices.mdx'),
  },
  {
    slug: 'summer-closing',
    title: 'The yard closes for a month every summer',
    summary: 'When it shut and reopened in each of the last five years, and what the price did in between.',
    published: '2026-12-30',
    tone: 'bg-tone-byadgi',
    load: () => import('../../content/insights/summer-closing.mdx'),
  },
  {
    slug: 'how-to-read-the-rate',
    title: 'How to read a Guntur chilli rate',
    summary: 'Quintals, lakhs, grades and the five costs that are not in the number.',
    published: '2026-12-30',
    tone: 'bg-tone-334',
    load: () => import('../../content/insights/how-to-read-the-rate.mdx'),
  },
];
