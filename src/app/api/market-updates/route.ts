import { NextResponse } from 'next/server';
import { getPublishedMarketUpdates } from '@/lib/services/data-service';

export async function GET() {
  const items = await getPublishedMarketUpdates(50);
  return NextResponse.json({ items });
}
