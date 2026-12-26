import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { MarketPriceModel, PriceAuditLogModel } from '@/lib/db/models';
import { marketPriceSchema } from '@/lib/validation/schemas';

export async function GET(req: NextRequest) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: [], total: 0, configured: false });
  }

  await connectToDatabase();
  const limit = Math.min(200, Math.max(1, Number(req.nextUrl.searchParams.get('limit') ?? '100')));
  const status = req.nextUrl.searchParams.get('dataStatus');
  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.dataStatus = status;

  const docs = await MarketPriceModel.find(filter)
    .sort({ tradingDate: -1, recordedAtIst: -1, varietyName: 1 })
    .limit(limit)
    .lean();

  const items = docs.map((d) => ({
    id: String(d._id),
    tradingDate: d.tradingDate,
    marketName: d.marketName,
    varietySlug: d.varietySlug,
    varietyName: d.varietyName,
    tableType: d.tableType,
    grade: d.grade,
    minPrice: d.minPrice,
    maxPrice: d.maxPrice,
    modalPrice: d.modalPrice,
    avgPrice: d.avgPrice,
    arrivalBags: d.arrivalBags,
    arrivalQuintals: d.arrivalQuintals,
    unit: d.unit,
    sourceName: d.sourceName,
    sourceType: d.sourceType,
    dataStatus: d.dataStatus,
    recordedAtIst: new Date(d.recordedAtIst).toISOString(),
    notes: d.notes,
  }));

  return NextResponse.json({ items, total: items.length, configured: true });
}

export async function POST(req: NextRequest) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = marketPriceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Price record failed validation.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  await connectToDatabase();

  const duplicate = await MarketPriceModel.findOne({
    tradingDate: parsed.data.tradingDate,
    marketName: parsed.data.marketName,
    varietySlug: parsed.data.varietySlug,
    tableType: parsed.data.tableType,
    grade: parsed.data.grade,
    dataStatus: parsed.data.dataStatus,
  }).lean();

  if (duplicate) {
    return NextResponse.json(
      {
        error:
          'Duplicate price record already exists for this trading date, market, variety, table, grade, and status. Edit the existing record instead.',
        existingId: String(duplicate._id),
      },
      { status: 409 }
    );
  }

  const created = await MarketPriceModel.create({
    ...parsed.data,
    recordedAtIst: new Date(),
    createdBy: guard.session.userId,
    updatedBy: guard.session.userId,
  });

  await PriceAuditLogModel.create({
    priceRecordId: created._id,
    action: 'create',
    actorId: guard.session.userId,
    actorEmail: guard.session.email,
    summary: `Added ${parsed.data.varietyName} (${parsed.data.grade}, ${parsed.data.tableType}) for ${parsed.data.tradingDate}: ₹${parsed.data.minPrice}–₹${parsed.data.maxPrice}`,
    newValues: parsed.data,
  });

  return NextResponse.json(
    {
      ok: true,
      id: String(created._id),
    },
    { status: 201 }
  );
}
