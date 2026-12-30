import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/components/site/footer';
import { SiteHeader } from '@/components/site/header';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-chilli text-husk">
        <div className="wrap flex min-h-[70vh] flex-col justify-end pt-24 pb-14 md:pb-24">
          <h1 className="type-hero">There is nothing at this address.</h1>
          <p className="mt-6 max-w-[48ch] type-lead">The page may have moved when the site was rebuilt.</p>
          <p className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/prices" className="btn bg-husk text-soil">
              See the latest rates
            </Link>
            <Link href="/" className="inline-flex min-h-11 items-center link">
              Go to the homepage
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
