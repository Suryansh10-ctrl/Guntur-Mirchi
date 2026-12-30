import type { Metadata } from 'next';
import { NoRates } from '@/components/prices/no-rates';
import { PriceBoard } from '@/components/prices/price-board';
import { PriceChart } from '@/components/prices/price-chart';
import { boardAt, seriesUntil } from '@/lib/prices/board';
import { indiaDate } from '@/lib/prices/clock';
import { longDate } from '@/lib/prices/format';
import { closureAfter, priceBook } from '@/lib/prices/source';

export async function generateMetadata(): Promise<Metadata> {
  const { days } = await priceBook();
  const date = days.length ? `, ${longDate(days.at(-1)!.marketDate)}` : '';
  return {
    title: `Guntur chilli prices${date}`,
    description: `Dried red chilli rates in Guntur${date}: Teja S17, 334 Sannam, 341, Byadgi, Devanur Deluxe, Armoor and fatki, by grade, with a year of price history.`,
    alternates: { canonical: '/prices' },
  };
}

export default async function PricesPage() {
  const book = await priceBook();
  if (!book.days.length) return <NoRates />;
  const series = seriesUntil(book.days);
  return (
    <>
      <PriceBoard
        board={boardAt(book.days)}
        series={series}
        dates={book.days.map((d) => d.marketDate)}
        readAt={book.readAt}
        connected={book.connected}
        renderedOn={indiaDate(new Date())}
        closure={closureAfter(book)}
      />
      <div className="h-3 md:h-6 print:hidden" />
      <PriceChart series={series} />
      <div className="h-3 md:h-6 print:hidden" />
    </>
  );
}
