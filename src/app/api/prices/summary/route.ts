import { NextResponse } from 'next/server';
import { getMarketSummary } from '@/lib/services/data-service';

export async function GET() {
  try {
    const summary = await getMarketSummary();
    return NextResponse.json(summary, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
    });
  } catch (err) {
    console.error('[api/prices/summary]', err);
    return NextResponse.json(
      { error: 'Unable to load market summary.' },
      { status: 500 }
    );
  }
}
