import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { MarketUpdateModel } from '@/lib/db/models';
import { marketUpdateSchema } from '@/lib/validation/schemas';
import { isValidObjectId } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid update ID.' }, { status: 400 });
  }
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
  const updated = await MarketUpdateModel.findByIdAndUpdate(
    id,
    {
      $set: {
        ...parsed.data,
        publishedAt: parsed.data.status === 'published' ? new Date() : null,
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: 'Market update not found.' }, { status: 404 });
  }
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
    return NextResponse.json({ error: 'Invalid update ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  await connectToDatabase();
  await MarketUpdateModel.findByIdAndDelete(id);
  return NextResponse.json({ ok: true });
}
