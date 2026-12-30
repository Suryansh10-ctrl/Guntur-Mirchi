import { previewSize, sitePreview, varietyPreview } from '@/lib/pictures/link-previews';
import { png } from '@/lib/pictures/png';
import { varieties, varietyBy } from '@/lib/varieties';

export const alt = 'One chilli variety on its own colour, with its usual heat and colour value.';
export const size = previewSize;
export const contentType = 'image/png';

export const generateStaticParams = () => varieties.map((v) => ({ slug: v.id }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const variety = varietyBy((await params).slug);
  return png(variety ? varietyPreview(variety) : sitePreview(), size.width, size.height);
}
