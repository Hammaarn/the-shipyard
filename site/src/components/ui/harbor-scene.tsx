"use client";

import { cn } from "@/lib/utils/cn";

/**
 * Full harbor seascape scene with depth layers.
 * Back to front: horizon → distant islands → mid water → near islands → foreground waves.
 * Each layer: different opacity, speed, size, color.
 * Ships placed at appropriate depth levels.
 *
 * Depth model:
 *   Layer 5 (horizon):  very faint, no movement, smallest
 *   Layer 4 (far):      faint, very slow movement
 *   Layer 3 (mid):      visible, slow movement
 *   Layer 2 (near):     clear, moderate movement
 *   Layer 1 (front):    most visible, fastest movement
 */

/* ──────── Island Silhouettes ──────── */

/** Distant small island with palm trees — barely visible on the horizon */
function DistantIsland({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Island base */}
      <ellipse cx="100" cy="65" rx="80" ry="15" fill="currentColor" opacity="0.6" />
      {/* Palm tree 1 */}
      <line x1="75" y1="65" x2="72" y2="30" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <path d="M72,30 Q60,22 50,28" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4" />
      <path d="M72,30 Q65,18 55,22" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4" />
      <path d="M72,30 Q80,20 88,26" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4" />
      {/* Palm tree 2 */}
      <line x1="115" y1="62" x2="118" y2="35" stroke="currentColor" strokeWidth="1.8" opacity="0.5" />
      <path d="M118,35 Q108,28 100,33" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.4" />
      <path d="M118,35 Q128,27 135,32" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.4" />
    </svg>
  );
}

/** Rocky island with vegetation and a small peak */
function RockyIsland({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Rock formation */}
      <path
        d="M20,85 Q30,50 50,45 Q65,40 80,30 Q95,40 110,42 Q130,45 150,55 Q170,70 175,85 Z"
        fill="currentColor"
        opacity="0.5"
      />
      {/* Trees on top */}
      <ellipse cx="70" cy="32" rx="18" ry="12" fill="currentColor" opacity="0.4" />
      <ellipse cx="95" cy="38" rx="14" ry="10" fill="currentColor" opacity="0.35" />
      <ellipse cx="55" cy="40" rx="10" ry="8" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

/** Lighthouse on a small rock — a landmark */
function LighthouseRock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Rock base */}
      <path d="M10,100 Q15,80 30,78 Q50,75 65,82 Q75,88 78,100 Z" fill="currentColor" opacity="0.5" />
      {/* Lighthouse body */}
      <path d="M35,78 L38,30 L52,30 L55,78 Z" fill="currentColor" opacity="0.55" />
      {/* Lighthouse top */}
      <rect x="36" y="25" width="18" height="8" rx="1" fill="currentColor" opacity="0.5" />
      {/* Light — gold glow */}
      <circle cx="45" cy="26" r="3" fill="var(--gold)" opacity="0.6" />
      <circle cx="45" cy="26" r="8" fill="var(--gold)" opacity="0.08" />
      {/* Stripes */}
      <line x1="40" y1="50" x2="50" y2="50" stroke="currentColor" strokeWidth="3" opacity="0.2" />
      <line x1="39" y1="62" x2="51" y2="62" stroke="currentColor" strokeWidth="3" opacity="0.2" />
    </svg>
  );
}

/** Ship silhouette — placed at specific depth */
function ShipSilhouette({ className, variant = "sloop" }: { className?: string; variant?: "sloop" | "galleon" }) {
  if (variant === "galleon") {
    return (
      <svg className={className} viewBox="0 0 160 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Hull */}
        <path d="M15,65 Q20,80 80,82 Q140,80 145,65 L130,65 L125,50 L35,50 L30,65 Z" fill="currentColor" opacity="0.6" />
        {/* Mast 1 */}
        <line x1="60" y1="50" x2="60" y2="12" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
        <path d="M62,14 Q82,30 62,48 Z" fill="currentColor" opacity="0.4" />
        {/* Mast 2 */}
        <line x1="100" y1="50" x2="100" y2="8" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
        <path d="M102,10 Q125,28 102,46 Z" fill="currentColor" opacity="0.4" />
        <path d="M98,12 Q78,28 98,44 Z" fill="currentColor" opacity="0.3" />
        {/* Flag */}
        <path d="M100,8 L100,4 L112,6 L100,8 Z" fill="var(--gold)" opacity="0.5" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 120 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Hull */}
      <path d="M10,55 Q15,70 60,70 Q105,70 110,55 L100,55 L95,45 L25,45 L20,55 Z" fill="currentColor" opacity="0.6" />
      {/* Mast */}
      <line x1="60" y1="45" x2="60" y2="10" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <path d="M62,12 Q80,28 62,42 Z" fill="currentColor" opacity="0.4" />
      <path d="M58,14 Q42,30 58,42 Z" fill="currentColor" opacity="0.3" />
      {/* Flag */}
      <path d="M60,10 L60,6 L70,8 L60,10 Z" fill="var(--gold)" opacity="0.5" />
    </svg>
  );
}

/** Seagull — simple V shape */
function Gull({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0,10 Q8,0 20,8 Q32,0 40,10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ──────── Water Layers ──────── */

/** A single animated water layer */
function WaterLayer({
  className,
  path,
  duration,
  reverse = false,
  fill,
  opacity,
  height,
}: {
  className?: string;
  path: string;
  duration: number;
  reverse?: boolean;
  fill: string;
  opacity: number;
  height: string;
}) {
  return (
    <svg
      className={cn(
        "absolute bottom-0 left-0 w-[200%]",
        `motion-safe:animate-[wave-drift_${duration}s_linear_infinite${reverse ? "_reverse" : ""}]`,
        height,
        className
      )}
      viewBox="0 0 2400 120"
      preserveAspectRatio="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity }}
    >
      <path d={path} fill={fill} />
    </svg>
  );
}

/* ──────── Main Scene Component ──────── */

export function HarborScene({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">

      {/* ═══ LAYER 5: Horizon water ═══ */}
      {/* Flat, still water at the horizon line — no animation, sets the depth baseline */}
      <div className="absolute left-0 right-0 bottom-[35%] h-[30%] bg-gradient-to-b from-[var(--sky-horizon)]/0 via-[var(--water-surface)]/30 to-[var(--ocean)]/50" />

      {/* ═══ LAYER 4: Distant elements ═══ */}
      {/* Far island — left side, barely visible */}
      <DistantIsland className="absolute bottom-[38%] left-[5%] h-[40px] w-[100px] text-[var(--text-primary)] opacity-[0.04] md:h-[50px] md:w-[130px]" />

      {/* Lighthouse — right side, recognizable landmark */}
      <LighthouseRock className="absolute bottom-[36%] right-[12%] h-[55px] w-[35px] text-[var(--text-primary)] opacity-[0.06] md:h-[70px] md:w-[45px]" />

      {/* Distant ship — very small, very slow */}
      <div
        className="absolute bottom-[37%] motion-safe:animate-[sail-right_90s_linear_infinite]"
        style={{ animationDelay: "-30s" }}
      >
        <ShipSilhouette className="h-[18px] w-[28px] text-[var(--text-primary)] opacity-[0.03] md:h-[22px] md:w-[35px]" />
      </div>

      {/* ═══ LAYER 3: Mid-distance ═══ */}
      {/* Rocky island — center-right */}
      <RockyIsland className="absolute bottom-[30%] right-[25%] h-[50px] w-[90px] text-[var(--text-primary)] opacity-[0.06] md:h-[65px] md:w-[120px]" />

      {/* Mid-distance water — gentle, slow waves */}
      <svg
        className="absolute bottom-[24%] left-0 w-[200%] h-[12%] motion-safe:animate-[wave-drift_30s_linear_infinite]"
        viewBox="0 0 2400 60"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,30 C200,45 400,15 600,30 C800,45 1000,15 1200,30 C1400,45 1600,15 1800,30 C2000,45 2200,15 2400,30 L2400,60 L0,60 Z"
          fill="var(--ocean)"
          opacity="0.35"
        />
      </svg>

      {/* Galleon — mid distance, moderate speed */}
      <div
        className="absolute bottom-[26%] motion-safe:animate-[sail-left_60s_linear_infinite]"
        style={{ animationDelay: "-15s" }}
      >
        <ShipSilhouette variant="galleon" className="h-[30px] w-[50px] text-[var(--text-primary)] opacity-[0.05] md:h-[40px] md:w-[65px]" />
      </div>

      {/* ═══ LAYER 2: Near water ═══ */}
      {/* Small rocky outcrop — left side */}
      <svg className="absolute bottom-[18%] left-[8%] h-[35px] w-[60px] text-[var(--text-primary)] opacity-[0.07] md:h-[45px] md:w-[80px]" viewBox="0 0 80 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5,45 Q10,25 25,20 Q40,15 55,22 Q70,30 78,45 Z" fill="currentColor" opacity="0.6" />
        <ellipse cx="30" cy="18" rx="12" ry="8" fill="currentColor" opacity="0.4" />
      </svg>

      {/* Near water waves */}
      <svg
        className="absolute bottom-[12%] left-0 w-[200%] h-[15%] motion-safe:animate-[wave-drift_20s_linear_infinite_reverse]"
        viewBox="0 0 2400 80"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,40 C180,55 360,25 600,40 C840,55 960,25 1200,40 C1380,55 1560,25 1800,40 C2040,55 2220,25 2400,40 L2400,80 L0,80 Z"
          fill="var(--background)"
          opacity="0.4"
        />
      </svg>

      {/* Sloop — near, clearer */}
      <div
        className="absolute bottom-[16%] motion-safe:animate-[sail-right_40s_linear_infinite]"
        style={{ animationDelay: "-8s" }}
      >
        <ShipSilhouette className="h-[35px] w-[55px] text-[var(--text-primary)] opacity-[0.07] md:h-[45px] md:w-[70px]" />
      </div>

      {/* ═══ LAYER 1: Foreground waves ═══ */}
      {/* Teal-tinted wave — adds color depth */}
      <svg
        className="absolute bottom-[4%] left-0 w-[200%] h-[12%] motion-safe:animate-[wave-drift_14s_linear_infinite]"
        viewBox="0 0 2400 80"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,45 C160,30 340,60 600,40 C860,20 1040,55 1200,45 C1360,35 1540,60 1800,40 C2060,20 2240,55 2400,45 L2400,80 L0,80 Z"
          fill="var(--teal)"
          opacity="0.05"
        />
      </svg>

      {/* Darkest foreground wave — creates the "shore" edge */}
      <svg
        className="absolute bottom-0 left-0 w-[200%] h-[10%] motion-safe:animate-[wave-drift_9s_linear_infinite_reverse]"
        viewBox="0 0 2400 60"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,30 C120,18 280,42 500,28 C720,14 880,42 1100,30 C1320,18 1480,42 1700,28 C1920,14 2080,42 2400,30 L2400,60 L0,60 Z"
          fill="var(--background)"
          opacity="0.8"
        />
      </svg>

      {/* ═══ SEAGULLS ═══ */}
      {/* Gull 1 — large, slow, mid-height */}
      <div className="absolute top-[15%] motion-safe:animate-[sail-right_35s_linear_infinite]" style={{ animationDelay: "-5s" }}>
        <div className="motion-safe:animate-[gull-bob_3s_ease-in-out_infinite]">
          <Gull className="h-4 w-8 text-[var(--text-primary)] opacity-[0.12]" />
        </div>
      </div>

      {/* Gull 2 — higher, opposite direction */}
      <div className="absolute top-[8%] motion-safe:animate-[sail-left_40s_linear_infinite]" style={{ animationDelay: "-12s" }}>
        <div className="motion-safe:animate-[gull-bob_2.5s_ease-in-out_infinite]" style={{ animationDelay: "-1s" }}>
          <Gull className="h-3 w-6 text-[var(--text-primary)] opacity-[0.08]" />
        </div>
      </div>

      {/* Gull 3 — small, far */}
      <div className="absolute top-[22%] motion-safe:animate-[sail-right_50s_linear_infinite]" style={{ animationDelay: "-25s" }}>
        <div className="motion-safe:animate-[gull-bob_4s_ease-in-out_infinite]" style={{ animationDelay: "-2s" }}>
          <Gull className="h-2 w-4 text-[var(--text-primary)] opacity-[0.05]" />
        </div>
      </div>

      {/* Gull pair — distant, together */}
      <div className="absolute top-[18%] motion-safe:animate-[sail-left_55s_linear_infinite]" style={{ animationDelay: "-35s" }}>
        <div className="flex gap-3 motion-safe:animate-[gull-bob_3s_ease-in-out_infinite]">
          <Gull className="h-2 w-3 text-[var(--text-primary)] opacity-[0.04]" />
          <Gull className="h-2 w-3 -translate-y-1 text-[var(--text-primary)] opacity-[0.035]" />
        </div>
      </div>
    </div>
  );
}
