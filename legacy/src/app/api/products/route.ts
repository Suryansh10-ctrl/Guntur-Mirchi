import { NextResponse } from 'next/server';
import { getPublishedProducts } from '@/lib/services/data-service';

export async function GET() {
  const items = await getPublishedProducts();
  return NextResponse.json({ items });
}
