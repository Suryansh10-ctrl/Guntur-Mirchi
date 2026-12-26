import { DATA_STATUS_META } from '@/lib/market/utils';
import type { DataStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DataStatusBadgeProps {
  status: DataStatus;
  surface?: 'dark' | 'ivory';
  compact?: boolean;
  className?: string;
}

export function DataStatusBadge({
  status,
  surface = 'ivory',
  compact = false,
  className,
}: DataStatusBadgeProps) {
  const meta = DATA_STATUS_META[status];

  const styles: Record<DataStatus, { dark: string; ivory: string }> = {
    verified: {
      dark: 'border-[#5e9e72]/60 text-[#89c99b] bg-[#5e9e72]/10',
      ivory: 'border-[#2e6b46]/50 text-[#1e5233] bg-[#2e6b46]/10',
    },
    historical: {
      dark: 'border-[#b8aa99]/50 text-[#d4c8b8] bg-[#b8aa99]/10',
      ivory: 'border-[#5c524a]/40 text-[#423a34] bg-[#5c524a]/10',
    },
    demonstration: {
      dark: 'border-[#c8895e]/70 text-[#e0a87e] bg-[#c8895e]/15',
      ivory: 'border-[#8a5232]/60 text-[#6e3d21] bg-[#a66b46]/15',
    },
    unavailable: {
      dark: 'border-[#d06060]/60 text-[#e59292] bg-[#761e27]/25',
      ivory: 'border-[#761e27]/45 text-[#661921] bg-[#761e27]/10',
    },
  };

  return (
    <span
      title={meta.description}
      className={cn(
        'inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap',
        styles[status][surface],
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block h-1.5 w-1.5',
          status === 'verified'
            ? surface === 'dark'
              ? 'bg-[#5e9e72]'
              : 'bg-[#2e6b46]'
            : status === 'demonstration'
              ? surface === 'dark'
                ? 'bg-[#c8895e]'
                : 'bg-[#8a5232]'
              : status === 'historical'
                ? surface === 'dark'
                  ? 'bg-[#b8aa99]'
                  : 'bg-[#5c524a]'
                : 'bg-[#761e27]'
        )}
      />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}

export function StaleDataBanner({
  reason,
  surface = 'ivory',
  className,
}: {
  reason: string;
  surface?: 'dark' | 'ivory';
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        'border-l-2 px-4 py-3 text-xs leading-relaxed',
        surface === 'ivory'
          ? 'border-[#8a5232] bg-[#ece5d8] text-[#3a2a1d]'
          : 'border-[#c8895e] bg-[#221e1d] text-[#f5f0e7]',
        className
      )}
    >
      <span className="font-semibold uppercase tracking-[0.14em] mr-2">Data Notice:</span>
      {reason}
    </div>
  );
}
