import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { EnquiryModel } from '@/lib/db/models';

export async function GET(req: NextRequest) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: [], configured: false });
  }

  await connectToDatabase();
  const status = req.nextUrl.searchParams.get('status');
  const filter: Record<string, unknown> = {};
  if (status && status !== 'all') filter.status = status;

  const docs = await EnquiryModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(150)
    .lean();

  const items = docs.map((d) => ({
    id: String(d._id),
    referenceCode: d.referenceCode,
    fullName: d.fullName,
    company: d.company,
    email: d.email,
    phone: d.phone,
    country: d.country,
    enquiryType: d.enquiryType,
    productOrVariety: d.productOrVariety,
    estimatedQuantity: d.estimatedQuantity,
    quantityUnit: d.quantityUnit,
    message: d.message,
    consentAccepted: d.consentAccepted,
    status: d.status,
    internalNotes: d.internalNotes ?? '',
    createdAt: new Date(d.createdAt).toISOString(),
    updatedAt: new Date(d.updatedAt).toISOString(),
  }));

  return NextResponse.json({ items, configured: true });
}
