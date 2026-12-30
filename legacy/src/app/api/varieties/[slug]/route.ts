import { NextResponse } from 'next/server';
import { getVarietyBySlug } from '@/lib/services/data-service';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const variety = await getVarietyBySlug(slug);
  if (!variety) {
    return NextResponse.json({ error: 'Variety not found.' }, { status: 404 });
  }
  return NextResponse.json({ item: variety });
}
