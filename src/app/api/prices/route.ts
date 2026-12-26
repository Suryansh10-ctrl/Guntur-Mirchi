import { NextRequest, NextResponse } from 'next/server';
import { queryMarketPrices } from '@/lib/services/data-service';
import {
  dataStatusSchema,
  priceGradeSchema,
  priceTableTypeSchema,
} from '@/lib/validation/schemas';

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const tableParsed = sp.get('tableType')
      ? priceTableTypeSchema.safeParse(sp.get('tableType'))
      : null;
    const gradeParsed = sp.get('grade')
      ? priceGradeSchema.safeParse(sp.get('grade'))
      : null;
    const rawStatus = sp.get('dataStatus');
    const statusParsed =
      rawStatus && rawStatus !== 'verified_and_historical'
        ? dataStatusSchema.safeParse(rawStatus)
        : null;

    const result = await queryMarketPrices({
      variety: sp.get('variety') ?? undefined,
      tableType: tableParsed?.success ? tableParsed.data : undefined,
      grade: gradeParsed?.success ? gradeParsed.data : undefined,
      from: sp.get('from') ?? undefined,
      to: sp.get('to') ?? undefined,
      dataStatus: statusParsed?.success
        ? statusParsed.data
        : 'verified_and_historical',
      search: sp.get('search') ?? undefined,
      sort: sp.get('sort') ?? 'tradingDate',
      order: sp.get('order') === 'asc' ? 'asc' : 'desc',
      page: Number(sp.get('page') ?? '1'),
      limit: Number(sp.get('limit') ?? '50'),
    });

    return NextResponse.json(result, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' },
    });
  } catch (err) {
    console.error('[api/prices]', err);
    return NextResponse.json(
      { error: 'Unable to load market prices right now.' },
      { status: 500 }
    );
  }
}
