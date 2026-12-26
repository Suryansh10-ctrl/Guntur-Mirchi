import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/auth/session';
import { connectToDatabase, isDbConfigured } from '@/lib/db/connect';
import { ArticleModel } from '@/lib/db/models';
import { articleSchema } from '@/lib/validation/schemas';

export async function GET() {
  const guard = await requireSession(['admin', 'editor']);
  if (!guard.ok) return guard.response;

  if (!isDbConfigured()) {
    return NextResponse.json({ items: [], configured: false });
  }

  await connectToDatabase();
  const docs = await ArticleModel.find().sort({ updatedAt: -1 }).limit(100).lean();
  const items = docs.map((d) => ({
    id: String(d._id),
    slug: d.slug,
    title: d.title,
    category: d.category,
    excerpt: d.excerpt,
    content: d.content,
    authorName: d.authorName,
    readTimeMinutes: d.readTimeMinutes,
    dataStatus: d.dataStatus,
    status: d.status,
    publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString() : null,
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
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
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Article validation failed.', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const exists = await ArticleModel.findOne({ slug: parsed.data.slug }).lean();
  if (exists) {
    return NextResponse.json({ error: 'An article with this slug already exists.' }, { status: 409 });
  }

  const created = await ArticleModel.create({
    ...parsed.data,
    publishedAt:
      parsed.data.status === 'published'
        ? parsed.data.publishedAt
          ? new Date(parsed.data.publishedAt)
          : new Date()
        : null,
  });

  return NextResponse.json({ ok: true, id: String(created._id) }, { status: 201 });
}
