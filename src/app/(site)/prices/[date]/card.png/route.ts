import { cardSize, priceCard } from '@/lib/pictures/price-card';
import { png } from '@/lib/pictures/png';
import { boardAt } from '@/lib/prices/board';
import { priceBook } from '@/lib/prices/source';

/** The rates of one market day as a picture, to save and send on WhatsApp. */
export async function GET(_request: Request, { params }: { params: Promise<{ date: string }> }) {
  const [{ date }, { days }] = await Promise.all([params, priceBook()]);
  const at = days.findIndex((d) => d.marketDate === date);
  if (at < 0) return new Response('There are no rates for this date.', { status: 404 });
  return png(priceCard(boardAt(days, at)), cardSize.width, cardSize.height, {
    'Content-Disposition': `inline; filename="guntur-chilli-rates-${date}.png"`,
    // A correction on the sheet shows up within ten minutes, as on the page itself.
    'Cache-Control': 'public, max-age=600',
  });
}
