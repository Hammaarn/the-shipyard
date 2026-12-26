"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  IconAnchor,
  IconRadio,
  IconUsers,
  IconCpu,
  IconArrowRight,
  IconCrosshair,
  IconTerminal2,
  IconShieldCheck,
  IconCompass,
  IconSparkles,
} from "@tabler/icons-react";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { INITIAL_MEMBERS, INITIAL_TEAMS } from "@/lib/data/community-data";

export interface VesselBerth {
  id: string;
  name: string;
  designation: string;
  type: "sloop" | "schooner" | "galleon";
  bearingDeg: number;
  distanceNm: number;
  status: "building" | "docked" | "shipped";
  lead: string;
  rolesNeeded: string[];
  stack: string[];
  readinessPct: number;
  description: string;
}

function getDeterministicRadarCoords(seed: string): { bearingDeg: number; distanceNm: number } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const positive = Math.abs(hash);
  const bearingDeg = positive % 360;
  const distanceNm = Number((2.0 + ((positive >> 3) % 68) / 10).toFixed(1));
  return { bearingDeg, distanceNm };
}

export function HarborTacticalBridge() {
  const shouldReduce = useReducedMotion();
  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeTeams = useCommunityStore((state) => state.teams);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());

  const members = hydrated ? storeMembers : INITIAL_MEMBERS;
  const teams = hydrated ? storeTeams : INITIAL_TEAMS;
  const currentMember = hydrated ? storeCurrentMember : INITIAL_MEMBERS[0];

  // Synthesize authentic live berths from active store vessels and hackathon teams
  const liveBerths = useMemo<VesselBerth[]>(() => {
    const list: VesselBerth[] = [];

    // 1. Current member's vessel if active
    if (currentMember?.activeVessel) {
      const v = currentMember.activeVessel;
      const coords = getDeterministicRadarCoords(v.id || "current-vessel");
      list.push({
        id: v.id,
        name: v.name,
        designation: v.hullDesignation || (v.type === "sloop" ? "SLUP-01" : v.type === "galleon" ? "GALEON-01" : "SKONARE-01"),
        type: v.type,
        bearingDeg: coords.bearingDeg,
        distanceNm: coords.distanceNm,
        status: v.status === "shipped" ? "shipped" : v.status === "setting_sail" ? "docked" : "building",
        lead: v.crewStationLead || `${currentMember.displayName} (Skeppare)`,
        rolesNeeded: v.crewRolesNeeded && v.crewRolesNeeded.length > 0
          ? v.crewRolesNeeded
          : currentMember.isOpenForCollaboration
          ? ["Besättningsman (Söker)"]
          : ["Fulltalig besättning"],
        stack: v.cargo && v.cargo.length > 0 ? v.cargo : currentMember.skills.slice(0, 4),
        readinessPct: v.status === "shipped" ? 100 : v.status === "setting_sail" ? 85 : 65,
        description: v.description,
      });
    }

    // 2. Other community members with active vessels
    members.forEach((m) => {
      if (m.id !== currentMember?.id && m.activeVessel) {
        const v = m.activeVessel;
        const coords = getDeterministicRadarCoords(v.id || m.id);
        list.push({
          id: v.id,
          name: v.name,
          designation: v.hullDesignation || (v.type === "sloop" ? "SLUP-02" : v.type === "galleon" ? "GALEON-02" : "SKONARE-02"),
          type: v.type,
          bearingDeg: coords.bearingDeg,
          distanceNm: coords.distanceNm,
          status: v.status === "shipped" ? "shipped" : v.status === "setting_sail" ? "docked" : "building",
          lead: v.crewStationLead || `${m.displayName} (Skeppare)`,
          rolesNeeded: v.crewRolesNeeded && v.crewRolesNeeded.length > 0
            ? v.crewRolesNeeded
            : m.isOpenForCollaboration
            ? ["Besättningsman (Söker)"]
            : ["Fulltalig"],
          stack: v.cargo && v.cargo.length > 0 ? v.cargo : m.skills.slice(0, 4),
          readinessPct: v.status === "shipped" ? 100 : 75,
          description: v.description,
        });
      }
    });

    // 3. Community hackathon team vessels
    teams.forEach((t) => {
      const coords = getDeterministicRadarCoords(t.id);
      const openRoleTitles = t.openRoles.filter((r) => r.status === "open").map((r) => r.roleTitle);
      const stack = t.openRoles.flatMap((r) => r.requiredSkills).slice(0, 5);
      list.push({
        id: t.id,
        name: t.vesselName || `S/Y ${t.teamName}`,
        designation: t.vesselType === "sloop" ? "SLUP-T1" : t.vesselType === "galleon" ? "GALEON-T1" : "SKONARE-T1",
        type: t.vesselType,
        bearingDeg: coords.bearingDeg,
        distanceNm: coords.distanceNm,
        status: "building",
        lead: `${t.creatorName} (Team Lead)`,
        rolesNeeded: openRoleTitles.length > 0 ? openRoleTitles : ["Fulltalig besättning"],
        stack: stack.length > 0 ? stack : ["TypeScript", "Next.js", "AI Pipeline"],
        readinessPct: Math.min(95, Math.max(35, 100 - openRoleTitles.length * 15)),
        description: t.pitch,
      });
    });

    // Fallback baseline fleet if database has fewer than 2 active berths
    if (list.length < 2) {
      list.push({
        id: "vessel-openllm-fallback",
        name: "S/Y Polstjärnan (OpenLLM-Sverige)",
        designation: "SKONARE-01",
        type: "schooner",
        bearingDeg: 138,
        distanceNm: 3.8,
        status: "docked",
        lead: "Varvsledningen",
        rolesNeeded: ["Rorsman (Frontend UI)", "Maskinist (ML-Pipeline)"],
        stack: ["Rust", "Next.js 16", "PyTorch", "FastAPI"],
        readinessPct: 82,
        description: "Öppet svenskspråkigt agentramverk optimerat för lokala modeller.",
      });
    }

    return list;
  }, [members, teams, currentMember]);

  const [selectedBerthId, setSelectedBerthId] = useState<string | null>(null);
  const selectedBerth = useMemo(() => {
    if (!liveBerths.length) {
      return {
        id: "fallback",
        name: "S/Y Polstjärnan",
        designation: "SKONARE-01",
        type: "schooner" as const,
        bearingDeg: 138,
        distanceNm: 3.8,
        status: "docked" as const,
        lead: "Skeppare",
        rolesNeeded: ["Besättning"],
        stack: ["Rust", "Next.js"],
        readinessPct: 80,
        description: "Varvets flaggskepp.",
      };
    }
    return liveBerths.find((b) => b.id === selectedBerthId) || liveBerths[0];
  }, [liveBerths, selectedBerthId]);

  const [radarSweepDeg, setRadarSweepDeg] = useState(0);
  const [activeFilter, setActiveFilter] = useState<"all" | "sloop" | "schooner" | "galleon">("all");
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Smooth continuous radar sweep
  useEffect(() => {
    if (shouldReduce) return;
    const interval = setInterval(() => {
      setRadarSweepDeg((prev) => (prev + 1.25) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, [shouldReduce]);

  const handleCopyHitta = () => {
    const searchTarget = selectedBerth.stack[0] ? selectedBerth.stack[0].toLowerCase() : "rust";
    const cmd = `/hitta ${searchTarget}`;
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  const filteredBerths = liveBerths.filter((b) =>
    activeFilter === "all" ? true : b.type === activeFilter
  );

  return (
    <div className="relative w-full rounded-3xl p-1 bg-gradient-to-b from-white/[0.09] via-white/[0.03] to-transparent ring-1 ring-white/10 shadow-[0_32px_80px_rgba(0,0,0,0.85)]">
      {/* Inner Concentric Core Enclosure */}
      <div className="relative rounded-[calc(1.5rem-2px)] bg-[#050a14]/95 p-6 sm:p-8 backdrop-blur-2xl overflow-hidden border border-emerald-500/15">
        {/* Subtle Waterline Grid Background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(16,185,129,0.025)_1px,transparent_1px),linear-gradient(to_bottom,rgba(16,185,129,0.025)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"
        />

        {/* Tactical Header Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.2)]">
              <IconRadio className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-emerald-400">
                  HARBOR COMMAND • 59°19′N 18°04′E
                </span>
                <span className="rounded px-1.5 py-0.5 text-[9px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  LIVE TELEMETRY
                </span>
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-black uppercase text-white tracking-tight">
                Torrdockans Taktiska Brygga
              </h2>
            </div>
          </div>

          {/* Segmented Filter Controls */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#03060c] ring-1 ring-white/10">
            {(["all", "sloop", "schooner", "galleon"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1.5 text-xs font-mono font-semibold uppercase rounded-lg transition-all cursor-pointer ${
                  activeFilter === cat
                    ? "bg-white/[0.1] text-emerald-300 ring-1 ring-emerald-500/30 shadow-sm"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat === "all" ? "Alla" : cat === "sloop" ? "Slup" : cat === "schooner" ? "Skonare" : "Galeon"}
              </button>
            ))}
          </div>
        </div>

        {/* Main Operational Split Screen */}
        <div className="relative z-10 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Vector CRT Radar Plan Position Indicator (PPI) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 rounded-2xl bg-[#03060d]/90 border border-white/[0.06] shadow-inner relative overflow-hidden">
            {/* Range / Heading Telemetry Tags */}
            <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400 mb-2">
              <span>RNG: 10.0 NM</span>
              <span className="text-emerald-400 font-bold">
                AZ: {Math.round(radarSweepDeg).toString().padStart(3, "0")}°
              </span>
              <span>RADAR: AKTIV</span>
            </div>

            {/* CRT Physical Bezel Ring */}
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 rounded-full border-2 border-emerald-500/40 bg-[#02050a] shadow-[0_0_30px_rgba(16,185,129,0.12),inset_0_0_20px_rgba(0,0,0,0.9)] flex items-center justify-center overflow-hidden">
              {/* Concentric Nautical Distance Rings */}
              <div className="absolute inset-4 rounded-full border border-emerald-500/15" />
              <div className="absolute inset-12 rounded-full border border-emerald-500/20" />
              <div className="absolute inset-20 rounded-full border border-emerald-500/25" />
              <div className="absolute inset-28 rounded-full border border-emerald-500/30" />

              {/* Crosshair Cardinal Axes */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-full w-[1px] bg-emerald-500/20" />
                <div className="w-full h-[1px] bg-emerald-500/20" />
              </div>

              {/* Cardinal Degree Labels */}
              <span className="absolute top-1 font-mono text-[9px] text-emerald-400/80">000°</span>
              <span className="absolute right-1 font-mono text-[9px] text-emerald-400/80">090°</span>
              <span className="absolute bottom-1 font-mono text-[9px] text-emerald-400/80">180°</span>
              <span className="absolute left-1 font-mono text-[9px] text-emerald-400/80">270°</span>

              {/* Rotating Phosphor Sweeping Beam */}
              {!shouldReduce && (
                <div
                  className="absolute inset-0 pointer-events-none origin-center"
                  style={{ transform: `rotate(${radarSweepDeg}deg)` }}
                >
                  <div
                    className="h-1/2 w-1/2 origin-bottom-right"
                    style={{
                      background:
                        "conic-gradient(from 180deg at 100% 100%, rgba(16, 185, 129, 0.45) 0deg, rgba(16, 185, 129, 0) 50deg)",
                    }}
                  />
                </div>
              )}

              {/* Plotted Vessel Contacts (Polar Coordinates to Cartesian) */}
              {filteredBerths.map((berth) => {
                const rad = ((berth.bearingDeg - 90) * Math.PI) / 180;
                const distanceNormalized = (berth.distanceNm / 10) * 110;
                const x = Math.cos(rad) * distanceNormalized;
                const y = Math.sin(rad) * distanceNormalized;
                const isSelected = selectedBerth.id === berth.id;

                return (
                  <button
                    key={berth.id}
                    type="button"
                    onClick={() => setSelectedBerthId(berth.id)}
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                    className="group absolute z-20 flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-125"
                    title={`${berth.name} (${berth.designation})`}
                  >
                    {/* Pulsing Contact Beacon */}
                    <span
                      className={`h-3.5 w-3.5 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-emerald-400 ring-4 ring-emerald-500/40 shadow-[0_0_14px_rgba(52,211,153,1)] scale-110"
                          : "bg-teal-400/80 hover:bg-white"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-950" />
                    </span>

                    {/* Micro Identification Tag */}
                    <span className="absolute left-4 whitespace-nowrap font-mono text-[9px] font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-950/90 border border-emerald-500/30 text-emerald-300 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-30 shadow-md">
                      {berth.designation} • {berth.name}
                    </span>
                  </button>
                );
              })}

              {/* Central Harbor Station Indicator */}
              <div className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,1)]">
                <IconAnchor size={10} />
              </div>
            </div>

            <p className="mt-3 text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
              <IconCrosshair size={12} className="text-emerald-400" />
              <span>Klicka på ett kontaktblip för att inspektera båtens torrdocka</span>
            </p>
          </div>

          {/* Right Column: Selected Vessel Technical Drafting Card */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedBerth.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl p-6 bg-[#070d1a] border border-white/[0.08] shadow-xl space-y-5"
              >
                {/* Header: Hull Designation & Status */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-emerald-400 uppercase">
                      SKROVNUMMER • {selectedBerth.designation}
                    </span>
                    <h3 className="font-heading text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                      {selectedBerth.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-sans leading-relaxed">
                      {selectedBerth.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${
                      selectedBerth.status === "shipped"
                        ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                        : "bg-amber-950/60 border-amber-500/40 text-amber-300"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                    <span>{selectedBerth.status === "shipped" ? "Sjösatt (I drift)" : "I Torrdocka (Byggs)"}</span>
                  </span>
                </div>

                {/* Progress Waterline */}
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-slate-400">Byggfärdighet mot sjösättning</span>
                    <span className="text-emerald-400 font-bold">{selectedBerth.readinessPct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-white/5">
                    <motion.div
                      className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedBerth.readinessPct}%` }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>

                {/* Grid: Watchstander Lead & Open Berths */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                    <span className="font-mono text-[10px] text-slate-400 block uppercase">Skeppare / Lead</span>
                    <span className="text-sm font-semibold text-white flex items-center gap-1.5 mt-1">
                      <IconUsers size={16} className="text-emerald-400" />
                      {selectedBerth.lead}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                    <span className="font-mono text-[10px] text-slate-400 block uppercase">Söker besättning</span>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {selectedBerth.rolesNeeded.map((role) => (
                        <span
                          key={role}
                          className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 border border-amber-500/30 text-amber-200"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Technical Stack Badges */}
                <div>
                  <span className="font-mono text-[10px] text-slate-400 block uppercase mb-1.5">
                    Teknisk Rigging & Last
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBerth.stack.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-lg text-xs font-mono bg-white/[0.05] border border-white/10 text-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tactical Actions Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={handleCopyHitta}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-slate-300 hover:text-white text-xs font-mono transition-all cursor-pointer active:scale-[0.98]"
                    title="Kopiera Discord slash-kommando"
                  >
                    <IconTerminal2 size={14} className="text-emerald-400" />
                    <span>{copiedCmd ? "Kopierat!" : `/hitta ${selectedBerth.stack[0].toLowerCase()}`}</span>
                  </button>

                  <a
                    href={`/medlemmar?q=${encodeURIComponent(selectedBerth.name)}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs px-4 py-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <span>Mönstra på skeppet</span>
                    <IconArrowRight size={14} />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
