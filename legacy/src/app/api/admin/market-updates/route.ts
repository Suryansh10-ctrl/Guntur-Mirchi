import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { MarketUpdateModel } from '@/lib/db/models';
import { marketUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: [], configured: false });
  }

  await connectToDatabase();
  const docs = await MarketUpdateModel.find().sort({ tradingDate: -1 }).limit(100).lean();
  const items = docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    tradingDate: d.tradingDate,
    summary: d.summary,
    body: d.body,
    marketName: d.marketName,
    totalArrivalsBags: d.totalArrivalsBags,
    totalArrivalsQuintals: d.totalArrivalsQuintals,
    sentiment: d.sentiment,
    sourceName: d.sourceName,
    dataStatus: d.dataStatus,
    status: d.status,
    publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString() : null,
  }));

  return NextResponse.json({ items, configured: true });
}

export async function POST(req: NextRequest) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = marketUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const exists = await MarketUpdateModel.findOne({ slug: parsed.data.slug }).lean();
  if (exists) {
    return NextResponse.json({ error: 'Slug already exists.' }, { status: 409 });
  }

  const created = await MarketUpdateModel.create({
    ...parsed.data,
    publishedAt: parsed.data.status === 'published' ? new Date() : null,
    authorId: guard.session.userId,
  });

  return NextResponse.json({ ok: true, id: String(created._id) }, { status: 201 });
}
