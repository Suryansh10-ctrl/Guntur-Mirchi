'use client';

import { useEffect, useState } from 'react';
import type { SiteSettingsDTO } from '@/lib/types';

export function AdminSettingsManager() {
  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void (async () => {
      const resp = await fetch('/api/admin/settings');
      if (resp.ok) {
        const json = await resp.json();
        setSettings(json.settings);
      }
    })();
  }, []);

  if (!settings) {
    return <p className="text-sm text-muted-umber">Loading settings…</p>;
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const resp = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await resp.json().catch(() => ({}));
      setMsg(resp.ok ? 'Verified site settings updated.' : json.error || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full border border-ivory-border bg-white px-3 py-2 text-sm text-dark focus:border-chilli focus:outline-none';
  const lblCls =
    'block text-[11px] uppercase tracking-[0.14em] text-muted-umber mb-1';

  return (
    <form onSubmit={(e) => void handleSave(e)} className="border border-ivory-border bg-white/85 p-5 sm:p-6 space-y-6">
      {msg && (
        <div role="status" className="border-l-2 border-copper-dark bg-ivory-surface px-4 py-2.5 text-sm">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={lblCls}>Legal Entity (Verified Only)</label>
          <input type="text" value={settings.legalEntity ?? ''} onChange={(e) => setSettings({ ...settings, legalEntity: e.target.value || null })} className={inputCls} />
        </div>
        <div>
          <label className={lblCls}>Founding Label (Verified Only)</label>
          <input type="text" value={settings.foundingLabel ?? ''} onChange={(e) => setSettings({ ...settings, foundingLabel: e.target.value || null })} className={inputCls} />
        </div>
        <div>
          <label className={lblCls}>Verified Phone</label>
          <input type="text" value={settings.phone ?? ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value || null })} className={inputCls} />
        </div>
        <div>
          <label className={lblCls}>Verified Email</label>
          <input type="email" value={settings.email ?? ''} onChange={(e) => setSettings({ ...settings, email: e.target.value || null })} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={lblCls}>Verified Registered Address</label>
          <input type="text" value={settings.address ?? ''} onChange={(e) => setSettings({ ...settings, address: e.target.value || null })} className={inputCls} />
        </div>
        <div>
          <label className={lblCls}>Business Hours (IST)</label>
          <input type="text" value={settings.businessHours ?? ''} onChange={(e) => setSettings({ ...settings, businessHours: e.target.value || null })} className={inputCls} />
        </div>
        <div>
          <label className={lblCls}>Stale-Data Threshold (Hours)</label>
          <input type="number" min={6} max={240} value={settings.staleThresholdHours} onChange={(e) => setSettings({ ...settings, staleThresholdHours: Number(e.target.value) })} className={`${inputCls} tabular-nums`} />
        </div>
        <div>
          <label className={lblCls}>Enquiry Notification Recipient Email</label>
          <input type="email" value={settings.enquiryNotificationEmail ?? ''} onChange={(e) => setSettings({ ...settings, enquiryNotificationEmail: e.target.value || null })} className={inputCls} />
        </div>
        <div className="flex items-center gap-2 pt-5">
          <input
            id="intl-toggle"
            type="checkbox"
            checked={settings.headlineInternationalEnabled}
            onChange={(e) => setSettings({ ...settings, headlineInternationalEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#761e27]"
          />
          <label htmlFor="intl-toggle" className="text-sm text-dark cursor-pointer">
            Keep international hero headline (&ldquo;To the World.&rdquo;)
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-ivory-border">
        <button
          type="submit"
          disabled={saving}
          className="bg-chilli hover:bg-chilli-hover text-ivory px-5 py-2.5 text-xs uppercase tracking-[0.14em] cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
