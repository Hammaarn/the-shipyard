"use client";

import { cn } from "@/lib/utils/cn";

/**
 * Layered ocean wave system.
 * 4 SVG wave layers at different speeds, opacities, and colors.
 * Each wave is 200% wide and translates left to create continuous motion.
 * All animation uses transform (GPU composited, 60fps).
 * Reduced motion: waves render static (no animation).
 */

interface OceanWavesProps {
  className?: string;
  /** "hero" = tall dramatic waves, "divider" = subtle thin waves */
  variant?: "hero" | "divider";
}

export function OceanWaves({ className, variant = "hero" }: OceanWavesProps) {
  const isHero = variant === "hero";
  const height = isHero ? "h-[280px] md:h-[360px]" : "h-[80px] md:h-[120px]";

  return (
    <div
      className={cn("pointer-events-none relative w-full overflow-hidden", height, className)}
      aria-hidden="true"
    >
      {/* Wave 4 — deepest, slowest, darkest */}
      <svg
        className={cn(
          "absolute bottom-0 left-0 w-[200%] motion-safe:animate-[wave-drift_25s_linear_infinite]",
          isHero ? "h-[55%]" : "h-[70%]"
        )}
        viewBox="0 0 2400 120"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,60 C150,90 350,30 600,60 C850,90 1050,30 1200,60 C1350,90 1550,30 1800,60 C2050,90 2250,30 2400,60 L2400,120 L0,120 Z"
          fill="var(--background)"
          opacity="0.4"
        />
      </svg>

      {/* Wave 3 — mid-depth, medium speed */}
      <svg
        className={cn(
          "absolute bottom-0 left-0 w-[200%] motion-safe:animate-[wave-drift_18s_linear_infinite_reverse]",
          isHero ? "h-[45%]" : "h-[55%]"
        )}
        viewBox="0 0 2400 120"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,50 C200,80 400,20 600,55 C800,85 1000,25 1200,50 C1400,80 1600,20 1800,55 C2000,85 2200,25 2400,50 L2400,120 L0,120 Z"
          fill="var(--surface)"
          opacity="0.3"
        />
      </svg>

      {/* Wave 2 — closer, faster, teal-tinted */}
      <svg
        className={cn(
          "absolute bottom-0 left-0 w-[200%] motion-safe:animate-[wave-drift_12s_linear_infinite]",
          isHero ? "h-[35%]" : "h-[40%]"
        )}
        viewBox="0 0 2400 120"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,65 C180,40 380,85 600,55 C820,30 980,80 1200,65 C1380,45 1580,85 1800,55 C2020,30 2180,80 2400,65 L2400,120 L0,120 Z"
          fill="var(--teal)"
          opacity="0.06"
        />
      </svg>

      {/* Wave 1 — foreground, fastest, most visible */}
      <svg
        className={cn(
          "absolute bottom-0 left-0 w-[200%] motion-safe:animate-[wave-drift_8s_linear_infinite_reverse]",
          isHero ? "h-[25%]" : "h-[30%]"
        )}
        viewBox="0 0 2400 120"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,70 C160,50 340,90 600,65 C860,40 1040,90 1200,70 C1360,50 1540,90 1800,65 C2060,40 2240,90 2400,70 L2400,120 L0,120 Z"
          fill="var(--background)"
          opacity="0.7"
        />
      </svg>
    </div>
  );
}
