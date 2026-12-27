"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils/cn";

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
        "bg-[#fbfaf7] text-[#151515] px-4 py-12"
      )}
    >
      {/* Subtle OpenSverige Architectural Paper Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
      >
        <svg
          viewBox="0 0 400 400"
          className="w-[540px] h-[540px] text-[#e4e2dc] animate-[compass-drift_120s_linear_infinite]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="178" stroke="currentColor" strokeWidth="0.75" />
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
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth={isCardinal ? 2 : 1}
                opacity={isCardinal ? 0.9 : 0.6}
              />
            );
          })}
          <polygon points="200,32 204,195 200,200 196,195" fill="#b72c07" opacity="0.25" />
          <circle cx="200" cy="200" r="6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Back to harbor */}
      <motion.div
        className="absolute top-6 left-6 z-10"
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      >
        <Link
          href="/home"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#5b5651] hover:text-[#b72c07] transition-colors group"
        >
          <ArrowLeft
            size={14}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
          />
          <span>opensverige · varvet</span>
        </Link>
      </motion.div>

      {/* Main White Paper Card */}
      <motion.div
        className={cn(
          "relative z-10 w-full max-w-2xl mt-8",
          "bg-[#ffffff] rounded-[7px]",
          "shadow-[0_18px_40px_-16px_rgba(20,8,4,0.22)]",
          "border border-[#e4e2dc]",
          "px-6 sm:px-8 py-8"
        )}
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
