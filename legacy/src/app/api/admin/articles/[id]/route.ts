import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { ArticleModel } from '@/lib/db/models';
import { articleSchema } from '@/lib/validation/schemas';
import { isValidObjectId } from '@/lib/utils';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!isValidObjectId(id)) {
    return NextResponse.json({ error: 'Invalid article ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Article validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const updated = await ArticleModel.findByIdAndUpdate(
    id,
    {
      $set: {
        ...parsed.data,
        publishedAt:
          parsed.data.status === 'published'
            ? parsed.data.publishedAt
              ? new Date(parsed.data.publishedAt)
              : new Date()
            : null,
      },
    },
    { new: true }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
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
    return NextResponse.json({ error: 'Invalid article ID.' }, { status: 400 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 503 });
  }

  await connectToDatabase();
  const deleted = await ArticleModel.findByIdAndDelete(id).lean();
  if (!deleted) {
    return NextResponse.json({ error: 'Article not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
