import Link from 'next/link';
import { BrandSymbol } from '@/components/brand/Logo';
import { LogoutButton } from '@/components/admin/LogoutButton';
import type { ActiveSession } from '@/lib/auth/session';

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/prices', label: 'Market Prices & CSV' },
  { href: '/admin/enquiries', label: 'Enquiries' },
  { href: '/admin/articles', label: 'Articles & Updates' },
  { href: '/admin/catalog', label: 'Varieties & Products' },
  { href: '/admin/settings', label: 'Site Settings' },
];

export function AdminShell({
  session,
  children,
}: {
  session: ActiveSession;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ivory text-dark surface-ivory flex flex-col lg:flex-row">
      <aside className="bg-obsidian text-ivory lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-charcoal-border flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between px-5 py-4 border-b border-charcoal-border">
            <Link href="/admin" className="inline-flex items-center gap-2.5">
              <BrandSymbol variant="light-on-dark" size={28} />
              <div>
                <div className="font-display text-lg leading-none">Guntur Mirchi</div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-copper-light mt-1">
                  Admin Desk
                </div>
              </div>
            </Link>
          </div>
          <nav aria-label="Admin navigation" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {ADMIN_NAV.map((item) => {
              if (item.href === '/admin/settings' && session.role !== 'admin') {
                return null;
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3 py-2.5 text-xs uppercase tracking-[0.12em] text-neutral-warm hover:bg-charcoal hover:text-ivory whitespace-nowrap transition-colors"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-charcoal-border space-y-3">
          <div className="text-xs">
            <div className="text-ivory font-medium truncate">{session.name}</div>
            <div className="text-neutral-warm truncate">{session.email}</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-copper-light mt-0.5">
              Role: {session.role}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 text-center border border-charcoal-border hover:border-copper-light px-2 py-2 text-[11px] uppercase tracking-[0.12em] text-ivory"
            >
              Public Site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </aside>

      <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1320px] w-full">
        {children}
      </main>
    </div>
  );
}
