import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BreadcrumbData } from '@/components/json-ld';
import { policies } from '@/lib/policies';
import { site } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => policies.map(({ slug }) => ({ policy: slug }));

type Props = { params: Promise<{ policy: string }> };

const find = async (params: Props['params']) => {
  const { policy } = await params;
  return policies.find((p) => p.slug === policy);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const policy = await find(params);
  if (!policy) return {};
  return { title: policy.title, description: policy.description, alternates: { canonical: `/${policy.slug}` } };
}

export default async function PolicyPage({ params }: Props) {
  const policy = await find(params);
  if (!policy) notFound();
  const { default: Text } = await policy.load();
  return (
    <>
      <BreadcrumbData trail={[{ name: policy.title, path: `/${policy.slug}` }]} />
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <header className="bg-soil text-husk lg:col-span-4">
          <div className="flex flex-col justify-between gap-14 px-4 pt-10 pb-8 md:px-7 lg:sticky lg:top-0 lg:h-[calc(100dvh-5rem)] lg:min-h-[30rem] lg:pt-16 lg:pr-8 lg:pb-14 lg:pl-[var(--gutter)]">
            <h1 className="type-page">{policy.title}</h1>
            <nav aria-label="All four policies">
              <ul className="flex flex-wrap gap-x-8 lg:block">
                {policies.map(({ slug, title }) => (
                  <li key={slug}>
                    <Link
                      href={`/${slug}`}
                      aria-current={slug === policy.slug ? 'page' : undefined}
                      className="inline-flex min-h-11 items-center decoration-1 underline-offset-4 hover:underline aria-[current]:underline"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
        <div className="px-4 min-w-0 pt-6 pb-16 md:px-7 md:pb-28 lg:col-span-8 lg:pt-12 lg:pr-[var(--gutter)] lg:pl-12">
          <Text />
          <h2 className="mt-14 mb-5 type-section md:mt-20">Who to ask</h2>
          <p className="max-w-[62ch]">
            {site.legalName}, {site.address.join(', ')}. Call{' '}
            <a href={site.phoneHref} className="whitespace-nowrap tabular-nums link">
              {site.phone}
            </a>{' '}
            or write to{' '}
            <a href={`mailto:${site.email}`} className="link">
              {site.email}
            </a>
            .
          </p>
        </div>
      </div>
      <div className="h-3 md:h-6" />
    </>
  );
}
