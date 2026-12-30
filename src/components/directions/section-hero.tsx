import { CalyxMark } from '@/components/brand/marks';
import { marketDate, rupees } from '@/lib/prices/format';
import type { Board } from '@/lib/prices/board';
import s from './section-hero.module.css';

/** x, y, size, rotation. The hilum (the small beak) points at the rib each seed hangs from. */
const wideSeeds = [
  [986, 452, 1.06, 8],
  [902, 596, 1.22, -8],
  [900, 770, 1.12, 6],
  [1132, 205, 0.85, 30],
  [1286, 500, 1.12, 196],
  [1236, 682, 1.26, 176],
] as const;

const tallSeeds = [
  [226, 232, 0.62, 10],
  [196, 318, 0.7, -6],
  [186, 408, 0.6, 8],
  [282, 146, 0.52, 32],
  [354, 268, 0.62, 198],
  [336, 362, 0.7, 178],
] as const;

/** A chilli seed: a flat, slightly lopsided disc with a raised rim and a beak. */
function Seed({ x, y, size, turn }: { x: number; y: number; size: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path
        fill="var(--color-husk)"
        d="M66 6C58 2 53-6 48-18 38-42 14-54-12-52-44-49-64-26-63 4-62 34-38 54-8 53 20 52 40 38 48 22 53 14 60 12 66 6Z"
      />
      <path
        fill="none"
        stroke="var(--color-jute)"
        strokeWidth="5"
        d="M36-12C28-31 9-40-11-38-34-36-49-20-48 3-47 25-29 40-7 39 14 38 29 28 36 14"
      />
    </g>
  );
}

export function SectionHero({ board }: { board: Board }) {
  const teja = board.main[0];
  return (
    <section className={s.dark}>
      <svg className={`${s.art} ${s.wide}`} viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <path fill="var(--color-chilli)" d="M1130-20C980 40 830 90 752 236 664 402 690 610 590 920H1460V-20Z" />
        <path fill="var(--color-tone-334)" d="M1196-20C1040 62 896 120 818 262 734 418 756 622 660 920H1460V-20Z" />
        <path fill="var(--color-oxblood)" d="M1284-20C1130 92 966 160 890 300 812 446 822 650 744 920H1460V-20Z" />
        <path fill="var(--color-jute)" d="M1460 40C1330 110 1180 230 1108 384 1040 530 1066 720 1000 920H1102C1160 730 1128 560 1192 430 1254 306 1350 236 1460 186Z" />
        {wideSeeds.map(([x, y, size, turn]) => (
          <Seed key={`${x}-${y}`} x={x} y={y} size={size} turn={turn} />
        ))}
        <g stroke="var(--color-husk)" strokeWidth="1.5" fill="none">
          <path d="M476 166H812" />
          <path d="M476 286H1158" />
        </g>
        <g fill="var(--color-husk)">
          <circle cx="812" cy="166" r="5" />
          <circle cx="1158" cy="286" r="5" />
        </g>
        <g className={s.callout} fill="var(--color-husk)" fontSize="20" textAnchor="end">
          <text x="460" y="162">Teja S17 skin</text>
          <text x="460" y="188" fill="var(--color-jute)">
            Colour value 50 to 70
          </text>
          <text x="460" y="282">Teja S17 rib</text>
          <text x="460" y="308" fill="var(--color-jute)">
            65,000 to 85,000 SHU
          </text>
        </g>
      </svg>
      <svg className={`${s.art} ${s.tall}`} viewBox="0 0 390 500" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <g transform="scale(1 0.93)">
          <path fill="var(--color-chilli)" d="M250-10C186 40 146 96 126 170 104 254 118 372 60 520 120 540 260 536 400 500V-10Z" />
          <path fill="var(--color-tone-334)" d="M282-10C220 44 178 104 160 178 140 262 148 376 98 502 170 516 290 510 400 476V-10Z" />
          <path fill="var(--color-oxblood)" d="M324-10C262 48 216 116 198 192 180 272 184 380 142 482 220 492 310 486 400 452V-10Z" />
          <path fill="var(--color-jute)" d="M400 44C336 92 288 150 268 220 248 300 258 390 230 488L282 486C306 400 292 310 314 240 330 188 360 152 400 122Z" />
          {tallSeeds.map(([x, y, size, turn]) => (
            <Seed key={`${x}-${y}`} x={x} y={y} size={size} turn={turn} />
          ))}
        </g>
      </svg>

      <div className={s.head}>
        <span className="flex items-center gap-3 text-[1.375rem] leading-none font-medium tracking-[-0.02em]" style={{ fontStretch: '120%' }}>
          <CalyxMark className="size-9" />
          Guntur Mirchi
        </span>
        <span className="flex items-center gap-8 text-base max-md:hidden">
          <span>Prices</span>
          <span>Request a quote</span>
          <span>Menu</span>
        </span>
        <span className="font-medium md:hidden">Menu</span>
      </div>

      <p className={s.slot}>macro-teja-s17, photograph to come</p>
      <div className={s.words}>
        <h1>From the Heart of Guntur to the World.</h1>
        <p className="mt-6 max-w-[38ch] text-xl leading-[1.45] text-jute max-md:mt-4 max-md:text-lg">
          Dried red chillies from Guntur, with market rates published for everyone to see.
        </p>
        <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 max-md:mt-5">
          <span className="btn border border-husk">See the latest rates</span>
          {teja ? (
            <span className="figures text-lg leading-tight">
              {teja.name}, {marketDate(board.marketDate)}
              <br />
              {rupees(teja.low)} to {rupees(teja.high)} per quintal
            </span>
          ) : null}
        </p>
      </div>
    </section>
  );
}
