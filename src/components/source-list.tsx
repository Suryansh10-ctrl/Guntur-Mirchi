import { sources } from '@/lib/standards';

/** Where a published figure comes from, with a link to the document. */
export function SourceList({ of, className = '' }: { of: (keyof typeof sources)[]; className?: string }) {
  return (
    <p className={`type-small ${className}`}>
      {of.length > 1 ? 'Sources: ' : 'Source: '}
      {of.map((id, i) => (
        <span key={id}>
          {i ? '; ' : ''}
          <a href={sources[id].href} className="link">
            {sources[id].name}
          </a>
        </span>
      ))}
      .
    </p>
  );
}
