import { NextResponse } from 'next/server';
import { getPublishedVarieties } from '@/lib/services/data-service';

export async function GET() {
  const items = await getPublishedVarieties();
  return NextResponse.json({ items });
}
