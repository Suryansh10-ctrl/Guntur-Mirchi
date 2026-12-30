'use client';

import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { type FocusEvent, useRef } from 'react';
import { EnquiryBar } from '@/components/home/enquiry-bar';
import { PhotoCredit } from '@/components/photo';
import { SiteHeader } from '@/components/site/header';
import { type Board, type BoardLine, changeWords } from '@/lib/prices/board';
import { heroYardPhone, photos } from '@/lib/photos';
import { marketDate, rupees } from '@/lib/prices/format';
import s from './hero.module.css';

/** The order follows the field: tall plots first, then the right-hand column. */
const plots = [
  { id: 'teja-s17', className: s.teja },
  { id: '341', className: s.v341 },
  { id: 'byadgi', className: s.byadgi },
  { id: '334-sannam', className: s.v334 },
  { id: 'devanur-deluxe', className: s.devanur },
];

function Plot({ line, className }: { line: BoardLine; className?: string }) {
  return (
    <li className={`${s.plot} ${className ?? ''}`}>
      <Link href={`/varieties/${line.id}`} className={s.link}>
        <span className={`block ${s.label}`}>
          <span className={`block ${s.name}`}>{line.name}</span>
          <span className={`block ${s.price}`}>
            <span>{rupees(line.low)}</span> <span>to {rupees(line.high)}</span>
          </span>
          <span className={`block ${s.since}`}>{changeWords(line.change)}</span>
        </span>
      </Link>
    </li>
  );
}

/** One picture under all five plots. Upright phones get their own crop. */
function YardPhoto() {
  const { src, alt } = photos.heroYard;
  const common = { alt, quality: 50, loading: 'eager', fetchPriority: 'high', decoding: 'sync' } as const;
  const { props: wide } = getImageProps({ ...common, src, sizes: '(max-aspect-ratio: 3/2) 150vh, 100vw' });
  const { props: tall } = getImageProps({ ...common, src: heroYardPhone, sizes: '(max-aspect-ratio: 9/16) 57vh, 100vw' });
  return (
    <picture className={s.photo}>
      <source media="(max-width: 767px)" srcSet={tall.srcSet} sizes={tall.sizes} />
      { }
      <img {...wide} alt={alt} />
    </picture>
  );
}

/** `still` freezes one frame for the comparison pages in /brand/directions. */
export function Hero({ board, still }: { board: Board; still?: 'open' | 'split' }) {
  const runway = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: runway, offset: ['start start', 'end end'] });
  const scrolled = useTransform(scrollYProgress, [0.06, 0.82], [0, 1]);
  const p = still ? (still === 'split' ? 1 : 0) : scrolled;

  useMotionValueEvent(scrolled, 'change', (value) => {
    if (stage.current && !still) stage.current.dataset.phase = value > 0.55 ? 'split' : 'open';
  });

  /** Keyboard users: scroll to the part that holds the focused link, so focus is never on something hidden. */
  const reveal = (part: 'open' | 'split') => (event: FocusEvent<HTMLElement>) => {
    const box = runway.current?.getBoundingClientRect();
    if (still || !box || !event.target.matches(':focus-visible')) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const value = scrolled.get();
    if (part === 'open' ? value > 0.1 : value < 0.95) {
      const top = window.scrollY + box.top;
      window.scrollTo({ top: part === 'open' ? top : top + box.height - window.innerHeight });
    }
  };

  return (
    <section ref={runway} className={s.runway} data-still={still} aria-label="Introduction">
      <motion.div
        ref={stage}
        className={s.stage}
        data-phase={still ?? 'open'}
        style={{ '--p': p } as React.ComponentProps<typeof motion.div>['style']}
      >
        <YardPhoto />
        <SiteHeader className={s.head} buttonClass={s.quote} />

        <div id="main" className={s.opening} onFocus={reveal('open')}>
          <h1 className="type-hero">
            From the Heart of <br className="max-md:hidden" />
            Guntur to the World.
          </h1>
          <div className="mt-8 flex items-end justify-between gap-10 max-lg:flex-col max-lg:items-start max-md:mt-6 max-md:gap-6">
            <p className="max-w-[34ch] type-lead">
              Dried red chillies from Guntur, with market rates published for everyone to see.
            </p>
            <p className="flex items-center gap-7 text-lg max-md:text-base">
              <Link href="/prices" className="btn bg-husk py-5 text-soil max-md:px-5">
                See the latest rates
              </Link>
              <Link href="/enquiry" className="group flex min-h-11 items-center">
                <span className="cap border-b border-current pb-1.5 group-hover:border-b-2 group-hover:pb-[5px]">
                  Request a quote
                </span>
              </Link>
            </p>
          </div>
        </div>
        <PhotoCredit of="heroYard" className={s.credit} />

        <ul className={s.field} onFocus={reveal('split')} aria-label="Latest rates by variety">
          {plots.map(({ id, className }) => {
            const line = board.main.find((l) => l.id === id);
            return line ? <Plot key={id} line={line} className={className} /> : null;
          })}
        </ul>
        <p className={s.datePath}>
          Guntur, {marketDate(board.marketDate)}. ₹ per quintal, Medium to Deluxe
        </p>
        <div className={s.bar} onFocus={reveal('split')}>
          <EnquiryBar />
        </div>
      </motion.div>
    </section>
  );
}
