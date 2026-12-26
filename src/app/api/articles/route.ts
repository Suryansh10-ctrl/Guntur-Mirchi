import { NextRequest, NextResponse } from 'next/server';
import { getPublishedArticles } from '@/lib/services/data-service';

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get('category') ?? undefined;
  const items = await getPublishedArticles({ category, limit: 50 });
  return NextResponse.json({ items });
}
