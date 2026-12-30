import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminSettingsManager } from '@/components/admin/AdminSettingsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login?next=/admin/settings');
  if (session.role !== 'admin') redirect('/admin');

  return (
    <AdminShell session={session}>
      <div className="space-y-6">
        <header className="border-b border-ivory-border pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-copper-dark">Admin Only</p>
          <h1 className="font-display text-3xl sm:text-4xl text-dark">
            Verified Site Settings
          </h1>
          <p className="text-xs text-muted-umber mt-1">
            Publish owner-confirmed contacts, founding year, certifications, and thresholds here.
          </p>
        </header>
        <AdminSettingsManager />
      </div>
    </AdminShell>
  );
}
