import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ARTICLE_CATEGORY_LABELS, formatIstDateTime } from '@/lib/market/utils';
import { DataStatusBadge } from '@/components/ui/DataStatusBadge';
import { getArticleBySlug } from '@/lib/services/data-service';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: 'Article Not Found' };
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    alternates: { canonical: `/insights/${article.slug}` },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    author: { '@type': 'Organization', name: article.authorName },
    datePublished: article.publishedAt ?? undefined,
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-6">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-neutral-warm hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Insights
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs uppercase tracking-[0.18em] text-copper-light">
              {ARTICLE_CATEGORY_LABELS[article.category]}
            </span>
            <DataStatusBadge status={article.dataStatus} surface="dark" compact />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.06]">
            {article.title}
          </h1>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-warm">
            <span>By {article.authorName}</span>
            {article.publishedAt && <span>{formatIstDateTime(article.publishedAt)}</span>}
            {article.readTimeMinutes && <span>{article.readTimeMinutes} min read</span>}
          </div>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[780px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-6">
          <p className="text-lg sm:text-xl text-dark/90 leading-relaxed font-medium border-b border-ivory-border pb-6">
            {article.excerpt}
          </p>
          <div className="text-base text-muted-umber leading-[1.8] whitespace-pre-line">
            {article.content}
          </div>
        </div>
      </section>
    </article>
  );
}
