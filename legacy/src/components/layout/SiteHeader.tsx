'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/brand/Logo';
import { cn } from '@/lib/utils';

const PRIMARY_NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/market-prices', label: 'Market Prices' },
  { href: '/varieties', label: 'Varieties' },
  { href: '/products', label: 'Products' },
  { href: '/global-trade', label: 'Global Trade' },
  { href: '/insights', label: 'Insights' },
  { href: '/contact', label: 'Contact' },
];

const LAPTOP_MAIN = [
  { href: '/market-prices', label: 'Market Prices' },
  { href: '/varieties', label: 'Varieties' },
  { href: '/products', label: 'Products' },
  { href: '/global-trade', label: 'Global Trade' },
  { href: '/insights', label: 'Insights' },
];

const LAPTOP_MORE = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/market-updates', label: 'Daily Market Updates' },
  { href: '/quality-specifications', label: 'Quality & Specs' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      drawerCloseRef.current?.focus();
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMoreOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-colors duration-300 border-b',
          scrolled
            ? 'bg-obsidian/95 backdrop-blur-md border-charcoal-border'
            : 'bg-obsidian/90 border-charcoal-border/60'
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Link
            href="/"
            className="shrink-0 focus-visible:outline-copper-light"
            aria-label="Guntur Mirchi home"
          >
            <BrandLogo variant="light-on-dark" />
          </Link>

          {/* Full desktop navigation (>= 1280px) */}
          <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-6">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-1 text-[13px] tracking-[0.04em] whitespace-nowrap transition-colors',
                  isActive(item.href)
                    ? 'text-ivory font-medium'
                    : 'text-neutral-warm hover:text-ivory'
                )}
              >
                {item.label}
                {isActive(item.href) && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-copper-light"
                  />
                )}
              </Link>
            ))}
            <Link
              href="/enquiry"
              className="ml-2 bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors"
            >
              Business Enquiry
            </Link>
          </nav>

          {/* Laptop navigation (1024px – 1279px) — grouped cleanly to prevent crowding */}
          <nav aria-label="Laptop primary navigation" className="hidden lg:flex xl:hidden items-center gap-5">
            {LAPTOP_MAIN.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-[13px] whitespace-nowrap transition-colors',
                  isActive(item.href) ? 'text-ivory font-medium' : 'text-neutral-warm hover:text-ivory'
                )}
              >
                {item.label}
              </Link>
            ))}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1 text-[13px] text-neutral-warm hover:text-ivory whitespace-nowrap cursor-pointer"
              >
                Company
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', moreOpen && 'rotate-180')} />
              </button>
              {moreOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-52 border border-charcoal-border bg-obsidian py-1.5 shadow-xl"
                >
                  {LAPTOP_MORE.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      className="block px-4 py-2.5 text-xs text-neutral-warm hover:bg-charcoal hover:text-ivory transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link
              href="/enquiry"
              className="bg-chilli hover:bg-chilli-hover text-ivory px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors"
            >
              Business Enquiry
            </Link>
          </nav>

          {/* Mobile / Tablet actions */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              href="/market-prices"
              className="border border-charcoal-border px-2.5 py-2 text-[11px] uppercase tracking-[0.12em] text-ivory hover:border-copper-light transition-colors whitespace-nowrap"
            >
              Prices
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center border border-charcoal-border text-ivory hover:border-copper-light cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={shouldReduceMotion ? { x: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[340px] flex-col bg-obsidian border-l border-charcoal-border lg:hidden"
            >
              <div className="flex h-[72px] items-center justify-between px-5 border-b border-charcoal-border">
                <BrandLogo variant="light-on-dark" />
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center border border-charcoal-border text-ivory hover:border-copper-light cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav aria-label="Mobile links" className="flex-1 overflow-y-auto px-5 py-6">
                <ul className="divide-y divide-charcoal-border">
                  {[
                    ...PRIMARY_NAV,
                    { href: '/market-updates', label: 'Daily Market Updates' },
                    { href: '/quality-specifications', label: 'Quality & Specifications' },
                  ].map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center justify-between py-3.5 text-sm transition-colors',
                          isActive(item.href)
                            ? 'text-copper-light font-medium'
                            : 'text-ivory hover:text-copper-light'
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive(item.href) && (
                          <span className="h-1.5 w-1.5 bg-copper-light" aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="p-5 border-t border-charcoal-border space-y-2">
                <Link
                  href="/enquiry"
                  className="block w-full bg-chilli hover:bg-chilli-hover text-ivory text-center px-4 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors"
                >
                  Business Enquiry
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
