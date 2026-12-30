import type { SVGProps } from 'react';
import { symbol } from './paths';

/**
 * Three hand-drawn symbols on a 64 unit grid. Each is a single colour
 * (currentColor) with no strokes, so it can be cut, stamped or stencilled.
 */
type MarkProps = SVGProps<SVGSVGElement> & { title?: string };

function Mark({ title, children, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** గ, the first letter of గుంటూరు: two pods hanging from one stem. Chosen. See logo.tsx. */
export function GaMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path d={symbol.d} />
    </Mark>
  );
}

/** A square plot crossed by one path, and the path is a chilli. */
export function PlotMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path d="M3 3H52C48.500 5.500 45 8.500 41.500 11.500 36.500 15.500 35 20.500 33 26 28 40 17.500 49.500 3 54.200Z" />
      <path d="M57.500 3H61V61H3V58C10.500 57.300 17.500 55.500 24 52.500 45 42.800 54 28.500 49.600 16.500 48.800 13.800 52.500 7.500 57.500 3Z" />
    </Mark>
  );
}

/** The calyx seen from above. The long point is the stem, and north. */
export function CalyxMark(props: MarkProps) {
  return (
    <Mark {...props}>
      <path
        fillRule="evenodd"
        d="M32 3Q37.27 34.5 56.73 29.47Q40.53 40.27 47.28 58.53Q32 46.47 16.72 58.53Q23.47 40.27 7.27 29.47Q26.73 34.5 32 3ZM32 13L35.400 34.300A5.200 5.200 0 1 1 28.600 34.300Z"
      />
    </Mark>
  );
}
