import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { EnquiryModel } from '@/lib/db/models';
import { enquiryUpdateSchema } from '@/lib/validation/schemas';
import { isValidObjectId } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid enquiry update payload.' }, { status: 400 });
  }

  await connectToDatabase();
  const updated = await EnquiryModel.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status: updated.status });
}
