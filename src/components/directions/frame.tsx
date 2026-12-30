'use client';

import { useEffect, useRef, useState } from 'react';

/** The real page, laid out at its true width and scaled down to fit. */
export function Frame({
  src,
  title,
  width,
  height,
  edge = true,
}: {
  src: string;
  title: string;
  width: number;
  height: number;
  edge?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setScale(entry.contentRect.width / width);
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={box}
      className={`relative w-full overflow-hidden ${edge ? 'outline outline-current/25' : ''}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <iframe
        src={src}
        title={title}
        loading="lazy"
        tabIndex={-1}
        scrolling="no"
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
        style={{ width, height, transform: `scale(${scale})`, visibility: scale ? 'visible' : 'hidden' }}
      />
    </div>
  );
}

/** Desktop beside mobile. The column ratio makes both the same height. */
export function FramePair({ view, name }: { view: string; name: string }) {
  const src = `/brand/directions/hero/${view}`;
  return (
    <div className="grid gap-6 md:grid-cols-[1.6fr_0.4621fr]">
      <Frame src={src} title={`${name}, desktop, 1440 by 900`} width={1440} height={900} />
      <div className="max-md:w-3/4">
        <Frame src={src} title={`${name}, mobile, 390 by 844`} width={390} height={844} />
      </div>
    </div>
  );
}
