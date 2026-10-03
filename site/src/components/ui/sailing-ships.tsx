"use client";

import { cn } from "@/lib/utils/cn";

/**
 * Sailing ships that drift across the viewport.
 * Multiple ships at different sizes (depth) and speeds.
 * Pure CSS animation on transform (GPU composited).
 * Ships are simple silhouettes — felt, not studied.
 */

function ShipSilhouette({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Hull */}
      <path
        d="M10,55 Q15,70 60,70 Q105,70 110,55 L100,55 L95,45 L25,45 L20,55 Z"
        fill="currentColor"
        opacity="0.7"
      />
      {/* Mast */}
      <line x1="60" y1="45" x2="60" y2="10" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      {/* Main sail */}
      <path
        d="M62,12 Q80,28 62,42 Z"
        fill="currentColor"
        opacity="0.5"
      />
      {/* Jib sail */}
      <path
        d="M58,14 Q42,30 58,42 Z"
        fill="currentColor"
        opacity="0.35"
      />
      {/* Flag */}
      <path
        d="M60,10 L60,6 L70,8 L60,10 Z"
        fill="var(--gold)"
        opacity="0.6"
      />
    </svg>
  );
}

interface SailingShipsProps {
  className?: string;
}

export function SailingShips({ className }: SailingShipsProps) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      {/* Ship 1 — large, slow, foreground */}
      <div className="absolute bottom-[22%] motion-safe:animate-[sail-right_45s_linear_infinite] md:bottom-[28%]">
        <ShipSilhouette className="h-10 w-16 text-[var(--text-primary)] opacity-[0.08] md:h-12 md:w-20" />
      </div>

      {/* Ship 2 — medium, moderate speed, mid-ground */}
      <div className="absolute bottom-[32%] motion-safe:animate-[sail-left_55s_linear_infinite] md:bottom-[38%]">
        <ShipSilhouette className="h-6 w-10 text-[var(--text-primary)] opacity-[0.05] md:h-8 md:w-12" />
      </div>

      {/* Ship 3 — small, slow, background/distant */}
      <div className="absolute bottom-[42%] motion-safe:animate-[sail-right_70s_linear_infinite] [animation-delay:-20s] md:bottom-[48%]">
        <ShipSilhouette className="h-4 w-7 text-[var(--text-primary)] opacity-[0.03] md:h-5 md:w-8" />
      </div>
    </div>
  );
}
