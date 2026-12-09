import { PALETTE } from "@/lib/palette";

/** The Claude Rainbow mark: seven arcs, red outside to violet inside. */
export function RainbowMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      {PALETTE.map((c, i) => {
        const r = 28 - i * 3.6;
        return (
          <path
            key={c.id}
            d={`M ${32 - r} 36 A ${r} ${r} 0 0 1 ${32 + r} 36`}
            fill="none"
            stroke={c.hex}
            strokeWidth={3.1}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}
