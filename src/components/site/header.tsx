'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { Lockup } from '@/components/brand/logo';
import { CloseIcon, MenuIcon } from '@/components/icons';
import { mainNav, site } from '@/lib/site';

/**
 * The top path. On the homepage it sits over the hero and `className` and
 * `buttonClass` change its colour as the paths open.
 */
export function SiteHeader({
  className = 'bg-husk text-soil',
  buttonClass = 'bg-chilli text-husk',
}: {
  className?: string;
  buttonClass?: string;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);

  return (
    <header className={`flex h-16 items-center justify-between gap-6 px-[var(--gutter)] md:h-[76px] ${className}`}>
      <Link href="/" aria-label="Guntur Mirchi, home" className="flex min-h-11 items-center">
        <Lockup className="h-8 md:h-9" />
      </Link>

      <nav aria-label="Main" className="flex items-center gap-1 max-lg:hidden">
        {mainNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current(item.href)}
            className="group flex min-h-11 items-center px-3 text-base"
          >
            <span className="cap border-current py-1.5 group-hover:border-b group-hover:pb-[5px] group-aria-[current=page]:border-b group-aria-[current=page]:pb-[5px]">
              {item.label}
            </span>
          </Link>
        ))}
        <Link href="/enquiry" className={`btn ml-3 px-5 py-[1.0625rem] text-base ${buttonClass}`}>
          Request a quote
        </Link>
      </nav>

      <button
        type="button"
        onClick={() => menu.current?.showModal()}
        aria-haspopup="dialog"
        className="-mr-2 flex min-h-11 items-center gap-2 px-2 text-base font-medium lg:hidden"
      >
        <span className="cap">Menu</span> <MenuIcon />
      </button>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) menu.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-chilli text-husk"
      >
        <div className="flex min-h-full flex-col justify-between gap-10 px-4 pb-8 md:px-7">
          <div>
            <div className="flex h-16 items-center justify-between md:h-[76px]">
              <Lockup className="h-8 md:h-9" />
              <button
                type="button"
                onClick={() => menu.current?.close()}
                className="-mr-2 flex min-h-11 items-center gap-2 px-2 text-base font-medium"
              >
                <span className="cap">Close</span> <CloseIcon />
              </button>
            </div>
            <nav aria-label="Main" className="mt-4">
              <ul>
                {mainNav.map((item) => (
                  <li key={item.href} className="border-b border-husk/30">
                    <Link
                      href={item.href}
                      aria-current={current(item.href)}
                      className="block py-3.5 font-serif text-[2.25rem] leading-[1.1] font-light tracking-[-0.02em]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="grid gap-4">
            <Link href="/enquiry" className="btn bg-husk text-soil">
              Request a quote
            </Link>
            <a href={site.phoneHref} className="flex min-h-11 items-center justify-center link">
              Call {site.phone}
            </a>
          </div>
        </div>
      </dialog>
    </header>
  );
}
