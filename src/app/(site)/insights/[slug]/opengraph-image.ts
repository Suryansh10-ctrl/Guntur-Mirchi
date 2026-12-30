import { articles } from '@/lib/articles';
import { articlePreview, previewSize, sitePreview } from '@/lib/pictures/link-previews';
import { png } from '@/lib/pictures/png';

export const alt = 'The title of the article on a red field.';
export const size = previewSize;
export const contentType = 'image/png';

export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  return png(article ? articlePreview(article) : sitePreview(), size.width, size.height);
}
