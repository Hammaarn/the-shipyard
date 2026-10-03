"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Anchor, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// What this layout communicates via motion:
//
// 1. compass-drift (120s) — "Navigation is always happening in the background.
//    You are oriented. Something is watching over the sea."
//    Ultra-slow: registers as atmosphere, not distraction.
//
// 2. card spring-entrance — "Your form arrived with weight. It settled."
//    The card overshoots slightly (y: -6 → 0), communicating physical mass.
//
// 3. branding fade-up — "The identity preceded you. You're entering a real place."
//    Delayed slightly behind the background so context arrives before content.

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative min-h-screen w-full overflow-hidden",
        "flex flex-col items-center justify-center",
        "px-4 py-12"
      )}
      style={{
        background: `linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 55%, var(--sky-horizon) 100%)`,
      }}
    >
      {/* ── Compass watermark ────────────────────────────────────────────
          compass-drift: 360° over 120s. Pure GPU transform.
          So slow it reads as atmosphere, not motion.
          Communicates: "Navigation is always active here."
      ─────────────────────────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center",
          "select-none"
        )}
      >
        <svg
          viewBox="0 0 400 400"
          className={cn(
            "w-[520px] h-[520px] opacity-[0.06]",
            // compass-drift is defined in globals.css
            "animate-[compass-drift_120s_linear_infinite]"
          )}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer ring */}
          <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="2" className="text-[color:var(--teal)]" />
          <circle cx="200" cy="200" r="178" stroke="currentColor" strokeWidth="0.75" className="text-[color:var(--teal)]" />

          {/* Cardinal tick marks — N/E/S/W longer, rest short */}
          {Array.from({ length: 32 }).map((_, i) => {
            const angle = (i * 360) / 32;
            const isCardinal = i % 8 === 0;
            const isIntercardinal = i % 4 === 0 && !isCardinal;
            const length = isCardinal ? 18 : isIntercardinal ? 12 : 7;
            const r1 = 178;
            const r2 = r1 - length;
            const rad = (angle * Math.PI) / 180;
            const x1 = 200 + r1 * Math.sin(rad);
            const y1 = 200 - r1 * Math.cos(rad);
            const x2 = 200 + r2 * Math.sin(rad);
            const y2 = 200 - r2 * Math.cos(rad);
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="currentColor"
                strokeWidth={isCardinal ? 2 : 1}
                className="text-[color:var(--teal)]"
              />
            );
          })}

          {/* Cardinal letters */}
          {[
            { label: "N", x: 200, y: 28 },
            { label: "E", x: 374, y: 206 },
            { label: "S", x: 200, y: 384 },
            { label: "W", x: 24, y: 206 },
          ].map(({ label, x, y }) => (
            <text
              key={label}
              x={x} y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="18"
              fontWeight="600"
              fontFamily="var(--font-heading)"
              fill="currentColor"
              className="text-[color:var(--teal)]"
            >
              {label}
            </text>
          ))}

          {/* Inner rings */}
          <circle cx="200" cy="200" r="80" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" className="text-[color:var(--teal)]" />
          <circle cx="200" cy="200" r="40" stroke="currentColor" strokeWidth="0.75" className="text-[color:var(--teal)]" />

          {/* North needle — points up, filled */}
          <polygon
            points="200,60 193,200 200,195 207,200"
            fill="currentColor"
            className="text-[color:var(--gold)]"
          />
          {/* South needle — points down, outlined */}
          <polygon
            points="200,340 193,200 200,205 207,200"
            fill="currentColor"
            opacity="0.4"
            className="text-[color:var(--teal)]"
          />

          {/* Center pip */}
          <circle cx="200" cy="200" r="8" fill="currentColor" className="text-[color:var(--gold)]" />
          <circle cx="200" cy="200" r="3" fill="currentColor" className="text-[color:var(--sky-top)]" />
        </svg>
      </div>

      {/* ── Back to home link ─────────────────────────────────────────── */}
      <motion.div
        className="absolute top-6 left-6 z-10"
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link
          href="/"
          className={cn(
            "inline-flex items-center gap-1.5 text-sm font-medium",
            "text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]",
            "transition-colors duration-[var(--duration-normal)]",
            "group"
          )}
        >
          <ArrowLeft
            size={15}
            className="transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          Back to harbor
        </Link>
      </motion.div>

      {/* ── Auth card ────────────────────────────────────────────────────
          spring-entrance communicates: "This form has weight. It settled."
          The slight overshoot (y: -6px at 40%) installs the sense of mass.
      ─────────────────────────────────────────────────────────────── */}
      <motion.div
        className={cn(
          "relative z-10 w-full max-w-md",
          "bg-[color:var(--surface)] rounded-[var(--radius-xl)]",
          "shadow-[var(--shadow-lg)]",
          "border border-[color:var(--border-subtle)]",
          "px-8 py-10"
        )}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1],
          delay: 0.1,
        }}
      >
        {/* Branding header */}
        <motion.div
          className="flex flex-col items-center gap-3 mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.22 }}
        >
          <div
            className={cn(
              "flex items-center justify-center",
              "w-12 h-12 rounded-[var(--radius-lg)]",
              "bg-[color:var(--gold-subtle)]",
              "border border-[color:var(--gold)]/20"
            )}
          >
            <Anchor
              size={22}
              className="text-[color:var(--gold)]"
              strokeWidth={2}
            />
          </div>

          <div className="text-center">
            <p className="text-xs font-semibold tracking-widest uppercase text-[color:var(--text-tertiary)] mb-1">
              The Shipyard
            </p>
            {/* page-level h1 comes from the child page */}
          </div>
        </motion.div>

        {/* Child page content (sign-in / sign-up / etc.) */}
        {children}
      </motion.div>

      {/* ── Subtle horizon glow — warm sunlight pooling at the bottom ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-48"
        style={{
          background: `linear-gradient(to top, rgba(200, 149, 46, 0.08) 0%, transparent 100%)`,
        }}
      />
    </div>
  );
}
