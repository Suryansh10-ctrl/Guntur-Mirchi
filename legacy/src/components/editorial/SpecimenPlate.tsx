import { cn } from '@/lib/utils';

interface SpecimenPlateProps {
  title: string;
  code?: string | null;
  aspect?: 'hero' | 'editorial' | 'square' | 'wide';
  tone?: 'obsidian' | 'burgundy' | 'ivory';
  photoUrl?: string | null;
  photoAlt?: string;
  photoCredit?: string | null;
  isNeutralPlaceholder?: boolean;
  className?: string;
}

/**
 * Editorial Visual Plate:
 * Renders real owner-supplied photography when verified and present.
 * Otherwise renders a deliberately refined neutral botanical/commodity specimen plate
 * clearly stating that verified variety photography is pending — NEVER mislabelling a stock photo.
 */
export function SpecimenPlate({
  title,
  code,
  aspect = 'editorial',
  tone = 'obsidian',
  photoUrl,
  photoAlt,
  photoCredit,
  isNeutralPlaceholder = true,
  className,
}: SpecimenPlateProps) {
  const aspectClasses = {
    hero: 'aspect-[4/3] lg:aspect-[5/6]',
    editorial: 'aspect-[4/3]',
    square: 'aspect-square',
    wide: 'aspect-[16/9]',
  };

  if (photoUrl && !isNeutralPlaceholder) {
    return (
      <figure className={cn('relative overflow-hidden border border-charcoal-border bg-obsidian', className)}>
        <div className={cn('relative w-full overflow-hidden', aspectClasses[aspect])}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl}
            alt={photoAlt || title}
            loading={aspect === 'hero' ? 'eager' : 'lazy'}
            className="w-full h-full object-cover"
          />
        </div>
        {photoCredit && (
          <figcaption className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-obsidian/90 via-obsidian/70 to-transparent px-3.5 pt-6 pb-2 text-[11px] text-neutral-warm">
            {photoCredit}
          </figcaption>
        )}
      </figure>
    );
  }

  const palette = {
    obsidian: {
      bg: 'linear-gradient(155deg, #271517 0%, #171413 52%, #3a161b 100%)',
      border: '#3b332f',
      ink: '#f5f0e7',
      muted: '#b8aa99',
      accent: '#c8895e',
      stroke: '#6c4936',
    },
    burgundy: {
      bg: 'linear-gradient(145deg, #42171d 0%, #241014 60%, #141211 100%)',
      border: '#5a2930',
      ink: '#f5f0e7',
      muted: '#d5cbb9',
      accent: '#c8895e',
      stroke: '#a66b46',
    },
    ivory: {
      bg: 'linear-gradient(155deg, #ece5d8 0%, #e1d7c6 55%, #d6cbb9 100%)',
      border: '#c4b8a4',
      ink: '#191716',
      muted: '#5c524a',
      accent: '#761e27',
      stroke: '#a66b46',
    },
  }[tone];

  return (
    <div
      role="img"
      aria-label={photoAlt || `${title} — neutral editorial plate awaiting verified photography`}
      className={cn(
        'relative flex flex-col justify-between overflow-hidden border p-5 sm:p-6 select-none',
        aspectClasses[aspect],
        className
      )}
      style={{ background: palette.bg, borderColor: palette.border }}
    >
      {/* Subtle geometric engraving watermark */}
      <svg
        viewBox="0 0 240 240"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-10 w-64 h-64 opacity-20"
      >
        <path d="M120 18L222 120L120 222L18 120L120 18Z" stroke={palette.stroke} strokeWidth="1" />
        <path
          d="M120 52C92 78 88 134 120 188C152 134 148 78 120 52Z"
          stroke={palette.accent}
          strokeWidth="1.2"
        />
        <line x1="120" y1="18" x2="120" y2="52" stroke={palette.stroke} strokeWidth="1" />
        <line x1="18" y1="120" x2="72" y2="120" stroke={palette.stroke} strokeWidth="0.7" />
        <line x1="168" y1="120" x2="222" y2="120" stroke={palette.stroke} strokeWidth="0.7" />
      </svg>

      <div className="relative z-10 flex items-start justify-between gap-3">
        <span
          className="text-[11px] uppercase tracking-[0.2em]"
          style={{ color: palette.accent }}
        >
          {code ? `Lot Class · ${code}` : 'Origin Specimen'}
        </span>
        <span
          className="border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em]"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          Neutral Plate
        </span>
      </div>

      <div className="relative z-10 space-y-2 max-w-[22ch]">
        <p
          className="font-display text-2xl sm:text-3xl leading-[1.08]"
          style={{ color: palette.ink }}
        >
          {title}
        </p>
        <p className="text-[11px] leading-snug" style={{ color: palette.muted }}>
          Verified variety photography pending owner upload.
        </p>
      </div>
    </div>
  );
}
