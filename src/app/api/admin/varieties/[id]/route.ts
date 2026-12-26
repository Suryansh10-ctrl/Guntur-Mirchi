import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { VarietyModel } from '@/lib/db/models';
import { varietyUpdateSchema } from '@/lib/validation/schemas';
import { isValidObjectId } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid variety ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = varietyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const existing = await VarietyModel.findById(id).lean();
  if (!existing) {
    return NextResponse.json({ error: 'Variety not found.' }, { status: 404 });
  }

  const updateSet: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.specs) {
    updateSet.specs = { ...existing.specs, ...parsed.data.specs };
  }

  await VarietyModel.updateOne({ _id: id }, { $set: updateSet });
  return NextResponse.json({ ok: true });
}
