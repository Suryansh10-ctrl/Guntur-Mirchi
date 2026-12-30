import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminPricesManager } from '@/components/admin/AdminPricesManager';
import { getPublishedVarieties } from '@/lib/services/data-service';

export const dynamic = 'force-dynamic';

export default async function AdminPricesPage() {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login?next=/admin/prices');

  const varieties = await getPublishedVarieties();

  return (
    <AdminShell session={session}>
      <div className="space-y-6">
        <header className="border-b border-ivory-border pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-copper-dark">Market Data</p>
          <h1 className="font-display text-3xl sm:text-4xl text-dark">
            Market Prices &amp; CSV Import
          </h1>
        </header>
        <AdminPricesManager
          role={session.role}
          varieties={varieties.map((v) => ({ slug: v.slug, name: v.name }))}
        />
      </div>
    </AdminShell>
  );
}
