import Link from 'next/link';
import { BrandSymbol } from '@/components/brand/Logo';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col items-center justify-center px-6 py-20 text-center">
      <BrandSymbol variant="light-on-dark" size={56} className="mb-8" />
      <p className="text-xs uppercase tracking-[0.24em] text-copper-light mb-3">
        Error 404 · Route Not Found
      </p>
      <h1 className="font-display text-4xl sm:text-6xl leading-[1.06] mb-4">
        This ledger page does not exist.
      </h1>
      <p className="text-sm text-neutral-warm max-w-md leading-relaxed mb-8">
        The link may have moved or been retired. Return to the main site, inspect daily
        market prices, or open a business enquiry.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em] transition-colors"
        >
          Return Home
        </Link>
        <Link
          href="/market-prices"
          className="border border-charcoal-border hover:border-copper-light text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em] transition-colors"
        >
          Market Prices
        </Link>
        <Link
          href="/enquiry"
          className="border border-charcoal-border hover:border-copper-light text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em] transition-colors"
        >
          Business Enquiry
        </Link>
      </div>
    </div>
  );
}
