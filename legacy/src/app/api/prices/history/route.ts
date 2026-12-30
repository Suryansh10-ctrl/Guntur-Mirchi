import { NextRequest, NextResponse } from 'next/server';
import { getPriceHistory } from '@/lib/services/data-service';
import { priceGradeSchema } from '@/lib/validation/schemas';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const gradeParsed = sp.get('grade')
      ? priceGradeSchema.safeParse(sp.get('grade'))
      : null;

    // Never mix demonstration rows into verified/historical series!
    const includeDemoOnly = sp.get('series') === 'demonstration';

    const items = await getPriceHistory({
      variety: sp.get('variety') ?? undefined,
      grade: gradeParsed?.success ? gradeParsed.data : undefined,
      from: sp.get('from') ?? undefined,
      to: sp.get('to') ?? undefined,
      includeDemoOnly,
    });

    return NextResponse.json(
      {
        series: includeDemoOnly ? 'demonstration' : 'verified_and_historical',
        items,
      },
      { headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300' } }
    );
  } catch (err) {
    console.error('[api/prices/history]', err);
    return NextResponse.json(
      { error: 'Unable to load price history.' },
      { status: 500 }
    );
  }
}
