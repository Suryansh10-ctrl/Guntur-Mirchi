/** The dashed frame, also shown in the design system. */
export const confirmFrame = 'inline-block max-w-full border border-dashed border-current px-[0.35em] py-[0.05em]';

/**
 * A fact the owner still has to confirm. It is always visible, so nobody can
 * mistake it for finished copy. The launch build (SITE_LAUNCH=true) refuses it.
 */
export function Confirm({ children }: { children: string }) {
  if (process.env.SITE_LAUNCH === 'true') {
    throw new Error(`Unconfirmed content cannot go live: ${children}`);
  }
  return (
    <span className={confirmFrame}>
      [CONFIRM: {children}]
    </span>
  );
}
