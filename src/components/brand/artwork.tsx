import { artwork, type ArtworkName } from '@/lib/pictures/applications';

/** One printed piece, drawn from the same file the printer gets. */
export function Artwork({ of, className = '', first = false }: { of: ArtworkName; className?: string; first?: boolean }) {
  const { size, alt } = artwork[of];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a drawing with no pixels to resize
    <img
      src={`/brand/applications/${of}.svg`}
      width={size[0] * 4}
      height={size[1] * 4}
      alt={alt}
      loading={first ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-auto w-full ${className}`}
    />
  );
}

/** Finished size in millimetres and the file. */
export function ArtworkFile({ of, label }: { of: ArtworkName; label: string }) {
  const [wide, high] = artwork[of].size;
  return (
    <a href={`/brand/applications/${of}.svg`} download={`guntur-mirchi-${of}.svg`} className="flex min-h-11 items-center justify-between gap-6 border-t border-current/40 py-2 last:border-b hover:underline hover:decoration-1 hover:underline-offset-4">
      <span>{label}</span>
      <span className="figures whitespace-nowrap">
        {wide} × {high} mm, SVG
      </span>
    </a>
  );
}
