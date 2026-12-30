'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle } from 'lucide-react';
import { BrandLogo } from '@/components/brand/Logo';

export default function AdminLoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const nextPath = sp.get('next');
  const safeNext = nextPath && nextPath.startsWith('/admin') ? nextPath : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const resp = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setError(json.error || 'Sign-in failed.');
        setLoading(false);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Network error while signing in.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-charcoal-border bg-charcoal p-7 sm:p-9 space-y-6">
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <BrandLogo variant="light-on-dark" showSubtitle />
          </Link>
          <div>
            <h1 className="font-display text-3xl text-ivory">Admin Sign In</h1>
            <p className="text-xs text-neutral-warm mt-1">
              Authorized staff only. Sessions are hashed and verified server-side.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 border-l-2 border-[#d06060] bg-[#761e27]/25 px-3 py-2.5 text-xs text-ivory"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#e59292]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-[0.14em] text-neutral-warm mb-1.5"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-charcoal-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-copper-light focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs uppercase tracking-[0.14em] text-neutral-warm mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-charcoal-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-copper-light focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-chilli hover:bg-chilli-hover disabled:opacity-60 text-ivory py-3 text-xs font-medium uppercase tracking-[0.16em] cursor-pointer"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <div className="pt-3 border-t border-charcoal-border text-xs text-neutral-warm flex justify-between">
          <Link href="/" className="hover:text-ivory">
            ← Back to Public Site
          </Link>
          <span>Role-Checked Access</span>
        </div>
      </div>
    </div>
  );
}
