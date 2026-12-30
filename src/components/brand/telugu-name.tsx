import { teluguNames } from './variety-names';

/** A variety's name in Telugu, at the size and colour of the text around it. */
export function TeluguName({ id, className = '' }: { id: string; className?: string }) {
  const name = teluguNames[id];
  if (!name) return null;
  const text = [name.before, name.word, name.after].filter(Boolean).join(' ');
  return (
    <span lang="te" className={`block font-sans leading-none font-[350] ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="whitespace-nowrap">
        {name.before ? `${name.before} ` : null}
        <svg viewBox={name.viewBox} fill="currentColor" className="inline-block h-[1.417em] w-auto align-[-0.373em]">
          <path d={name.d} />
        </svg>
        {name.after ? ` ${name.after}` : null}
      </span>
    </span>
  );
}
