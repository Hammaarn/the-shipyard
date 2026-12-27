"use client";

import React, { useState } from "react";
import { Compass, Users, Box, Paintbrush, Ship, Anchor } from "lucide-react";
import { Vessel, VesselStatus } from "@/types/member";
import { getPaintOption, getStageMeta, VESSEL_STAGE_ORDER, VESSEL_STAGES } from "@/lib/data/ship-stages";
import { cn } from "@/lib/utils/cn";

interface VesselBlueprintProps {
  vessel: Vessel;
  className?: string;
  interactive?: boolean;
  onRoleClick?: (role: string) => void;
  onAdvanceStage?: (nextStage: VesselStatus) => void;
}

export function VesselBlueprint({
  vessel,
  className,
  onRoleClick,
  onAdvanceStage,
}: VesselBlueprintProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "cargo" | "crew">("profile");

  const stage: VesselStatus = vessel.status || "building";
  const stageMeta = getStageMeta(stage);
  const paintOption = getPaintOption(vessel.paintColor);
  const hullStrokeColor = stage === "building" ? "#d5c2a5" : paintOption.hex;
  const hullFillColor =
    stage === "building"
      ? "rgba(213, 194, 165, 0.08)"
      : stage === "setting_sail"
      ? `${paintOption.hex}3a`
      : `${paintOption.hex}48`;

  const specs = {
    sloop: {
      length: "12.4 m",
      draft: "1.4 m",
      displacement: "6.2 ton",
      maxCrew: 2,
      description: "Lättgående enmastad slup. Perfekt för snabba MVP:er och helghack.",
    },
    schooner: {
      length: "24.6 m",
      draft: "2.8 m",
      displacement: "28 ton",
      maxCrew: 4,
      description: "Tvåmastad skonare med rymligt lastrum. Optimerad för modulära bibliotek och tjänster.",
    },
    galleon: {
      length: "48.2 m",
      draft: "5.2 m",
      displacement: "180 ton",
      maxCrew: 8,
      description: "Tremastad fullriggare i tre däck. Byggd för storskalig open source-infrastruktur.",
    },
  }[vessel.type];

  return (
    <div
      className={cn(
        "relative rounded-[7px] border border-[#203a4c] overflow-hidden blueprint-canvas text-[#f6f4ed] shadow-[0_18px_40px_-18px_rgba(15,35,49,0.35)]",
        className
      )}
    >
      {/* Drafting Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#203a4c] bg-[#0f2331] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#2e526b] bg-[#0b1b26] text-[#d4a259]">
            <Compass className="h-4 w-4 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8fa3b0]">
                RITNING · {vessel.harbor ? vessel.harbor.toUpperCase() : "SKÄRGÅRDEN"} · {vessel.hullDesignation || "SKÄR-2026"}
              </span>
              <span className="rounded-[2px] bg-[#183345] px-1.5 py-0.2 font-mono text-[9px] text-[#f6f4ed]">
                STADIUM {stageMeta.step}/3
              </span>
            </div>
            <h4 className="font-mono text-sm font-bold tracking-tight text-white">
              {vessel.name}
            </h4>
          </div>
        </div>

        {/* Status Pill & View Mode Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wider border",
              stage === "shipped"
                ? "bg-[#1f6b53]/25 border-[#1f6b53]/45 text-[#7ae09b]"
                : stage === "setting_sail"
                ? "bg-[#b3381c]/25 border-[#b3381c]/45 text-[#ffaa94]"
                : "bg-[#8c6239]/25 border-[#d4a259]/40 text-[#e8d5b7]"
            )}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: stageMeta.dotColor }}
            />
            <span>{stageMeta.title}</span>
          </div>

          <div className="hidden sm:flex rounded-full border border-[#203a4c] bg-[#0b1b26] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono transition-colors cursor-pointer",
                activeTab === "profile"
                  ? "bg-[#f6f4ed] text-[#0f2331] font-medium"
                  : "text-[#c5d4dd] hover:text-white hover:bg-[#163042]"
              )}
            >
              Ritning
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("cargo")}
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono transition-colors cursor-pointer",
                activeTab === "cargo"
                  ? "bg-[#f6f4ed] text-[#0f2331] font-medium"
                  : "text-[#c5d4dd] hover:text-white hover:bg-[#163042]"
              )}
            >
              Last ({vessel.cargo?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("crew")}
              className={cn(
                "rounded-full px-2.5 py-0.5 font-mono transition-colors cursor-pointer",
                activeTab === "crew"
                  ? "bg-[#f6f4ed] text-[#0f2331] font-medium"
                  : "text-[#c5d4dd] hover:text-white hover:bg-[#163042]"
              )}
            >
              Besättning ({vessel.crewRolesNeeded?.length || 0})
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 3-Stage Evolution Progress Strip */}
      <div className="border-b border-[#203a4c] bg-[#0b1b26]/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex items-center gap-1.5 flex-wrap">
          {VESSEL_STAGE_ORDER.map((st, idx) => {
            const meta = VESSEL_STAGES[st];
            const isCurrent = stage === st;
            const isPast = stageMeta.step > meta.step;
            return (
              <React.Fragment key={st}>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border",
                    isCurrent
                      ? "bg-[#f6f4ed] text-[#0f2331] border-[#f6f4ed] font-bold"
                      : isPast
                      ? "bg-[#1f6b53]/25 text-[#7ae09b] border-[#1f6b53]/40"
                      : "bg-transparent text-[#6c7982] border-[#203a4c]"
                  )}
                >
                  <span>{meta.step}. {meta.shortLabel}</span>
                </span>
                {idx < VESSEL_STAGE_ORDER.length - 1 && (
                  <span className="text-[#4d5c66]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {onAdvanceStage && stageMeta.nextStage && stageMeta.nextActionLabel && (
          <button
            type="button"
            onClick={() => onAdvanceStage(stageMeta.nextStage!)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#b3381c] hover:bg-[#992d14] px-3 py-1 text-[10.5px] font-bold text-white transition-colors cursor-pointer btn-tactile"
          >
            {stage === "building" ? <Paintbrush className="h-3 w-3" /> : <Ship className="h-3 w-3" />}
            <span>{stageMeta.nextActionLabel}</span>
          </button>
        )}
      </div>

      {/* Main Drafting Canvas Area */}
      <div className="relative p-5 sm:p-6 min-h-[220px]">
        {activeTab === "profile" && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Vector Hull Schematic Evolved By Stage */}
            <div className="relative w-full max-w-md h-40 sm:h-44 flex items-center justify-center">
              <svg viewBox="0 0 440 164" className="w-full h-full fill-none">
                {/* Dock Cradle or Ocean Waterline */}
                {stage === "shipped" ? (
                  <>
                    <path
                      d="M 12 114 Q 60 109 110 114 T 210 114 T 310 114 T 404 114"
                      stroke="#4cc78c"
                      strokeDasharray="4 3"
                      strokeWidth="1.2"
                    />
                    <text x="410" y="117" fill="#7ae09b" fontFamily="monospace" fontSize="8">
                      TILL HAVS
                    </text>
                  </>
                ) : (
                  <>
                    <line
                      x1="28"
                      y1="148"
                      x2="390"
                      y2="148"
                      stroke="#d4a259"
                      strokeDasharray="3 4"
                      strokeWidth="1.1"
                    />
                    <rect x="96" y="140" width="18" height="8" stroke="#d4a259" strokeWidth="1" />
                    <rect x="292" y="140" width="18" height="8" stroke="#d4a259" strokeWidth="1" />
                    <text x="394" y="150" fill="#d4a259" fontFamily="monospace" fontSize="7.5">
                      BRYGGA
                    </text>
                  </>
                )}

                {/* STAGE 1: I hamn (Kölsträckning — exposed keel & timber ribs, no sail, no paint) */}
                {stage === "building" && (
                  <g stroke="#d5c2a5">
                    <path
                      d="M 55 106 L 372 106 L 386 82 M 55 106 Q 82 142 210 142 Q 338 142 372 106"
                      strokeWidth="1.7"
                      fill={hullFillColor}
                    />
                    {/* Exposed ribs / spant */}
                    {[95, 130, 165, 200, 235, 270, 305, 340].map((rx) => (
                      <path
                        key={rx}
                        d={`M ${rx} 88 Q ${rx - 4} 122 ${rx} 140`}
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                    ))}
                    <rect x="195" y="120" width="24" height="6" stroke="#d4a259" strokeWidth="1" />
                    <text x="210" y="66" fill="#d4a259" fontFamily="monospace" fontSize="9" textAnchor="middle">
                      OBETAT VIRKE · KÖL &amp; SPANT RESES
                    </text>
                  </g>
                )}

                {/* STAGE 2: Detaljer & Målning (Painted hull + stepped masts + details in harbor) */}
                {stage === "setting_sail" && (
                  <g>
                    <path
                      d={
                        vessel.type === "sloop"
                          ? "M 50 110 Q 90 142, 210 142 Q 330 142, 370 100 L 360 85 L 70 85 Z"
                          : vessel.type === "schooner"
                          ? "M 35 110 Q 70 145, 210 145 Q 350 145, 390 92 L 375 80 L 50 80 Z"
                          : "M 25 105 Q 60 152, 210 152 Q 355 152, 395 90 L 375 75 L 330 75 L 310 82 L 90 82 L 70 70 L 30 70 Z"
                      }
                      stroke={hullStrokeColor}
                      strokeWidth="2"
                      fill={hullFillColor}
                    />
                    {/* Paint waterline stripe */}
                    <path d="M 62 110 L 362 110" stroke={paintOption.hex} strokeWidth="2.8" />
                    {/* Masts stepped, sails furled along boom */}
                    <line x1="205" y1="82" x2="205" y2="18" stroke="#d9e5ec" strokeWidth="2" />
                    <line x1="205" y1="68" x2="105" y2="70" stroke="#d4a259" strokeWidth="4" strokeLinecap="round" />
                    {vessel.type !== "sloop" && (
                      <line x1="295" y1="82" x2="295" y2="28" stroke="#d9e5ec" strokeWidth="1.8" />
                    )}
                    <text x="205" y="45" fill={paintOption.hex} fontFamily="monospace" fontSize="9" textAnchor="middle">
                      MÅLADFÄRG ({paintOption.label.toUpperCase()}) &amp; BESLAG
                    </text>
                  </g>
                )}

                {/* STAGE 3: Skippat (Till havs — full painted hull & open sails + Plimsoll seal) */}
                {stage === "shipped" && (
                  <g stroke="#d9e5ec">
                    <g transform="translate(210, 110)">
                      <circle r="7" stroke="#d4a259" strokeWidth="1.2" />
                      <line x1="-12" y1="0" x2="12" y2="0" stroke="#d4a259" strokeWidth="1.2" />
                      <text
                        x="0"
                        y="19"
                        fill="#d4a259"
                        fontFamily="monospace"
                        fontSize="7"
                        fontWeight="bold"
                        textAnchor="middle"
                        stroke="none"
                      >
                        SV
                      </text>
                    </g>

                    {vessel.type === "sloop" && (
                      <g>
                        <path
                          d="M 50 110 Q 90 142, 210 142 Q 330 142, 370 100 L 360 85 L 70 85 Z"
                          stroke={hullStrokeColor}
                          strokeWidth="1.9"
                          fill={hullFillColor}
                        />
                        <line x1="190" y1="85" x2="190" y2="15" strokeWidth="2" />
                        <path
                          d="M 190 22 Q 130 50, 110 82 L 188 82 Z"
                          strokeWidth="1.2"
                          fill="rgba(246, 244, 237, 0.14)"
                        />
                        <path
                          d="M 192 25 L 340 82 L 200 82 Z"
                          strokeWidth="1.2"
                          fill="rgba(246, 244, 237, 0.10)"
                        />
                      </g>
                    )}

                    {vessel.type === "schooner" && (
                      <g>
                        <path
                          d="M 35 110 Q 70 145, 210 145 Q 350 145, 390 92 L 375 80 L 50 80 Z"
                          stroke={hullStrokeColor}
                          strokeWidth="2"
                          fill={hullFillColor}
                        />
                        <line x1="375" y1="80" x2="415" y2="70" strokeWidth="1.8" />
                        <line x1="280" y1="80" x2="280" y2="18" strokeWidth="1.8" />
                        <line x1="150" y1="80" x2="150" y2="10" strokeWidth="2" />
                        <path
                          d="M 150 16 Q 100 45, 80 78 L 148 78 Z"
                          strokeWidth="1.2"
                          fill="rgba(246, 244, 237, 0.14)"
                        />
                        <path
                          d="M 280 22 Q 220 50, 200 78 L 278 78 Z"
                          strokeWidth="1.2"
                          fill="rgba(246, 244, 237, 0.14)"
                        />
                        <path
                          d="M 282 25 L 390 75 L 290 75 Z"
                          strokeWidth="1.2"
                          fill="rgba(246, 244, 237, 0.08)"
                        />
                      </g>
                    )}

                    {vessel.type === "galleon" && (
                      <g>
                        <path
                          d="M 25 105 Q 60 152, 210 152 Q 355 152, 395 90 L 375 75 L 330 75 L 310 82 L 90 82 L 70 70 L 30 70 Z"
                          stroke={hullStrokeColor}
                          strokeWidth="2.1"
                          fill={hullFillColor}
                        />
                        <line x1="375" y1="75" x2="415" y2="60" strokeWidth="2" />
                        <line x1="110" y1="75" x2="110" y2="28" strokeWidth="1.6" />
                        <line x1="210" y1="82" x2="210" y2="8" strokeWidth="2.2" />
                        <line x1="310" y1="82" x2="310" y2="18" strokeWidth="1.8" />
                        <path
                          d="M 175 22 Q 210 32, 245 22 L 255 43 Q 210 35, 165 43 Z"
                          strokeWidth="1"
                          fill="rgba(246, 244, 237, 0.15)"
                        />
                        <path
                          d="M 165 47 Q 210 58, 255 47 L 260 68 Q 210 60, 160 68 Z"
                          strokeWidth="1"
                          fill="rgba(246, 244, 237, 0.10)"
                        />
                      </g>
                    )}
                  </g>
                )}
              </svg>
            </div>

            {/* Specifications Matrix */}
            <div className="w-full md:w-64 space-y-2.5 font-mono text-xs border-t md:border-t-0 md:border-l border-[#203a4c] pt-4 md:pt-0 md:pl-5">
              <div className="flex justify-between border-b border-[#203a4c] pb-1">
                <span className="text-[#8fa3b0]">STADIUM:</span>
                <span className="font-bold text-white uppercase">{stageMeta.shortLabel}</span>
              </div>
              <div className="flex justify-between border-b border-[#203a4c] pb-1">
                <span className="text-[#8fa3b0]">TYP / KLASS:</span>
                <span className="font-bold text-white uppercase">
                  {vessel.type === "sloop" ? "Slup" : vessel.type === "schooner" ? "Skonare" : "Galeon"}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#203a4c] pb-1">
                <span className="text-[#8fa3b0]">FÄRG:</span>
                <span className="inline-flex items-center gap-1.5 text-[#f6f4ed]">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/40"
                    style={{ backgroundColor: stage === "building" ? "#c8b59a" : paintOption.hex }}
                  />
                  <span>{stage === "building" ? "Omålat trä" : paintOption.label}</span>
                </span>
              </div>
              <div className="flex justify-between border-b border-[#203a4c] pb-1">
                <span className="text-[#8fa3b0]">TOTAL LÄNGD:</span>
                <span className="text-[#f6f4ed]">{specs.length}</span>
              </div>
              <div className="flex justify-between border-b border-[#203a4c] pb-1">
                <span className="text-[#8fa3b0]">DEPLACEMENT:</span>
                <span className="text-[#f6f4ed]">{specs.displacement}</span>
              </div>
              <p className="font-sans text-[11px] text-[#b4c4ce] pt-1 leading-relaxed">
                {stageMeta.summary}
              </p>
            </div>
          </div>
        )}

        {/* Cargo Manifest View */}
        {activeTab === "cargo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4 text-[#d4a259]" />
                <span className="font-mono text-xs font-bold uppercase text-white">
                  Lastmanifest (Teknikstack i lastrummet)
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#8fa3b0]">
                LASTKAPACITET: {(vessel.cargo || []).length} CONTAINRAR
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {(vessel.cargo || []).map((item: string, idx: number) => (
                <div
                  key={item}
                  className="rounded-[5px] border border-[#203a4c] bg-[#0b1b26] p-2.5 font-mono text-xs text-[#f6f4ed]"
                >
                  <div className="flex items-center justify-between text-[10px] text-[#8fa3b0] mb-1">
                    <span>BOX #{idx + 1}</span>
                    <span className="text-[#4cc78c] font-bold">KLAR</span>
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
                <Users className="h-4 w-4 text-[#d4a259]" />
                <span className="font-mono text-xs font-bold uppercase text-white">
                  Mönstringsrulla &amp; Bemanningsstationer
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#8fa3b0]">
                MAX CREW: {specs.maxCrew}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-[6px] border border-[#1f6b53]/50 bg-[#1f6b53]/15 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#4cc78c] font-bold">
                    SKEPPARE
                  </span>
                  <Anchor className="h-3.5 w-3.5 text-[#4cc78c]" />
                </div>
                <p className="mt-1 font-semibold text-white text-sm">
                  {vessel.crewStationLead || "Projektledare"}
                </p>
              </div>

              {vessel.crewRolesNeeded && vessel.crewRolesNeeded.length > 0 ? (
                vessel.crewRolesNeeded.map((role) => (
                  <div
                    key={role}
                    onClick={() => onRoleClick && onRoleClick(role)}
                    className={cn(
                      "rounded-[6px] border border-dashed border-[#2e526b] bg-[#0b1b26] p-3 transition-colors",
                      onRoleClick
                        ? "cursor-pointer hover:border-[#b3381c] hover:bg-[#163042]"
                        : ""
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#e07257]">
                        LEDIG POSITION
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <p className="font-semibold text-white text-sm">{role}</p>
                      {onRoleClick && (
                        <span className="text-[10px] font-mono text-[#e07257] underline">
                          Mönstra på →
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-[6px] border border-[#203a4c] bg-[#0b1b26] p-3 text-xs text-[#8fa3b0] flex items-center justify-center">
                  Öppen för medseglare
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Blueprint Footer / Technical Scale Rule */}
      <div className="flex flex-wrap items-center justify-between border-t border-[#203a4c] bg-[#0b1b26] px-4 py-2 font-mono text-[10px] text-[#8fa3b0]">
        <div>SKEPPSVARVETS BÅTBYGGERI · {stageMeta.locationLabel.toUpperCase()}</div>
        <div className="hidden sm:block">
          POS: 59°19&apos;N 18°42&apos;E · SKALA: 1:50 [METRISK]
        </div>
      </div>
    </div>
  );
}
