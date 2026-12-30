import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ARTICLE_CATEGORY_LABELS, formatIstDateTime } from '@/lib/market/utils';
import { getPublishedArticles } from '@/lib/services/data-service';

export const metadata: Metadata = {
  title: 'Insights',
  description:
    'Market notes, crop observations, quality guidance, and spice trade articles from Guntur Mirchi.',
  alternates: { canonical: '/insights' },
};

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = 'all' } = await searchParams;
  const articles = await getPublishedArticles({ category, limit: 50 });

  return (
    <div>
      <section className="bg-obsidian text-ivory border-b border-charcoal-border">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-copper-light">
            Research &amp; Journal
          </p>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.04]">Insights</h1>
          <p className="text-sm sm:text-base text-neutral-warm max-w-2xl">
            Briefings on Guntur market mechanics, chilli grading, harvest timing, and
            commercial trade considerations.
          </p>
        </div>
      </section>

      <section className="surface-ivory bg-ivory text-dark">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 lg:py-16 space-y-10">
          {/* Category Filter Links */}
          <div className="flex flex-wrap gap-2 border-b border-ivory-border pb-5">
            {[
              { key: 'all', label: 'All Categories' },
              ...Object.entries(ARTICLE_CATEGORY_LABELS).map(([key, label]) => ({
                key,
                label,
              })),
            ].map((cat) => (
              <Link
                key={cat.key}
                href={cat.key === 'all' ? '/insights' : `/insights?category=${cat.key}`}
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                  category === cat.key
                    ? 'bg-dark text-ivory border-dark'
                    : 'border-ivory-border text-dark hover:border-dark'
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>

          {articles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {articles.map((article) => (
                <article
                  key={article.slug}
                  className="border-t border-ivory-border pt-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                      <span className="text-copper-dark font-medium">
                        {ARTICLE_CATEGORY_LABELS[article.category]}
                      </span>
                      <span className="text-muted-umber tabular-nums">
                        {article.publishedAt
                          ? formatIstDateTime(article.publishedAt).split(',')[0]
                          : 'Draft'}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl leading-tight text-dark">
                      <Link
                        href={`/insights/${article.slug}`}
                        className="hover:text-chilli transition-colors"
                      >
                        {article.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted-umber leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                  <Link
                    href={`/insights/${article.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-dark hover:text-chilli"
                  >
                    Read Article <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-ivory-border bg-white/70 p-8 sm:p-10 space-y-3">
              <h2 className="font-display text-3xl text-dark">No Published Articles</h2>
              <p className="text-sm text-muted-umber max-w-xl leading-relaxed">
                No articles are currently published in this category. Authorized editors
                can draft and publish insights inside `/admin/articles`.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
