import { cn } from '@/lib/utils';

interface BrandMarkProps {
  variant?: 'light-on-dark' | 'dark-on-light' | 'mono-light' | 'mono-dark';
  size?: number;
  className?: string;
}

export function BrandSymbol({
  variant = 'light-on-dark',
  size = 36,
  className,
}: BrandMarkProps) {
  const frame =
    variant === 'light-on-dark' || variant === 'mono-light' ? '#F5F0E7' : '#191716';
  const podStroke =
    variant === 'light-on-dark'
      ? '#C8895E'
      : variant === 'dark-on-light'
        ? '#761E27'
        : frame;
  const podFill =
    variant === 'light-on-dark'
      ? '#C8895E'
      : variant === 'dark-on-light'
        ? '#761E27'
        : frame;
  const tick =
    variant === 'light-on-dark'
      ? '#B8AA99'
      : variant === 'dark-on-light'
        ? '#8A5232'
        : frame;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path d="M32 6L58 32L32 58L6 32L32 6Z" stroke={frame} strokeWidth="1.6" />
      <path
        d="M32 16C25 22 24 35.5 32 48C40 35.5 39 22 32 16Z"
        stroke={podStroke}
        strokeWidth="1.5"
      />
      <path
        d="M32 19.5C29 26.5 28.9 36.2 32 44.2C35.1 36.2 35 26.5 32 19.5Z"
        fill={podFill}
      />
      <line x1="32" y1="6" x2="32" y2="16" stroke={frame} strokeWidth="1.4" />
      <line x1="6" y1="32" x2="18" y2="32" stroke={tick} strokeWidth="1.1" />
      <line x1="46" y1="32" x2="58" y2="32" stroke={tick} strokeWidth="1.1" />
    </svg>
  );
}

export function BrandLogo({
  variant = 'light-on-dark',
  showSubtitle = false,
  className,
}: {
  variant?: 'light-on-dark' | 'dark-on-light';
  showSubtitle?: boolean;
  className?: string;
}) {
  const isDark = variant === 'light-on-dark';
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <BrandSymbol variant={variant} size={showSubtitle ? 38 : 32} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-lg sm:text-[1.3rem] tracking-[0.14em] uppercase',
            isDark ? 'text-ivory' : 'text-dark'
          )}
        >
          Guntur Mirchi
        </span>
        {showSubtitle && (
          <span
            className={cn(
              'mt-1.5 text-[10px] tracking-[0.22em] uppercase',
              isDark ? 'text-neutral-warm' : 'text-muted-umber'
            )}
          >
            Spice Trading House
          </span>
        )}
      </span>
    </span>
  );
}
