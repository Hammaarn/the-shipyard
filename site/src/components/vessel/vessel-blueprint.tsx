"use client";

import React, { useState } from "react";
import {
  Compass,
  Users,
  Box,
} from "lucide-react";
import { Vessel } from "@/types/member";
import { cn } from "@/lib/utils/cn";

interface VesselBlueprintProps {
  vessel: Vessel;
  className?: string;
  interactive?: boolean;
  onRoleClick?: (role: string) => void;
}

export function VesselBlueprint({
  vessel,
  className,
  onRoleClick,
}: VesselBlueprintProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "cargo" | "crew">("profile");

  const isShipped = vessel.status === "shipped";

  // Vessel classification specifics
  const specs = {
    sloop: {
      typeSwedish: "Slup (Snabbprototyp / Solo)",
      length: "12.4 m",
      beam: "3.8 m",
      draft: "1.4 m",
      displacement: "6.2 ton",
      masts: 1,
      maxCrew: 2,
      description: "Lättgående enmastad slup. Perfekt för snabba MVP:er och helghack.",
    },
    schooner: {
      typeSwedish: "Skonare (Ramverk / Verktyg)",
      length: "24.6 m",
      beam: "6.2 m",
      draft: "2.8 m",
      displacement: "28 ton",
      masts: 2,
      maxCrew: 4,
      description: "Tvåmastad skonare med rymligt lastrum. Optimerad för modulära bibliotek och tjänster.",
    },
    galleon: {
      typeSwedish: "Galeon (Infrastruktur / Community)",
      length: "48.2 m",
      beam: "11.4 m",
      draft: "5.2 m",
      displacement: "180 ton",
      masts: 3,
      maxCrew: 8,
      description: "Tremastad fullriggare i tre däck. Byggd för storskalig open source-infrastruktur.",
    },
  }[vessel.type];

  return (
    <div
      className={cn(
        "relative rounded-2xl border border-cyan-500/30 overflow-hidden blueprint-canvas text-cyan-100 shadow-2xl",
        className
      )}
    >
      {/* Drafting Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/20 bg-[#06111e]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-950/60 text-cyan-300">
            <Compass className="h-4 w-4 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-400/80">
                VARVSRITNING • KONTRAKT {vessel.hullDesignation || "OS-2026"}
              </span>
              <span className="rounded bg-cyan-950 px-1.5 py-0.2 font-mono text-[9px] text-cyan-300 border border-cyan-800">
                REV. B
              </span>
            </div>
            <h4 className="font-mono text-sm font-bold tracking-tight text-white">
              {vessel.name}
            </h4>
          </div>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider border",
              isShipped
                ? "bg-emerald-950/80 border-emerald-500/50 text-emerald-300"
                : "bg-amber-950/80 border-amber-500/50 text-amber-300"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isShipped ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
              )}
            />
            <span>
              {isShipped ? "Sjöduglig • Satt segel" : "I Torrdocka • Bygge pågår"}
            </span>
          </div>

          {/* View Mode Tabs */}
          <div className="hidden sm:flex rounded-lg border border-cyan-500/30 bg-[#040b14] p-0.5 text-xs">
            <button
              onClick={() => setActiveTab("profile")}
              className={cn(
                "rounded px-2 py-0.5 font-mono transition-colors",
                activeTab === "profile"
                  ? "bg-cyan-500/20 text-cyan-200 font-bold"
                  : "text-slate-400 hover:text-cyan-300"
              )}
            >
              Ritning
            </button>
            <button
              onClick={() => setActiveTab("cargo")}
              className={cn(
                "rounded px-2 py-0.5 font-mono transition-colors",
                activeTab === "cargo"
                  ? "bg-cyan-500/20 text-cyan-200 font-bold"
                  : "text-slate-400 hover:text-cyan-300"
              )}
            >
              Last ({vessel.cargo?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab("crew")}
              className={cn(
                "rounded px-2 py-0.5 font-mono transition-colors",
                activeTab === "crew"
                  ? "bg-cyan-500/20 text-cyan-200 font-bold"
                  : "text-slate-400 hover:text-cyan-300"
              )}
            >
              Besättning ({vessel.crewRolesNeeded?.length || 0})
            </button>
          </div>
        </div>
      </div>

      {/* Main Drafting Canvas Area */}
      <div className="relative p-5 sm:p-6 min-h-[220px]">
        {/* Subtle Drafting Watermark Coordinate Axes */}
        <div className="pointer-events-none absolute right-4 top-3 font-mono text-[9px] text-cyan-500/30 text-right">
          POS: 59°19&apos;42&quot;N 18°04&apos;12&quot;E<br />
          DATUM: WGS84 • GRID: 8M
        </div>

        {activeTab === "profile" && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Vector Hull Schematic */}
            <div className="relative w-full max-w-md h-40 sm:h-44 flex items-center justify-center">
              {/* Dynamic SVG Blueprint Hull */}
              <svg
                viewBox="0 0 420 160"
                className="w-full h-full stroke-cyan-400/80 fill-none"
                style={{ filter: "drop-shadow(0 0 6px rgba(14, 165, 233, 0.25))" }}
              >
                {/* Waterline / Plimsoll Axis */}
                <line
                  x1="10"
                  y1="110"
                  x2="410"
                  y2="110"
                  stroke="rgba(14, 165, 233, 0.4)"
                  strokeDasharray="4 3"
                  strokeWidth="1"
                />
                <text
                  x="15"
                  y="106"
                  fill="rgba(14, 165, 233, 0.6)"
                  fontFamily="monospace"
                  fontSize="8"
                >
                  VATTENLINJE (DWL)
                </text>

                {/* Plimsoll Seaworthiness Mark on hull */}
                <g transform="translate(210, 110)">
                  <circle r="7" stroke="rgba(14, 165, 233, 0.8)" strokeWidth="1.2" />
                  <line x1="-12" y1="0" x2="12" y2="0" stroke="rgba(14, 165, 233, 0.8)" strokeWidth="1.2" />
                  <text
                    x="-18"
                    y="3"
                    fill="rgba(14, 165, 233, 0.8)"
                    fontFamily="monospace"
                    fontSize="7"
                    fontWeight="bold"
                  >
                    OS
                  </text>
                </g>

                {/* Hull Drawings based on vessel type */}
                {vessel.type === "sloop" && (
                  <g>
                    {/* Keel & Hull */}
                    <path
                      d="M 50 110 Q 90 142, 210 142 Q 330 142, 370 100 L 360 85 L 70 85 Z"
                      strokeWidth="1.6"
                      fill="rgba(14, 165, 233, 0.05)"
                    />
                    {/* Keel ballast fin */}
                    <path d="M 190 142 L 205 158 L 225 158 L 220 142 Z" strokeWidth="1.2" />
                    {/* Mast */}
                    <line x1="190" y1="85" x2="190" y2="15" strokeWidth="2" />
                    {/* Shrouds / Stays */}
                    <line x1="190" y1="20" x2="70" y2="85" strokeWidth="1" strokeDasharray="3 2" />
                    <line x1="190" y1="20" x2="360" y2="85" strokeWidth="1" strokeDasharray="3 2" />
                    {/* Mainsail profile */}
                    <path
                      d="M 190 22 Q 130 50, 110 82 L 188 82 Z"
                      strokeWidth="1.2"
                      fill="rgba(14, 165, 233, 0.08)"
                    />
                    {/* Jib sail */}
                    <path
                      d="M 192 25 L 340 82 L 200 82 Z"
                      strokeWidth="1.2"
                      fill="rgba(14, 165, 233, 0.06)"
                    />
                    {/* Cockpit */}
                    <rect x="90" y="78" width="40" height="7" strokeWidth="1" />
                  </g>
                )}

                {vessel.type === "schooner" && (
                  <g>
                    {/* Hull */}
                    <path
                      d="M 35 110 Q 70 145, 210 145 Q 350 145, 390 92 L 375 80 L 50 80 Z"
                      strokeWidth="1.8"
                      fill="rgba(14, 165, 233, 0.06)"
                    />
                    {/* Bowsprit */}
                    <line x1="375" y1="80" x2="415" y2="70" strokeWidth="1.8" />
                    {/* Fore-mast */}
                    <line x1="280" y1="80" x2="280" y2="18" strokeWidth="1.8" />
                    {/* Main-mast */}
                    <line x1="150" y1="80" x2="150" y2="10" strokeWidth="2" />
                    {/* Rigging Stays */}
                    <line x1="150" y1="12" x2="50" y2="80" strokeWidth="1" strokeDasharray="3 2" />
                    <line x1="280" y1="20" x2="415" y2="70" strokeWidth="1" strokeDasharray="3 2" />
                    <line x1="150" y1="25" x2="280" y2="35" strokeWidth="1" strokeDasharray="4 2" />
                    {/* Sails */}
                    <path
                      d="M 150 16 Q 100 45, 80 78 L 148 78 Z"
                      strokeWidth="1.2"
                      fill="rgba(14, 165, 233, 0.08)"
                    />
                    <path
                      d="M 280 22 Q 220 50, 200 78 L 278 78 Z"
                      strokeWidth="1.2"
                      fill="rgba(14, 165, 233, 0.08)"
                    />
                    <path
                      d="M 282 25 L 390 75 L 290 75 Z"
                      strokeWidth="1.2"
                      fill="rgba(14, 165, 233, 0.05)"
                    />
                    {/* Cargo hatches */}
                    <rect x="180" y="74" width="30" height="6" strokeWidth="1" />
                    <rect x="230" y="74" width="25" height="6" strokeWidth="1" />
                  </g>
                )}

                {vessel.type === "galleon" && (
                  <g>
                    {/* Deep multi-deck hull with raised castle */}
                    <path
                      d="M 25 105 Q 60 152, 210 152 Q 355 152, 395 90 L 375 75 L 330 75 L 310 82 L 90 82 L 70 70 L 30 70 Z"
                      strokeWidth="2"
                      fill="rgba(14, 165, 233, 0.08)"
                    />
                    {/* Beakhead bowsprit */}
                    <line x1="375" y1="75" x2="415" y2="60" strokeWidth="2" />
                    {/* 3 Masts */}
                    <line x1="110" y1="75" x2="110" y2="28" strokeWidth="1.6" /> {/* Mizzen */}
                    <line x1="210" y1="82" x2="210" y2="8" strokeWidth="2.2" />  {/* Main */}
                    <line x1="310" y1="82" x2="310" y2="18" strokeWidth="1.8" /> {/* Fore */}
                    {/* Yards & square sails */}
                    <line x1="175" y1="20" x2="245" y2="20" strokeWidth="1.4" />
                    <line x1="165" y1="45" x2="255" y2="45" strokeWidth="1.4" />
                    <line x1="160" y1="70" x2="260" y2="70" strokeWidth="1.4" />
                    <path
                      d="M 175 22 Q 210 32, 245 22 L 255 43 Q 210 35, 165 43 Z"
                      strokeWidth="1"
                      fill="rgba(14, 165, 233, 0.09)"
                    />
                    <path
                      d="M 165 47 Q 210 58, 255 47 L 260 68 Q 210 60, 160 68 Z"
                      strokeWidth="1"
                      fill="rgba(14, 165, 233, 0.07)"
                    />
                    {/* Gunports / Cargo Ports */}
                    <rect x="120" y="95" width="8" height="8" strokeWidth="1" />
                    <rect x="160" y="95" width="8" height="8" strokeWidth="1" />
                    <rect x="200" y="95" width="8" height="8" strokeWidth="1" />
                    <rect x="240" y="95" width="8" height="8" strokeWidth="1" />
                    <rect x="280" y="95" width="8" height="8" strokeWidth="1" />
                  </g>
                )}
              </svg>
            </div>

            {/* Specifications Matrix */}
            <div className="w-full md:w-64 space-y-3 font-mono text-xs border-t md:border-t-0 md:border-l border-cyan-500/20 pt-4 md:pt-0 md:pl-5">
              <div className="flex justify-between border-b border-cyan-900/40 pb-1">
                <span className="text-cyan-400/70">TYP / KLASS:</span>
                <span className="font-bold text-white uppercase">{vessel.type}</span>
              </div>
              <div className="flex justify-between border-b border-cyan-900/40 pb-1">
                <span className="text-cyan-400/70">TOTAL LÄNGD:</span>
                <span className="text-cyan-200">{specs.length}</span>
              </div>
              <div className="flex justify-between border-b border-cyan-900/40 pb-1">
                <span className="text-cyan-400/70">DJUPGÅENDE:</span>
                <span className="text-cyan-200">{specs.draft}</span>
              </div>
              <div className="flex justify-between border-b border-cyan-900/40 pb-1">
                <span className="text-cyan-400/70">DEPLACEMENT:</span>
                <span className="text-cyan-200">{specs.displacement}</span>
              </div>
              <div className="flex justify-between border-b border-cyan-900/40 pb-1">
                <span className="text-cyan-400/70">KÖLKAPITEL:</span>
                <span className="text-emerald-400">Sjöduglig</span>
              </div>
              <p className="font-sans text-[11px] text-slate-300 pt-1 leading-relaxed">
                {specs.description}
              </p>
            </div>
          </div>
        )}

        {/* Cargo Manifest View */}
        {activeTab === "cargo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4 text-cyan-400" />
                <span className="font-mono text-xs font-bold uppercase text-white">
                  Lastmanifest (Teknikstack i lastrummet)
                </span>
              </div>
              <span className="font-mono text-[10px] text-cyan-400/70">
                LASTKAPACITET: {(vessel.cargo || []).length} CONTAINRAR LASTADE
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {(vessel.cargo || []).map((item: string, idx: number) => (
                <div
                  key={item}
                  className="rounded-lg border border-cyan-500/30 bg-[#040e1b]/80 p-2.5 font-mono text-xs text-cyan-200 hover:border-cyan-400 transition-colors"
                >
                  <div className="flex items-center justify-between text-[10px] text-cyan-500/70 mb-1">
                    <span>BOX #{idx + 1}</span>
                    <span className="text-emerald-400 font-bold">100%</span>
                  </div>
                  <div className="font-semibold text-white truncate">{item}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Crew Stations View */}
        {activeTab === "crew" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-400" />
                <span className="font-mono text-xs font-bold uppercase text-white">
                  Mönstringsrulla & Bemanningsstationer
                </span>
              </div>
              <span className="font-mono text-[10px] text-cyan-400/70">
                MAX CREW: {specs.maxCrew}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Lead station */}
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                    BEFÄLHAVARE / SKEPPARE
                  </span>
                  <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                    BEMANNA
                  </span>
                </div>
                <p className="mt-1 font-semibold text-white text-sm">
                  {vessel.crewStationLead || "Projektledare"}
                </p>
              </div>

              {/* Vacant positions */}
              {vessel.crewRolesNeeded && vessel.crewRolesNeeded.length > 0 ? (
                vessel.crewRolesNeeded.map((role) => (
                  <div
                    key={role}
                    onClick={() => onRoleClick && onRoleClick(role)}
                    className={cn(
                      "rounded-xl border border-dashed border-cyan-500/40 bg-cyan-950/20 p-3 transition-colors",
                      onRoleClick
                        ? "cursor-pointer hover:border-cyan-300 hover:bg-cyan-900/30"
                        : ""
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                        LEDIG POSITION
                      </span>
                      <span className="rounded bg-cyan-900/60 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                        SÖKER
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="font-semibold text-white text-sm">⚓ {role}</p>
                      {onRoleClick && (
                        <span className="text-[10px] font-mono text-cyan-400 underline">
                          Mönstra på →
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-900/30 p-3 text-xs text-slate-400 flex items-center justify-center">
                  Fulltalig besättning till sjöss
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Blueprint Footer / Technical Scale Rule */}
      <div className="flex flex-wrap items-center justify-between border-t border-cyan-500/20 bg-[#040c17]/90 px-4 py-2 font-mono text-[10px] text-cyan-400/60 backdrop-blur-sm">
        <div>OPENSVERIGE MARITIMA KONSTRUKTIONSKONTOR</div>
        <div className="hidden sm:block">
          SKALA: 1:50 [METRISK] • AUKTORISERAD GENOM SAMTYCKE
        </div>
      </div>
    </div>
  );
}
