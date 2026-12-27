"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  IconAnchor,
  IconUsers,
  IconArrowRight,
  IconCrosshair,
  IconTerminal2,
  IconSailboat,
  IconShip,
} from "@tabler/icons-react";
import { DiscordIcon } from "@/components/ui/icons";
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

  const liveBerths = useMemo<VesselBerth[]>(() => {
    const list: VesselBerth[] = [];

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

  useEffect(() => {
    if (shouldReduce) return;
    let rafId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setRadarSweepDeg((prev) => (prev + dt * 42) % 360);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [shouldReduce]);

  const filteredBerths = liveBerths.filter((b) => activeFilter === "all" || b.type === activeFilter);

  const handleCopyHitta = () => {
    const cmd = `/hitta ${selectedBerth.stack[0]?.toLowerCase() || "rust"}`;
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <section className="bg-[#0f2331] text-[#f6f4ed] border-b border-[#d7d5ca]">
      <div className="px-[var(--gut,20px)] py-12 sm:py-16 space-y-10">
        {/* Top Archipelago Coastguard / Discord Radar Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <DiscordIcon className="h-9 w-9 text-[#5865F2] shrink-0" />
              <div>
                <h2 className="font-sans text-[clamp(28px,5.5vw,44px)] font-bold tracking-[-0.04em] leading-[1.02] text-white">
                  Kustradarn över{" "}
                  <em className="font-display italic font-normal text-[#f6f4ed]">
                    skärgården
                  </em>
                  .
                </h2>
                <div className="flex items-center gap-2 mt-1.5 font-mono text-[12px] text-[#8fa3b0]">
                  <span className="os-pulse" />
                  <span>
                    <b className="text-[#f6f4ed] font-medium mr-1">{liveBerths.length}</b>{" "}
                    skepp i farleden · Discord &amp; WebGPU
                  </span>
                </div>
              </div>
            </div>
            <p className="text-[16px] sm:text-[17.5px] text-[#a6b8c4] max-w-[52ch] leading-[1.5]">
              Klicka på en radarblip för att granska skrov mellan Smögen och Sandhamn, eller synka roller direkt i Discord.
            </p>
          </div>

          {/* Skärgård Crew Class Cards */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            {[
              { code: "SLUP", label: "Kustseglare", Icon: IconSailboat },
              { code: "SKONARE", label: "Skeppsbyggare", Icon: IconShip },
              { code: "GALEON", label: "Skeppare", Icon: IconAnchor },
            ].map(({ code, label, Icon }) => (
              <div
                key={code}
                className="bg-[#0b1b26] border border-[#203a4c] hover:border-[#345972] rounded-[5px] px-3.5 py-2.5 flex items-center gap-2.5 transition-colors"
              >
                <Icon size={16} className="text-[#b3381c] shrink-0" />
                <div>
                  <span className="block font-mono text-[9.5px] tracking-[0.12em] text-[#8fa3b0]">
                    {code}
                  </span>
                  <span className="block text-[13.5px] font-bold tracking-[-0.02em] text-white">
                    {label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#203a4c] pt-6">
          <p className="text-[14px] text-[#a6b8c4]">
            Plats på däck följer vad du seglar med. <b className="text-white font-semibold">Inte vem du är på land.</b>
          </p>

          <div className="flex items-center gap-1 p-1 rounded-full bg-[#0b1b26] border border-[#203a4c]">
            {(["all", "sloop", "schooner", "galleon"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`px-3 py-1 text-[11px] font-mono uppercase tracking-[0.08em] rounded-full transition-colors cursor-pointer ${
                  activeFilter === cat
                    ? "bg-[#f6f4ed] text-[#0f2331] font-medium"
                    : "text-[#8fa3b0] hover:text-white"
                }`}
              >
                {cat === "all" ? "Alla" : cat === "sloop" ? "Slup" : cat === "schooner" ? "Skonare" : "Galeon"}
              </button>
            ))}
          </div>
        </div>

        {/* Split Coastal Radar: PPI Left + Skärgård Berth Card Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Vector Coastal Radar PPI */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-5 rounded-[7px] bg-[#0b1b26] border border-[#203a4c] relative overflow-hidden">
            <div className="w-full flex items-center justify-between text-[10.5px] font-mono text-[#8fa3b0] mb-3">
              <span>59°19′N · 18°42′E</span>
              <span className="text-[#f6f4ed] font-medium tabular-nums">
                AZ: {Math.round(radarSweepDeg).toString().padStart(3, "0")}°
              </span>
              <span className="text-[#4cc78c]">FYR &amp; RADAR: AKTIV</span>
            </div>

            <div className="relative h-64 w-64 sm:h-72 sm:w-72 rounded-full border border-[#2e526b] bg-[#08151e] shadow-inner flex items-center justify-center overflow-hidden">
              <div className="absolute inset-4 rounded-full border border-white/[0.06]" />
              <div className="absolute inset-12 rounded-full border border-white/[0.08]" />
              <div className="absolute inset-20 rounded-full border border-white/[0.1]" />
              <div className="absolute inset-28 rounded-full border border-white/[0.12]" />

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-full w-px bg-white/[0.08]" />
                <div className="w-full h-px bg-white/[0.08]" />
              </div>

              <span className="absolute top-1.5 font-mono text-[8.5px] tracking-wider text-[#8fa3b0]">SANDHAMN 000°</span>
              <span className="absolute right-1.5 font-mono text-[8.5px] tracking-wider text-[#8fa3b0]">090° UTÖ</span>
              <span className="absolute bottom-1.5 font-mono text-[8.5px] tracking-wider text-[#8fa3b0]">180° LANDSORT</span>
              <span className="absolute left-1.5 font-mono text-[8.5px] tracking-wider text-[#8fa3b0]">SMÖGEN 270°</span>

              {!shouldReduce && (
                <div
                  className="absolute inset-0 pointer-events-none origin-center"
                  style={{ transform: `rotate(${radarSweepDeg}deg)` }}
                >
                  <div
                    className="h-1/2 w-1/2 origin-bottom-right"
                    style={{
                      background:
                        "conic-gradient(from 180deg at 100% 100%, rgba(179, 56, 28, 0.38) 0deg, rgba(179, 56, 28, 0) 48deg)",
                    }}
                  />
                </div>
              )}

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
                    <span
                      className={`h-3.5 w-3.5 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? "bg-[#b3381c] ring-4 ring-[#b3381c]/35 scale-110"
                          : "bg-[#f6f4ed]/85 hover:bg-white"
                      }`}
                    >
                      <span className="h-1 w-1 rounded-full bg-[#0f2331]" />
                    </span>

                    <span className="absolute left-4 whitespace-nowrap font-mono text-[9.5px] px-1.5 py-0.5 rounded-[3px] bg-[#0f2331] border border-[#2e526b] text-[#f6f4ed] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-30">
                      {berth.designation} · {berth.name}
                    </span>
                  </button>
                );
              })}

              <div className="relative z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#f6f4ed] text-[#0f2331]">
                <IconAnchor size={10} />
              </div>
            </div>

            <p className="mt-3 text-[11px] font-mono text-[#8fa3b0] flex items-center gap-1.5">
              <IconCrosshair size={12} className="text-[#b3381c]" />
              <span>Klicka på ett eko för att inspektera hamnplatsen</span>
            </p>
          </div>

          {/* Right Column: Selected Vessel Chart Card */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedBerth.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="sk-chart-panel p-6 space-y-5 border border-[#203a4c]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.14em] text-[#e07257] uppercase">
                      SKROVNUMMER · {selectedBerth.designation}
                    </span>
                    <h3 className="font-sans text-xl sm:text-2xl font-bold text-white tracking-[-0.025em] mt-0.5">
                      {selectedBerth.name}
                    </h3>
                    <p className="text-[13px] text-[#a6b8c4] mt-1 font-sans leading-relaxed">
                      {selectedBerth.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[3px] text-[10.5px] font-mono uppercase tracking-[0.08em] border ${
                      selectedBerth.status === "shipped"
                        ? "bg-[#1f6b53]/25 border-[#1f6b53]/45 text-[#7ae09b]"
                        : "bg-[#b3381c]/25 border-[#b3381c]/45 text-[#ffaa94]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    <span>{selectedBerth.status === "shipped" ? "Till havs" : "I Sjöboden"}</span>
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-[#8fa3b0]">Färdiggrad mot sjösättning</span>
                    <span className="text-white font-medium tabular-nums">{selectedBerth.readinessPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#203a4c] overflow-hidden">
                    <motion.div
                      className="h-full bg-[#b3381c] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedBerth.readinessPct}%` }}
                      transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="p-3.5 rounded-[5px] bg-[#0b1b26] border border-[#203a4c]">
                    <span className="font-mono text-[10px] text-[#8fa3b0] block uppercase tracking-[0.11em]">
                      Skeppare / Lead
                    </span>
                    <span className="text-sm font-semibold text-white flex items-center gap-1.5 mt-1">
                      <IconUsers size={15} className="text-[#b3381c]" />
                      {selectedBerth.lead}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-[5px] bg-[#0b1b26] border border-[#203a4c]">
                    <span className="font-mono text-[10px] text-[#8fa3b0] block uppercase tracking-[0.11em]">
                      Söker besättning
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {selectedBerth.rolesNeeded.map((role) => (
                        <span
                          key={role}
                          className="px-2 py-0.5 rounded-[2px] text-[11px] font-medium bg-[#183345] text-[#f6f4ed]"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] text-[#8fa3b0] block uppercase tracking-[0.11em] mb-1.5">
                    Teknisk Rigging &amp; Last
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBerth.stack.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-[3px] text-xs font-mono bg-[#0b1b26] border border-[#203a4c] text-[#f6f4ed]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#203a4c]">
                  <button
                    type="button"
                    onClick={handleCopyHitta}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0b1b26] hover:bg-[#163042] border border-[#2e526b] text-[#f6f4ed] text-xs font-mono transition-colors cursor-pointer btn-tactile"
                    title="Kopiera Discord slash-kommando"
                  >
                    <IconTerminal2 size={14} className="text-[#b3381c]" />
                    <span>{copiedCmd ? "Kopierat!" : `/hitta ${selectedBerth.stack[0]?.toLowerCase()}`}</span>
                  </button>

                  <a
                    href={`/medlemmar?q=${encodeURIComponent(selectedBerth.name)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#5865F2] hover:bg-[#4752c4] text-white font-bold text-xs px-5 py-2.5 transition-colors cursor-pointer btn-tactile"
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
    </section>
  );
}
