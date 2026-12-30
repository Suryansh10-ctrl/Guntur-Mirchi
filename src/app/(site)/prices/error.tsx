'use client';

import { NoRates } from '@/components/prices/no-rates';

export default function PricesError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <NoRates>
      <button type="button" onClick={retry} className="inline-flex min-h-11 cursor-pointer items-center link">
        Try again
      </button>
    </NoRates>
  );
}
