"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Anchor, Home, Compass } from "lucide-react";

const WAVE_PATH_1 =
  "M0,32 C80,18 160,46 240,32 C320,18 400,46 480,32 C560,18 640,46 720,32 C800,18 880,46 960,32 L960,80 L0,80 Z";
const WAVE_PATH_2 =
  "M0,40 C100,26 200,54 300,40 C400,26 500,54 600,40 C700,26 800,54 900,40 L960,40 L960,80 L0,80 Z";
const WAVE_PATH_3 =
  "M0,52 C120,38 240,66 360,52 C480,38 600,66 720,52 C840,38 960,52 960,52 L960,80 L0,80 Z";

export default function NotFoundPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center bg-[#f6f4ed] text-[#0f2331] px-6 pb-24">
      <div className="relative z-10 flex flex-col items-center text-center max-w-lg">
        <motion.div
          className="mb-8 relative"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <motion.div
            animate={{ y: [0, -5, -1, -6, 0], rotate: [0, 1.2, -0.5, 0.8, 0] }}
            transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
          >
            <svg width="200" height="120" viewBox="0 0 200 120" fill="none" aria-label="Segelskepp till havs">
              <path d="M40 80 Q100 92 160 80 L150 96 Q100 106 50 96 Z" fill="#0f2331" />
              <path d="M55 86 Q100 92 145 86" stroke="#b3381c" strokeWidth="1.5" />
              <line x1="100" y1="80" x2="100" y2="18" stroke="#0f2331" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M100,22 Q128,42 122,74 L100,78 Z" fill="#ffffff" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M100,28 Q80,46 84,72 L100,76 Z" fill="#eeebe2" stroke="#0f2331" strokeWidth="1" />
              <line x1="100" y1="74" x2="126" y2="80" stroke="#0f2331" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M100,18 L118,24 L100,30 Z" fill="#b3381c" />
            </svg>
          </motion.div>
        </motion.div>

        <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#b3381c] mb-2">
          Korsat sjömärke · 404
        </div>

        <h1 className="font-sans text-4xl sm:text-5xl font-bold tracking-[-0.04em] text-[#0f2331] mb-3">
          Utanför{" "}
          <em className="font-display italic font-normal text-[#b3381c]">
            sjökortet
          </em>
        </h1>

        <p className="text-[16px] leading-relaxed mb-8 text-[#4d5c66] max-w-sm">
          Farvattnet du söker finns inte utritat mellan kobbarna. Ta sikte på hamninloppet igen.
        </p>

        <Link
          href="/home"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-sm transition-colors btn-tactile"
        >
          <Anchor size={16} strokeWidth={2.2} />
          <span>Tillbaka till skärgården</span>
          <Home size={14} strokeWidth={2} className="opacity-70" />
        </Link>

        <div className="mt-10 opacity-30">
          <Compass size={28} className="text-[#0f2331]" strokeWidth={1.5} />
        </div>
      </div>

      {/* Subtle Archipelago Shoreline Hairline Ocean Waves at Footer */}
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 overflow-hidden" style={{ height: "80px" }}>
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 18, ease: "linear", repeat: Infinity }}
        >
          <path d={WAVE_PATH_3 + " " + WAVE_PATH_3.replace(/M0/g, "M960")} fill="#0f2331" opacity="0.06" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 12, ease: "linear", repeat: Infinity }}
        >
          <path d={WAVE_PATH_2 + " " + WAVE_PATH_2.replace(/M0/g, "M960")} fill="#b3381c" opacity="0.08" />
        </motion.svg>
        <motion.svg
          viewBox="0 0 960 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-[200%]"
          style={{ height: "80px" }}
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 8, ease: "linear", repeat: Infinity }}
        >
          <path d={WAVE_PATH_1 + " " + WAVE_PATH_1.replace(/M0/g, "M960")} fill="#0f2331" opacity="0.09" />
        </motion.svg>
      </div>
    </div>
  );
}
