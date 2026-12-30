import { previewSize, sitePreview } from '@/lib/pictures/link-previews';
import { png } from '@/lib/pictures/png';

export const alt = 'Guntur Mirchi. Five red plots divided by ivory paths, each with the name of a chilli variety.';
export const size = previewSize;
export const contentType = 'image/png';

export default function Image() {
  return png(sitePreview(), size.width, size.height);
}
