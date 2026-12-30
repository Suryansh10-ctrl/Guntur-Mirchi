import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { VarietyModel } from '@/lib/db/models';
import { DEFAULT_VARIETIES } from '@/lib/content/defaults';

export async function GET() {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: DEFAULT_VARIETIES, configured: false });
  }

  await connectToDatabase();
  const count = await VarietyModel.countDocuments();
  if (count === 0) {
    // Initialize editable variety catalog without inventing any lab specs
    await VarietyModel.insertMany(
      DEFAULT_VARIETIES.map(({ id: _id, ...rest }) => rest)
    );
  }

  const docs = await VarietyModel.find().sort({ sortOrder: 1, name: 1 }).lean();
  const items = docs.map((d) => ({
    ...d,
    id: String(d._id),
  }));

  return NextResponse.json({ items, configured: true });
}
