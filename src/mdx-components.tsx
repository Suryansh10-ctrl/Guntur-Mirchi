import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { Confirm } from '@/components/confirm';

/** How articles and policies look. Long-form text is set in Newsreader, everything in tables in Anek. */
const components: MDXComponents = {
  Confirm,
  h2: ({ children, id }) => (
    <h2 id={id} className="mt-14 mb-5 type-section md:mt-20">
      {children}
    </h2>
  ),
  p: ({ children }) => <p className="my-5 max-w-[62ch]">{children}</p>,
  ul: ({ children }) => <ul className="my-6 max-w-[62ch]">{children}</ul>,
  ol: ({ children }) => <ol className="my-6 max-w-[62ch] list-decimal space-y-3 pl-6">{children}</ol>,
  li: ({ children }) => <li className="border-t border-soil/25 py-3 last:border-b">{children}</li>,
  a: ({ href = '', children }) =>
    href.startsWith('/') ? (
      <Link href={href} className="link">
        {children}
      </Link>
    ) : (
      <a href={href} className="link">
        {children}
      </a>
    ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
