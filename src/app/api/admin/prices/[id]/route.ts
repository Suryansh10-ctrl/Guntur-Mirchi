import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { MarketPriceModel, PriceAuditLogModel } from '@/lib/db/models';
import { marketPriceSchema } from '@/lib/validation/schemas';
import { isValidObjectId } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid record ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = marketPriceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Updated record failed validation.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const existing = await MarketPriceModel.findById(id).lean();
  if (!existing) {
    return NextResponse.json({ error: 'Price record not found.' }, { status: 404 });
  }

  const conflict = await MarketPriceModel.findOne({
    _id: { $ne: id },
    tradingDate: parsed.data.tradingDate,
    marketName: parsed.data.marketName,
    varietySlug: parsed.data.varietySlug,
    tableType: parsed.data.tableType,
    grade: parsed.data.grade,
    dataStatus: parsed.data.dataStatus,
  }).lean();

  if (conflict) {
    return NextResponse.json(
      { error: 'Another record already exists with the same key fields.' },
      { status: 409 }
    );
  }

  await MarketPriceModel.updateOne(
    { _id: id },
    {
      $set: {
        ...parsed.data,
        recordedAtIst: new Date(),
        updatedBy: guard.session.userId,
      },
    }
  );

  await PriceAuditLogModel.create({
    priceRecordId: existing._id,
    action: 'update',
    actorId: guard.session.userId,
    actorEmail: guard.session.email,
    summary: `Updated ${parsed.data.varietyName} (${parsed.data.grade}) for ${parsed.data.tradingDate}: ₹${parsed.data.minPrice}–₹${parsed.data.maxPrice}`,
    previousValues: {
      minPrice: existing.minPrice,
      maxPrice: existing.maxPrice,
      modalPrice: existing.modalPrice,
      avgPrice: existing.avgPrice,
      dataStatus: existing.dataStatus,
    },
    newValues: {
      minPrice: parsed.data.minPrice,
      maxPrice: parsed.data.maxPrice,
      modalPrice: parsed.data.modalPrice,
      avgPrice: parsed.data.avgPrice,
      dataStatus: parsed.data.dataStatus,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid record ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  await connectToDatabase();
  const deleted = await MarketPriceModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: 'Price record not found.' }, { status: 404 });
  }

  await PriceAuditLogModel.create({
    priceRecordId: deleted._id,
    action: 'delete',
    actorId: guard.session.userId,
    actorEmail: guard.session.email,
    summary: `Deleted ${deleted.varietyName} (${deleted.grade}) for ${deleted.tradingDate}`,
    previousValues: {
      minPrice: deleted.minPrice,
      maxPrice: deleted.maxPrice,
      dataStatus: deleted.dataStatus,
    },
  });

  return NextResponse.json({ ok: true });
}
