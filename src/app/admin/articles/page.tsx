import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminArticlesManager } from '@/components/admin/AdminArticlesManager';

export const dynamic = 'force-dynamic';

export default async function AdminArticlesPage() {
  const session = await getCurrentSession();
  if (!session) redirect('/admin/login?next=/admin/articles');

  return (
    <AdminShell session={session}>
      <div className="space-y-6">
        <header className="border-b border-ivory-border pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-copper-dark">Publishing</p>
          <h1 className="font-display text-3xl sm:text-4xl text-dark">
            Articles &amp; Daily Market Updates
          </h1>
        </header>
        <AdminArticlesManager role={session.role} />
      </div>
    </AdminShell>
  );
}
