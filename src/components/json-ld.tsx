import { site } from '@/lib/site';

/** Structured data for search engines. Only facts that are already confirmed go in here. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** The path from the homepage to this page. */
export function BreadcrumbData({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <JsonLd
      data={{
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((step, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: step.name,
          item: `${site.url}${step.path === '/' ? '' : step.path}`,
        })),
      }}
    />
  );
}
