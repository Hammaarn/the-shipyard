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
        "relative flex flex-col items-center justify-center p-5 rounded-[5px] border border-[#203a4c] bg-[#0f2331] overflow-hidden",
        className
      )}
    >
      {/* Radar Screen */}
      <div className="relative h-44 w-44 rounded-full border border-[#2e526b] bg-[#08151e] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-4 rounded-full border border-white/[0.06]" />
        <div className="absolute inset-10 rounded-full border border-white/[0.08]" />
        <div className="absolute inset-16 rounded-full border border-white/[0.1]" />

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-full w-px bg-white/[0.08]" />
          <div className="w-full h-px bg-white/[0.08]" />
        </div>

        <span className="absolute top-1 font-mono text-[8px] text-[#8fa3b0]">000°</span>
        <span className="absolute right-1 font-mono text-[8px] text-[#8fa3b0]">090°</span>
        <span className="absolute bottom-1 font-mono text-[8px] text-[#8fa3b0]">180°</span>
        <span className="absolute left-1 font-mono text-[8px] text-[#8fa3b0]">270°</span>

        {isScanning && (
          <div className="absolute inset-0 animate-radar-sweep pointer-events-none">
            <div
              className="h-1/2 w-1/2 origin-bottom-right"
              style={{
                background:
                  "conic-gradient(from 180deg at 100% 100%, rgba(179, 56, 28, 0.38) 0deg, rgba(179, 56, 28, 0) 50deg)",
              }}
            />
          </div>
        )}

        {isVerified && (
          <div className="absolute top-12 right-12 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-[#1f6b53]" />
            <div className="absolute h-6 w-6 rounded-full border border-[#1f6b53] animate-radar-ping pointer-events-none" />
          </div>
        )}

        <div className="relative z-10 h-2 w-2 rounded-full bg-[#f6f4ed]" />
      </div>

      {/* Telemetry Status Readout */}
      <div className="mt-3 font-mono text-[11px] text-center">
        {isScanning ? (
          <div className="text-[#f6f4ed] animate-pulse flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b3381c]" />
            <span>SÖKER SIGNAL I SKÄRGÅRDEN...</span>
          </div>
        ) : isVerified ? (
          <div className="text-[#7ae09b] flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1f6b53]" />
            <span>KONTAKT ETABLERAD: BACKLÄNK BEKRÄFTAD</span>
          </div>
        ) : error ? (
          <div className="text-[#ffaa94] flex items-center gap-1.5 justify-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b3381c]" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="text-[#8fa3b0]">RADAR REDO FÖR PEJLING</div>
        )}
      </div>
    </div>
  );
}
