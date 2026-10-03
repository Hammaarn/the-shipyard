"use client";

import { cn } from "@/lib/utils/cn";

/**
 * Seagulls drifting across the sky.
 * Simple V-shaped silhouettes at different sizes and speeds.
 * Some glide smoothly, some bob slightly (vertical oscillation).
 * Pure CSS animation on transform.
 */

function Gull({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0,10 Q8,0 20,8 Q32,0 40,10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

interface SeagullsProps {
  className?: string;
}

export function Seagulls({ className }: SeagullsProps) {
  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      {/* Gull 1 — large, slow, mid-height */}
      <div
        className="absolute top-[15%] motion-safe:animate-[sail-right_35s_linear_infinite]"
        style={{ animationDelay: "-5s" }}
      >
        <div className="motion-safe:animate-[gull-bob_3s_ease-in-out_infinite]">
          <Gull className="h-4 w-8 text-[var(--text-primary)] opacity-[0.12]" />
        </div>
      </div>

      {/* Gull 2 — medium, moderate speed, higher */}
      <div
        className="absolute top-[8%] motion-safe:animate-[sail-left_40s_linear_infinite]"
        style={{ animationDelay: "-12s" }}
      >
        <div className="motion-safe:animate-[gull-bob_2.5s_ease-in-out_infinite]" style={{ animationDelay: "-1s" }}>
          <Gull className="h-3 w-6 text-[var(--text-primary)] opacity-[0.08]" />
        </div>
      </div>

      {/* Gull 3 — small, far away, slow */}
      <div
        className="absolute top-[22%] motion-safe:animate-[sail-right_50s_linear_infinite]"
        style={{ animationDelay: "-25s" }}
      >
        <div className="motion-safe:animate-[gull-bob_4s_ease-in-out_infinite]" style={{ animationDelay: "-2s" }}>
          <Gull className="h-2 w-4 text-[var(--text-primary)] opacity-[0.05]" />
        </div>
      </div>

      {/* Gull 4 — medium, crossing opposite direction */}
      <div
        className="absolute top-[12%] motion-safe:animate-[sail-left_30s_linear_infinite]"
        style={{ animationDelay: "-18s" }}
      >
        <div className="motion-safe:animate-[gull-bob_3.5s_ease-in-out_infinite]">
          <Gull className="h-3 w-5 text-[var(--text-primary)] opacity-[0.07]" />
        </div>
      </div>

      {/* Gull pair 5+6 — two close together, far background */}
      <div
        className="absolute top-[18%] motion-safe:animate-[sail-right_60s_linear_infinite]"
        style={{ animationDelay: "-35s" }}
      >
        <div className="flex gap-3 motion-safe:animate-[gull-bob_3s_ease-in-out_infinite]" style={{ animationDelay: "-0.5s" }}>
          <Gull className="h-2 w-3 text-[var(--text-primary)] opacity-[0.04]" />
          <Gull className="h-2 w-3 -translate-y-1 text-[var(--text-primary)] opacity-[0.035]" />
        </div>
      </div>
    </div>
  );
}
