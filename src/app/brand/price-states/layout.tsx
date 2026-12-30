import { notFound } from 'next/navigation';

/** These boards show changed prices to test each state. The launch build leaves them out. */
export default function PriceStatesLayout({ children }: { children: React.ReactNode }) {
  if (process.env.SITE_LAUNCH === 'true') notFound();
  return children;
}
