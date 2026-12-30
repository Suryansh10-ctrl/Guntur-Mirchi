import { artwork, type ArtworkName } from '@/lib/pictures/applications';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(artwork).map((name) => ({ file: `${name}.svg` }));
}

/** The printed pieces as SVG at their finished size, ready for a printer. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const name = (await params).file.replace(/\.svg$/, '') as ArtworkName;
  return new Response(artwork[name].draw(), { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
}
