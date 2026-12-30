import Link from 'next/link';
import { ArrowIcon } from '@/components/icons';

/** The one text link that leads to another page. */
export function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex min-h-11 items-center gap-3">
      <span className="cap border-b border-current pb-1.5 group-hover:border-b-2 group-hover:pb-[5px]">{children}</span>
      <ArrowIcon className="-mt-1.5 size-5" />
    </Link>
  );
}
