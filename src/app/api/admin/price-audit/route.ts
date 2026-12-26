import { NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { PriceAuditLogModel } from '@/lib/db/models';

export async function GET() {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: [], configured: false });
  }

  await connectToDatabase();
  const docs = await PriceAuditLogModel.find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const items = docs.map((d) => ({
    id: String(d._id),
    priceRecordId: d.priceRecordId ? String(d.priceRecordId) : null,
    action: d.action,
    actorEmail: d.actorEmail,
    summary: d.summary,
    previousValues: d.previousValues ?? null,
    newValues: d.newValues ?? null,
    createdAt: new Date(d.createdAt).toISOString(),
  }));

  return NextResponse.json({ items, configured: true });
}
