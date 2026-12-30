'use client';

import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-xs uppercase tracking-[0.24em] text-copper-light mb-3">
        Application Error
      </p>
      <h1 className="font-display text-4xl sm:text-5xl mb-4">
        Something interrupted this request.
      </h1>
      <p className="text-sm text-neutral-warm max-w-md mb-8">
        Please retry. If the issue persists, contact the trading desk through our enquiry
        page.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-chilli hover:bg-chilli-hover text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em] cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-charcoal-border hover:border-copper-light text-ivory px-5 py-3 text-xs uppercase tracking-[0.14em]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
