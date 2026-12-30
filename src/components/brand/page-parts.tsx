import Link from 'next/link';
import { Lockup } from '@/components/brand/logo';
import { ArrowIcon } from '@/components/icons';

const pages = [
  { href: '/brand', label: 'Guidelines' },
  { href: '/brand/applications', label: 'Applications' },
  { href: '/design-system', label: 'Design system' },
  { href: '/presentation', label: 'Presentation' },
  { href: '/brand/directions', label: 'Directions' },
] as const;

export type BrandPage = (typeof pages)[number]['href'];

/** Header of the brand pages. It takes the colour of the field it stands on. */
export function BrandHeader({ current }: { current: BrandPage }) {
  return (
    <header className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-2 pt-5 pb-4 md:pt-7">
      <Link href="/" aria-label="Guntur Mirchi, go to the website" className="flex min-h-11 items-center">
        <Lockup className="h-8 md:h-9" />
      </Link>
      <nav aria-label="Brand pages">
        <ul className="flex flex-wrap gap-x-6 md:gap-x-8">
          {pages.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === current ? 'page' : undefined}
                className="flex min-h-11 items-center decoration-1 underline-offset-[0.4em] hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** The last field: where to go next. */
export function BrandEnd({ current, tone = 'bg-tone-341' }: { current: BrandPage; tone?: string }) {
  const at = pages.findIndex((p) => p.href === current);
  const next = pages[(at + 1) % pages.length]!;
  return (
    <footer className={`${tone} text-husk`}>
      <Link href={next.href} className="group wrap flex flex-wrap items-end justify-between gap-6 pt-20 pb-10 md:pt-40 md:pb-14">
        <span className="type-page group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[0.12em]">
          Next: {next.label.toLowerCase()}
        </span>
        <ArrowIcon className="size-10 md:size-16" />
      </Link>
    </footer>
  );
}
