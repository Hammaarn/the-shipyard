"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

interface SonarRadarProps {
  isScanning: boolean;
  isVerified?: boolean;
  error?: string | null;
  className?: string;
}

export function SonarRadar({
  isScanning,
  isVerified,
  error,
  className,
}: SonarRadarProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center p-4 rounded-2xl border border-cyan-500/30 bg-[#040e1b] overflow-hidden shadow-inner",
        className
      )}
    >
      {/* Radar CRT Screen */}
      <div className="relative h-44 w-44 rounded-full border-2 border-cyan-500/50 bg-[#020810] shadow-[0_0_20px_rgba(14,165,233,0.15)] flex items-center justify-center overflow-hidden">
        {/* Concentric Range Rings */}
        <div className="absolute inset-4 rounded-full border border-cyan-500/20" />
        <div className="absolute inset-10 rounded-full border border-cyan-500/20" />
        <div className="absolute inset-16 rounded-full border border-cyan-500/20" />

        {/* Crosshair Axes */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-full w-[1px] bg-cyan-500/20" />
          <div className="w-full h-[1px] bg-cyan-500/20" />
        </div>

        {/* Bearing Ticks */}
        <span className="absolute top-1 font-mono text-[8px] text-cyan-400/60">000°</span>
        <span className="absolute right-1 font-mono text-[8px] text-cyan-400/60">090°</span>
        <span className="absolute bottom-1 font-mono text-[8px] text-cyan-400/60">180°</span>
        <span className="absolute left-1 font-mono text-[8px] text-cyan-400/60">270°</span>

        {/* Radar Sweeping Beam */}
        {isScanning && (
          <div className="absolute inset-0 animate-radar-sweep pointer-events-none">
            <div
              className="h-1/2 w-1/2 origin-bottom-right"
              style={{
                background:
                  "conic-gradient(from 180deg at 100% 100%, rgba(14, 165, 233, 0.4) 0deg, rgba(14, 165, 233, 0) 50deg)",
              }}
            />
          </div>
        )}

        {/* Contact Blip when Verified */}
        {isVerified && (
          <div className="absolute top-12 right-12 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981]" />
            <div className="absolute h-6 w-6 rounded-full border border-emerald-400 animate-radar-ping pointer-events-none" />
          </div>
        )}

        {/* Center Origin Point */}
        <div className="relative z-10 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
      </div>

      {/* Telemetry Status Readout */}
      <div className="mt-3 font-mono text-[11px] text-center">
        {isScanning ? (
          <div className="text-cyan-300 animate-pulse flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <span>SÖKER SIGNAL ÖVER HAVET...</span>
          </div>
        ) : isVerified ? (
          <div className="text-emerald-300 flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>KONTAKT ETABLERAD: BACKLÄNK BEKRÄFTAD</span>
          </div>
        ) : error ? (
          <div className="text-amber-400 flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="text-slate-400">RADAR REDO FÖR PEJLING</div>
        )}
      </div>
    </div>
  );
}
