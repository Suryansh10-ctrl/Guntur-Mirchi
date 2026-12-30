import { dayPreview, previewSize, sitePreview } from '@/lib/pictures/link-previews';
import { png } from '@/lib/pictures/png';
import { boardAt } from '@/lib/prices/board';
import { priceBook } from '@/lib/prices/source';

export const alt = 'Guntur chilli rates of one market day for five varieties.';
export const size = previewSize;
export const contentType = 'image/png';
export const revalidate = 600;

export default async function Image({ params }: { params: Promise<{ date: string }> }) {
  const [{ date }, { days }] = await Promise.all([params, priceBook()]);
  const at = days.findIndex((d) => d.marketDate === date);
  return png(at < 0 ? sitePreview() : dayPreview(boardAt(days, at)), size.width, size.height);
}
