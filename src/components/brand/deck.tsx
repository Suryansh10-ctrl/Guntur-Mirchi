'use client';

import Link from 'next/link';
import { type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowIcon, CloseIcon } from '@/components/icons';

export interface Slide {
  id: string;
  title: string;
  content: ReactNode;
}

const never = () => () => {};
const bar = 'flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 px-2 text-base';

/** One full screen at a time. Arrow keys, space, Home, End, a swipe or the buttons move it. */
export function Deck({ slides }: { slides: Slide[] }) {
  const [at, setAt] = useState(0);
  const canFill = useSyncExternalStore(never, () => document.fullscreenEnabled, () => false);
  const deck = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const last = slides.length - 1;

  const go = useCallback(
    (to: number) => {
      const next = Math.min(last, Math.max(0, to));
      setAt(next);
      history.replaceState(null, '', `#${slides[next]!.id}`);
    },
    [last, slides],
  );

  // A link such as /presentation#prices opens that slide.
  useEffect(() => {
    const read = () => {
      const found = slides.findIndex((s) => `#${s.id}` === location.hash);
      if (found >= 0) setAt(found);
    };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, [slides]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const { key } = event;
      const onControl = (event.target as HTMLElement).closest('a, button, input, select, textarea');
      if (key === ' ' && onControl) return;
      const slide = deck.current?.querySelector<HTMLElement>('[data-current]');
      // A slide taller than the screen scrolls first, then moves on.
      if (slide && (key === 'ArrowDown' || key === 'ArrowUp')) {
        const room = key === 'ArrowDown' ? slide.scrollHeight - slide.clientHeight - slide.scrollTop : slide.scrollTop;
        if (room > 2) {
          event.preventDefault();
          slide.scrollBy({ top: (key === 'ArrowDown' ? 1 : -1) * slide.clientHeight * 0.6 });
          return;
        }
      }
      const to = {
        ArrowRight: at + 1,
        ArrowDown: at + 1,
        PageDown: at + 1,
        ' ': event.shiftKey ? at - 1 : at + 1,
        ArrowLeft: at - 1,
        ArrowUp: at - 1,
        PageUp: at - 1,
        Home: 0,
        End: last,
      }[key];
      if (to === undefined) return;
      event.preventDefault();
      go(to);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [at, go, last]);

  // Each slide starts at its top.
  useEffect(() => {
    deck.current?.querySelector('[data-current]')?.scrollTo({ top: 0 });
  }, [at]);

  return (
    <div ref={deck} className="flex h-dvh flex-col bg-husk">
      <main
        id="main"
        className="relative min-h-0 grow"
        onTouchStart={(event) => {
          const t = event.touches[0];
          touch.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const t = event.changedTouches[0];
          if (!t || !touch.current) return;
          const [dx, dy] = [t.clientX - touch.current.x, t.clientY - touch.current.y];
          if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? at + 1 : at - 1);
        }}
      >
        {slides.map((slide, i) =>
          // The slides on both sides are ready before you reach them. The others are not loaded.
          Math.abs(i - at) > 1 ? null : (
            <section
              key={slide.id}
              aria-label={slide.title}
              data-current={i === at ? '' : undefined}
              inert={i !== at}
              className={`absolute inset-0 overflow-x-hidden overflow-y-auto transition-opacity duration-200 motion-reduce:transition-none ${i === at ? '' : 'invisible opacity-0'}`}
            >
              {slide.content}
            </section>
          ),
        )}
      </main>
      <nav aria-label="Slides" className="flex shrink-0 items-center justify-between gap-4 px-2 py-2 md:px-[calc(var(--gutter)-0.5rem)]">
        <Link href="/brand" className={bar} aria-label="Leave the presentation">
          <CloseIcon />
        </Link>
        <p aria-live="polite" className="min-w-0 grow text-base leading-snug">
          <span className="figures mr-3 text-umber">
            {at + 1} of {slides.length}
          </span>
          {slides[at]!.title}
        </p>
        {canFill ? (
          <button
            type="button"
            className={`${bar} max-md:hidden`}
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : deck.current?.requestFullscreen())}
          >
            <span className="cap link">Fill the screen</span>
          </button>
        ) : null}
        <div className="flex">
          <button type="button" className={`${bar} aria-disabled:cursor-default aria-disabled:opacity-35`} aria-label="Previous slide" aria-disabled={at === 0} onClick={() => go(at - 1)}>
            <ArrowIcon className="rotate-180" />
          </button>
          <button type="button" className={`${bar} aria-disabled:cursor-default aria-disabled:opacity-35`} aria-label="Next slide" aria-disabled={at === last} onClick={() => go(at + 1)}>
            <ArrowIcon />
          </button>
        </div>
      </nav>
    </div>
  );
}
