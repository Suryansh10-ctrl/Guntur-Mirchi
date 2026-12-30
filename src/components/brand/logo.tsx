import type { SVGProps } from 'react';
import { labelTelugu, letterGa, symbol, symbolSmall, wordmark, wordmarkTelugu } from './paths';

type Props = SVGProps<SVGSVGElement> & { title?: string };

function Outline({ shape, title, ...props }: Props & { shape: { viewBox: string; d: string } }) {
  return (
    <svg
      viewBox={shape.viewBox}
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d={shape.d} />
    </svg>
  );
}

export const Symbol = (props: Props) => <Outline shape={symbol} {...props} />;
/** For 24px and below. */
export const SymbolSmall = (props: Props) => <Outline shape={symbolSmall} {...props} />;
export const Wordmark = (props: Props) => <Outline shape={wordmark} {...props} />;
export const WordmarkTelugu = (props: Props) => <Outline shape={wordmarkTelugu} lang="te" {...props} />;

/** తెలుగు as a drawing, for the language switch. */
export const LabelTelugu = (props: Props) => <Outline shape={labelTelugu} lang="te" {...props} />;

/** The plain letter గ, shown beside the symbol in the guidelines. */
export const LetterGa = (props: Props) => <Outline shape={letterGa} lang="te" {...props} />;

/** Symbol and English wordmark. Set the height with `className`, for example "h-9". */
export function Lockup({ className = 'h-9' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-[0.7em] ${className}`}>
      <Symbol className="h-full w-auto" />
      <Wordmark className="h-[62%] w-auto" />
    </span>
  );
}
