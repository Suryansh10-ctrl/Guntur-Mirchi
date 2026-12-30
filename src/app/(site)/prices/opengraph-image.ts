import { dayPreview, previewSize } from '@/lib/pictures/link-previews';
import { png } from '@/lib/pictures/png';
import { latestBoard } from '@/lib/prices/source';

export const alt = 'The latest Guntur chilli rates for five varieties, with their date.';
export const size = previewSize;
export const contentType = 'image/png';
export const revalidate = 600;

export default async function Image() {
  return png(dayPreview(await latestBoard()), size.width, size.height);
}
