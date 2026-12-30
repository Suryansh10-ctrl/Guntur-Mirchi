/**
 * Restrained architectural origin schematic anchored at Guntur, Andhra Pradesh.
 * Deliberately shows NO unverified export destination pins or fake shipping volumes.
 */
export function TradeSchematic() {
  return (
    <div className="relative border border-charcoal-border bg-charcoal p-5 sm:p-6">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-neutral-warm mb-4 border-b border-charcoal-border pb-3">
        <span>Origin Dispatch Node</span>
        <span className="tabular-nums text-copper-light">16.3067° N · 80.4365° E</span>
      </div>
      <svg
        viewBox="0 0 600 260"
        className="w-full h-auto"
        fill="none"
        role="img"
        aria-label="Schematic trade-grid diagram centered on Guntur, Andhra Pradesh, India"
      >
        {/* Fine latitude/longitude grid */}
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1="0"
            y1={20 + i * 36}
            x2="600"
            y2={20 + i * 36}
            stroke="#3b332f"
            strokeWidth="0.6"
          />
        ))}
        {Array.from({ length: 11 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={25 + i * 55}
            y1="0"
            x2={25 + i * 55}
            y2="260"
            stroke="#3b332f"
            strokeWidth="0.6"
          />
        ))}

        {/* Abstract meridian & concentric trade radius arcs */}
        <circle cx="330" cy="136" r="46" stroke="#a66b46" strokeOpacity="0.45" strokeDasharray="3 4" />
        <circle cx="330" cy="136" r="92" stroke="#a66b46" strokeOpacity="0.28" strokeDasharray="3 5" />
        <circle cx="330" cy="136" r="145" stroke="#b8aa99" strokeOpacity="0.16" />

        {/* Unlabelled directional trade vectors (no fabricated country claims) */}
        <path d="M330 136 Q240 82 122 92" stroke="#c8895e" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M330 136 Q268 158 175 186" stroke="#c8895e" strokeWidth="1" strokeOpacity="0.4" />
        <path d="M330 136 Q418 96 498 84" stroke="#c8895e" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M330 136 Q426 168 504 196" stroke="#c8895e" strokeWidth="1" strokeOpacity="0.4" />

        {/* Central Guntur node */}
        <rect x="322" y="128" width="16" height="16" transform="rotate(45 330 136)" fill="#761e27" stroke="#f5f0e7" strokeWidth="1.2" />
        <circle cx="330" cy="136" r="2.5" fill="#f5f0e7" />

        {/* Labels */}
        <text x="352" y="132" fill="#f5f0e7" fontSize="13" fontFamily="Georgia, serif" letterSpacing="1.2">
          Guntur, Andhra Pradesh
        </text>
        <text x="352" y="149" fill="#b8aa99" fontSize="10" fontFamily="sans-serif" letterSpacing="1.6">
          ORIGIN · INDIA
        </text>

        <text x="20" y="242" fill="#b8aa99" fontSize="10" fontFamily="sans-serif">
          Destination corridors published only upon owner verification.
        </text>
      </svg>
    </div>
  );
}
