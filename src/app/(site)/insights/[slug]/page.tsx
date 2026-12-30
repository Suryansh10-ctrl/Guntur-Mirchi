import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLink } from '@/components/arrow-link';
import { ArrowIcon } from '@/components/icons';
import { BreadcrumbData, JsonLd } from '@/components/json-ld';
import { articles } from '@/lib/articles';
import { longDate } from '@/lib/prices/format';
import { site, social } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((a) => a.slug === slug);
  if (!article) return {};
  const { title, summary: description, published } = article;
  const url = `/insights/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...social, type: 'article', title, description, url, publishedTime: published },
  };
}

/** An open book: the title stays on the left page while the text runs down the right one. */
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const index = articles.findIndex((a) => a.slug === slug);
  const article = articles[index];
  if (!article) notFound();
  const next = articles[(index + 1) % articles.length]!;
  const { default: Text } = await article.load();
  return (
    <>
      <BreadcrumbData
        trail={[
          { name: 'Insights', path: '/insights' },
          { name: article.title, path: `/insights/${slug}` },
        ]}
      />
      <JsonLd
        data={{
          '@type': 'Article',
          headline: article.title,
          description: article.summary,
          datePublished: article.published,
          mainEntityOfPage: `${site.url}/insights/${slug}`,
          author: { '@type': 'Organization', name: site.name, url: site.url },
          publisher: { '@type': 'Organization', name: site.name, url: site.url },
        }}
      />
      <article className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <header className={`${article.tone} text-husk lg:col-span-5`}>
          <div className="flex flex-col justify-between gap-24 px-4 pt-6 pb-10 md:px-7 lg:sticky lg:top-0 lg:h-[calc(100dvh-5rem)] lg:min-h-[32rem] lg:pt-10 lg:pr-10 lg:pb-14 lg:pl-[var(--gutter)]">
            <p>
              <Link href="/insights" className="inline-flex min-h-11 items-center link">
                All insights
              </Link>
            </p>
            <div>
              <h1 className="type-page">{article.title}</h1>
              <p className="mt-6 max-w-[42ch]">{article.summary}</p>
              <p className="figures mt-6">
                <time dateTime={article.published}>{longDate(article.published)}</time>
              </p>
            </div>
          </div>
        </header>
        <div className="px-4 pt-8 pb-16 font-serif text-[1.25rem] leading-[1.55] font-normal min-w-0 md:px-7 md:pt-14 md:pb-28 lg:col-span-7 lg:pt-20 lg:pr-[var(--gutter)] lg:pl-6 lg:text-[1.375rem]">
          <Text />
          <p className="mt-14 font-sans text-base">
            Written by {site.name}
          </p>
        </div>
      </article>

      <section className={`${next.tone} text-husk`}>
        <Link href={`/insights/${next.slug}`} className="group block focus-visible:focus-ring-inside">
          <span className="wrap flex min-h-[clamp(16rem,30vw,26rem)] flex-col justify-between gap-14 pt-8 pb-10 md:pb-14">
            <span className="flex items-center justify-between gap-6">
              <span>Read next</span>
              <ArrowIcon className="size-10 transition-transform duration-200 group-hover:translate-x-2" />
            </span>
            <span className="block max-w-[18ch] type-hero decoration-1 underline-offset-[0.12em] group-hover:underline">
              {next.title}
            </span>
          </span>
        </Link>
      </section>
      <p className="wrap py-6 md:py-8">
        <ArrowLink href="/prices">See the latest rates</ArrowLink>
      </p>
    </>
  );
}
