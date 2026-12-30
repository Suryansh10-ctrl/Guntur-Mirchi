import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { ProductModel } from '@/lib/db/models';
import { DEFAULT_PRODUCTS } from '@/lib/content/defaults';

export async function GET() {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: DEFAULT_PRODUCTS, configured: false });
  }

  await connectToDatabase();
  const count = await ProductModel.countDocuments();
  if (count === 0) {
    await ProductModel.insertMany(DEFAULT_PRODUCTS.map(({ id: _id, ...rest }) => rest));
  }

  const docs = await ProductModel.find().sort({ sortOrder: 1, name: 1 }).lean();
  const items = docs.map((d) => ({
    ...d,
    id: String(d._id),
  }));

  return NextResponse.json({ items, configured: true });
}
