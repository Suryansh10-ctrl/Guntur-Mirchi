import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminCatalogManager } from '@/components/admin/AdminCatalogManager';

export const dynamic = 'force-dynamic';

export default async function AdminCatalogPage() {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login?next=/admin/catalog');

  return (
    <AdminShell session={session}>
      <div className="space-y-6">
        <header className="border-b border-ivory-border pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-copper-dark">Catalog</p>
          <h1 className="font-display text-3xl sm:text-4xl text-dark">
            Varieties &amp; Products
          </h1>
          <p className="text-xs text-muted-umber mt-1">
            SHU and ASTA lab values only appear publicly when paired with a verified source citation.
          </p>
        </header>
        <AdminCatalogManager />
      </div>
    </AdminShell>
  );
}
