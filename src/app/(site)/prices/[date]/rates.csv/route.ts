import { boardAt } from '@/lib/prices/board';
import { boardCsv } from '@/lib/prices/share';
import { priceBook } from '@/lib/prices/source';

export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const [{ date }, { days }] = await Promise.all([params, priceBook()]);
  const at = days.findIndex((d) => d.marketDate === date);
  if (at < 0) return new Response('There are no rates for this date.', { status: 404 });
  // The mark at the start tells Excel the file is UTF-8.
  return new Response(`\uFEFF${boardCsv(boardAt(days, at))}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="guntur-chilli-rates-${date}.csv"`,
    },
  });
}
