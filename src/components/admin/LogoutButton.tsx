'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleLogout()}
      disabled={busy}
      className="border border-charcoal-border hover:border-chilli hover:bg-chilli/20 px-3 py-2 text-[11px] uppercase tracking-[0.12em] text-ivory cursor-pointer disabled:opacity-60"
    >
      Sign Out
    </button>
  );
}
