"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Anchor, Home, Compass } from "lucide-react";
import { cn } from "@/lib/utils/cn";

// What every motion decision here communicates:
//
// 1. wave-swell (CSS, 6s loop) — "The water is still moving. You're adrift,
//    not gone. The sea persists even when no chart exists here."
//
// 2. boat-drift (custom spring, y + rotate) — "The boat is alive. Drifting,
//    not sunk. There is still hope for navigation."
//
// 3. heading spring — "This state has weight. 404 settled here. It landed."
//    The spring overshoot communicates that the absence is real and present.
//
// 4. compass slow-spin (8s) — "Even without a destination, the compass still
//    points. Your sense of direction exists. Use it."

// SVG wave path — smooth sinusoidal curve for the ocean surface
// Three wave layers at different amplitudes + phase offsets = depth
const WAVE_PATH_1 =
  "M0,32 C80,18 160,46 240,32 C320,18 400,46 480,32 C560,18 640,46 720,32 C800,18 880,46 960,32 L960,80 L0,80 Z";
const WAVE_PATH_2 =
  "M0,40 C100,26 200,54 300,40 C400,26 500,54 600,40 C700,26 800,54 900,40 L960,40 L960,80 L0,80 Z";
const WAVE_PATH_3 =
  "M0,52 C120,38 240,66 360,52 C480,38 600,66 720,52 C840,38 960,52 960,52 L960,80 L0,80 Z";

export default function NotFoundPage() {
  return (
    <div
      className={cn(
        "relative min-h-screen w-full overflow-hidden",
        "flex flex-col items-center justify-center",
        "px-6 pb-24"
      )}
      style={{
        background: `linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 60%, var(--sky-horizon) 100%)`,
      }}
    >
      {/* ── Ambient horizon glow ─────────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-64"
        style={{
          background: `linear-gradient(to top, rgba(56, 189, 248, 0.15) 0%, transparent 100%)`,
        }}
      />

      {/* ── Main content ─────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-lg">

        {/* Illustration: boat on water */}
        <motion.div
          className="mb-8 relative"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* The boat drifts gently — communicates: alive, adrift, not lost */}
          <motion.div
            animate={{
              y: [0, -6, -2, -7, -1, 0],
              rotate: [0, 1.5, -0.5, 1, -1, 0],
            }}
            transition={{
              duration: 6,
              ease: "easeInOut",
              repeat: Infinity,
              repeatType: "loop",
            }}
          >
            <svg
              width="200"
              height="120"
              viewBox="0 0 200 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Small sailing vessel adrift"
            >
              {/* Hull */}
              <path
                d="M40 80 Q100 92 160 80 L150 96 Q100 106 50 96 Z"
                fill="var(--text-primary)"
                opacity="0.85"
              />
              {/* Hull highlight */}
              <path
                d="M55 84 Q100 90 145 84"
                stroke="var(--surface)"
                strokeWidth="1.5"
                opacity="0.3"
              />
              {/* Mast */}
              <line
                x1="100" y1="80"
                x2="100" y2="18"
                stroke="var(--text-primary)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Main sail — billowed slightly to the right (wind from left) */}
              <path
                d="M100,22 Q128,42 122,74 L100,78 Z"
                fill="var(--surface)"
                stroke="var(--border)"
                strokeWidth="1"
                opacity="0.95"
              />
              {/* Fore sail */}
              <path
                d="M100,28 Q80,46 84,72 L100,76 Z"
                fill="var(--surface)"
                stroke="var(--border)"
                strokeWidth="0.75"
                opacity="0.8"
              />
              {/* Boom */}
              <line
                x1="100" y1="74"
                x2="126" y2="80"
                stroke="var(--text-primary)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Flag */}
              <path
                d="M100,18 L118,24 L100,30 Z"
                fill="var(--gold)"
                opacity="0.9"
              />
            </svg>
          </motion.div>
        </motion.div>

        {/* 404 number — spring entrance communicates the absence landed */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.15,
          }}
          className={cn(
            "text-[6rem] font-bold leading-none mb-2",
            "font-[family-name:var(--font-heading)]",
            "tracking-tight"
          )}
          style={{
            color: "transparent",
            backgroundImage: `linear-gradient(135deg, var(--ocean) 0%, var(--teal) 50%, var(--ocean-deep) 100%)`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
        >
          404
        </motion.div>

        {/* Heading */}
        <motion.h1
          className={cn(
            "text-3xl font-bold mb-3",
            "font-[family-name:var(--font-heading)]",
            "text-[color:var(--text-primary)]"
          )}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        >
          Lost at sea
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className={cn(
            "text-base leading-relaxed mb-10",
            "text-[color:var(--text-secondary)]",
            "max-w-sm"
          )}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.33 }}
        >
          The waters you seek don&apos;t exist on our charts.
          <br />
          <span className="text-[color:var(--text-tertiary)] text-sm">
            Perhaps the tide carried it away — or the map was never drawn.
          </span>
        </motion.p>

        {/* CTA button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.45,
            ease: [0.34, 1.56, 0.64, 1], // spring — button arriving with snap
            delay: 0.42,
          }}
        >
          <Link
            href="/home"
            className={cn(
              "inline-flex items-center gap-2.5",
              "px-6 py-3 rounded-[var(--radius-lg)]",
              "bg-[color:var(--gold)] text-[color:var(--text-on-gold)]",
              "font-semibold text-sm",
              "shadow-[var(--shadow-gold)]",
              "transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)]",
              "hover:bg-[color:var(--gold-muted)] hover:-translate-y-0.5 hover:shadow-[0_6px_24px_rgba(200,149,46,0.25)]",
              "active:translate-y-0 active:shadow-[var(--shadow-gold)]",
              "btn-push"
            )}
          >
            <Anchor size={16} strokeWidth={2.5} />
            Return to harbor
            <Home size={14} strokeWidth={2} className="opacity-60" />
          </Link>
        </motion.div>

        {/* Compass decoration — slow spin communicates: direction exists */}
        <motion.div
          className="mt-12 opacity-25"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.25, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.55 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, ease: "linear", repeat: Infinity }}
          >
            <Compass
              size={32}
              className="text-[color:var(--teal)]"
              strokeWidth={1.5}
            />
          </motion.div>
        </motion.div>
      </div>

      {/* ── Wave animation at bottom ─────────────────────────────────────
          Three layered SVG waves, each drifting at a different speed.
          Communicates: "The water persists. You're adrift, not erased."
          GPU composited via translateX on transform only.
      ─────────────────────────────────────────────────────────────── */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 overflow-hidden"
        style={{ height: "80px" }}
      >
        {/* Wave layer 3 — deepest, slowest, most opaque */}
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 18,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
        >
          <path d={WAVE_PATH_3 + " " + WAVE_PATH_3.replace(/M0/g, "M960")} fill="var(--water-surface)" opacity="0.12" />
        </motion.svg>

        {/* Wave layer 2 — mid-depth */}
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 12,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
        >
          <path d={WAVE_PATH_2 + " " + WAVE_PATH_2.replace(/M0/g, "M960")} fill="var(--water-surface)" opacity="0.16" />
        </motion.svg>

        {/* Wave layer 1 — surface, fastest, most visible */}
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 8,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
        >
          <path d={WAVE_PATH_1 + " " + WAVE_PATH_1.replace(/M0/g, "M960")} fill="var(--water-surface)" opacity="0.22" />
        </motion.svg>
      </div>
    </div>
  );
}
