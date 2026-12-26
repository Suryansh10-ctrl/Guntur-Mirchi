import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { SiteSettingsModel } from '@/lib/db/models';
import { siteSettingsUpdateSchema } from '@/lib/validation/schemas';
import { getSiteSettings } from '@/lib/services/data-service';

export async function GET() {
  const guard = await requireSession(['admin']);
  if (!guard.ok) return guard.response;

  const settings = await getSiteSettings();
  return NextResponse.json({ settings, configured: isDbConfigured() });
}

export async function PATCH(req: NextRequest) {
  const guard = await requireSession(['admin']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = siteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectToDatabase();
  await SiteSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { $set: { ...parsed.data, key: 'default' } },
    { upsert: true, new: true }
  );

  const settings = await getSiteSettings();
  return NextResponse.json({ ok: true, settings });
}
