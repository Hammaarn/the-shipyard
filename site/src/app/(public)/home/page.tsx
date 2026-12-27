"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconAnchor,
  IconSearch,
  IconArrowRight,
  IconArrowUpRight,
  IconCompass,
  IconShip,
  IconClock,
} from "@tabler/icons-react";
import { Hammer, Paintbrush, Plus, Ship } from "lucide-react";
import { DiscordIcon } from "@/components/ui/icons";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { AMBIENT_SAILING_VESSELS } from "@/lib/data/community-data";
import {
  getPaintOption,
  getStageMeta,
  VESSEL_STAGE_ORDER,
  VESSEL_STAGES,
} from "@/lib/data/ship-stages";
import { buildMatchProfile, computeMissionMatch } from "@/lib/matching";
import type { VesselPaintId, VesselStatus, VesselType } from "@/types/member";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";
import { HarborTacticalBridge } from "@/components/vessel/harbor-tactical-bridge";
import { SailingShipsFleet } from "@/components/ocean/sailing-ships-fleet";
import { HarborFlowRibbon } from "@/components/ocean/harbor-flow-ribbon";
import { HarborStorySpine } from "@/components/ocean/harbor-story-spine";
import { KnowledgePartnerMatcher } from "@/components/matchmaking/knowledge-partner-matcher";
import { toast } from "sonner";

const FALLBACK_VHF_QUOTES = [
  {
    text: "Börja bygg i din hamn: lägg kölen vid bryggan, lägg på färg & detaljer och skippa ut på havet.",
    channel: "VHF CH 16 · SMÖGEN VARV",
  },
  {
    text: "Skärgårdens varv drivs av riktiga byggare — anslut din profil så syns du direkt på sjökortet.",
    channel: "VHF CH 72 · SANDHAMN FYR",
  },
];

function VesselThumbSvg({
  type,
  stage = "shipped",
  paintColor = "falu",
}: {
  type: VesselType;
  stage?: VesselStatus;
  paintColor?: VesselPaintId;
}) {
  const paint = getPaintOption(paintColor);
  const hullFill = stage === "building" ? "#8c6239" : paint.hex;
  const trimStroke = stage === "building" ? "#c7b299" : "#f6f4ed";

  return (
    <svg
      viewBox="0 0 240 150"
      className="h-full w-full text-[#0f2331] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
      fill="none"
    >
      <defs>
        <pattern id={`grid-${type}-${stage}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#d7d5ca" strokeWidth="0.65" />
        </pattern>
      </defs>
      <rect width="240" height="150" fill="#eeebe2" />
      <rect width="240" height="150" fill={`url(#grid-${type}-${stage})`} />

      {/* Archipelago granite skerry silhouettes + Falu red sjöbod / coastal fyr */}
      <path d="M0 112 Q24 94 54 106 Q74 114 96 112 L0 112 Z" fill="#c9c4b8" />
      <path d="M168 112 Q196 96 240 108 L240 112 Z" fill="#b8b3a6" />
      <rect x="20" y="92" width="16" height="11" fill="#b3381c" />
      <polygon points="18,92 28,85 38,92" fill="#0f2331" />
      <rect x="204" y="84" width="6" height="20" fill="#ffffff" stroke="#0f2331" strokeWidth="0.9" />
      <rect x="204" y="90" width="6" height="4" fill="#b3381c" />
      <circle cx="207" cy="82" r="2.2" fill="#b3381c" />

      {/* Waterline or Dock Cradle */}
      {stage === "shipped" ? (
        <path d="M12 112 Q66 108 120 112 T228 112" stroke="#1f6b53" strokeWidth="1.1" strokeDasharray="3 3" />
      ) : (
        <>
          <line x1="36" y1="124" x2="204" y2="124" stroke="#6c7982" strokeWidth="1.2" strokeDasharray="2 3" />
          <rect x="78" y="118" width="14" height="6" fill="#6b4a2e" />
          <rect x="148" y="118" width="14" height="6" fill="#6b4a2e" />
        </>
      )}

      {/* Stage 1: Exposed Timber Hull Ribs & Keel in Harbor (unpainted) */}
      {stage === "building" && (
        <g>
          <path
            d="M56 104 L184 104 L168 120 L70 120 Z"
            fill="rgba(140,98,57,0.18)"
            stroke="#8c6239"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
          {[80, 100, 120, 140, 160].map((rx) => (
            <line key={rx} x1={rx} y1="98" x2={rx} y2="119" stroke="#8c6239" strokeWidth="2.2" />
          ))}
        </g>
      )}

      {/* Stage 2: Painted Hull + Deck Details & Furled Masts in Harbor */}
      {stage === "setting_sail" && (
        <g>
          <path d="M56 104 L184 104 L168 122 L70 122 Z" fill={hullFill} stroke="#0f2331" strokeWidth="1.3" />
          <path d="M64 110 L176 110" stroke={trimStroke} strokeWidth="1.8" />
          <line x1="118" y1="36" x2="118" y2="104" stroke="#0f2331" strokeWidth="2.2" />
          <line x1="118" y1="92" x2="72" y2="93" stroke="#d4a259" strokeWidth="4" strokeLinecap="round" />
          {type !== "sloop" && <line x1="146" y1="44" x2="146" y2="104" stroke="#0f2331" strokeWidth="1.8" />}
        </g>
      )}

      {/* Stage 3: Skippat — Painted Hull + Full Billowing Sails Out on Ocean */}
      {stage === "shipped" && (
        <g>
          <path d="M56 104 L184 104 L168 122 L70 122 Z" fill={hullFill} stroke="#0f2331" strokeWidth="1.2" />
          <path d="M64 110 L176 110" stroke={trimStroke} strokeWidth="1.6" />

          {type === "sloop" && (
            <>
              <line x1="118" y1="24" x2="118" y2="104" stroke="#0f2331" strokeWidth="2" />
              <path d="M118 28 Q154 62 148 96 L118 98 Z" fill="#ffffff" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M118 34 L82 96 L118 96 Z" fill="#f6f4ed" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M118 24 L132 28 L118 32 Z" fill="#b3381c" />
            </>
          )}
          {type === "schooner" && (
            <>
              <line x1="94" y1="30" x2="94" y2="104" stroke="#0f2331" strokeWidth="2" />
              <line x1="142" y1="22" x2="142" y2="104" stroke="#0f2331" strokeWidth="2" />
              <path d="M94 34 L66 96 L94 96 Z" fill="#f6f4ed" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M94 38 L124 66 L120 96 L94 96 Z" fill="#ffffff" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M142 28 Q174 58 170 96 L142 98 Z" fill="#ffffff" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M142 22 L156 26 L142 30 Z" fill="#b3381c" />
            </>
          )}
          {type === "galleon" && (
            <>
              <line x1="82" y1="34" x2="82" y2="104" stroke="#0f2331" strokeWidth="2" />
              <line x1="120" y1="20" x2="120" y2="104" stroke="#0f2331" strokeWidth="2" />
              <line x1="158" y1="30" x2="158" y2="104" stroke="#0f2331" strokeWidth="2" />
              <rect x="68" y="42" width="28" height="22" rx="1" fill="#f6f4ed" stroke="#0f2331" strokeWidth="1.1" />
              <rect x="66" y="70" width="32" height="22" rx="1" fill="#ffffff" stroke="#0f2331" strokeWidth="1.1" />
              <rect x="103" y="28" width="34" height="28" rx="1" fill="#ffffff" stroke="#0f2331" strokeWidth="1.2" />
              <rect x="100" y="62" width="40" height="30" rx="1" fill="#f6f4ed" stroke="#0f2331" strokeWidth="1.2" />
              <path d="M158 36 L186 78 L158 96 Z" fill="#ffffff" stroke="#0f2331" strokeWidth="1.1" />
              <path d="M120 20 L136 24 L120 28 Z" fill="#b3381c" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeMissions = useCommunityStore((state) => state.missions);
  const storeBuilds = useCommunityStore((state) => state.shippedVessels);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());
  const advanceVesselStage = useCommunityStore((state) => state.advanceVesselStage);

  const members = useMemo(() => (hydrated ? storeMembers : []), [hydrated, storeMembers]);
  const missions = useMemo(() => (hydrated ? storeMissions : []), [hydrated, storeMissions]);
  const builds = useMemo(() => (hydrated ? storeBuilds : []), [hydrated, storeBuilds]);
  const currentMember = hydrated ? storeCurrentMember : undefined;

  const [heroSearch, setHeroSearch] = useState("");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [stageFilter, setStageFilter] = useState<"all" | VesselStatus>("all");

  const liveVhfQuotes = useMemo(() => {
    const derived = members
      .filter((m) => m.visibility !== "hidden" && m.exchangeTopics && m.exchangeTopics.length > 0)
      .slice(0, 4)
      .map((m) => ({
        text: `${m.displayName}: "${m.exchangeTopics![0]}" (${m.skills.slice(0, 2).join(" / ")})`,
        channel: `VHF · ${(m.location || "SKÄRGÅRDEN").toUpperCase()}`,
      }));
    return derived.length >= 2 ? derived : FALLBACK_VHF_QUOTES;
  }, [members]);

  const activeRigSummary = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) {
      for (const llm of m.llms ?? []) {
        counts.set(llm, (counts.get(llm) ?? 0) + 1);
      }
    }
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([name]) => name.toUpperCase());
    return top.length > 0 ? top.join(" + ") : "VARVET ÖPPET · VÄNTAR PÅ BESÄTTNING";
  }, [members]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % liveVhfQuotes.length);
    }, 4800);
    return () => window.clearInterval(id);
  }, [liveVhfQuotes.length]);

  const jumpToHarbor = (harborId: "smogen" | "sandhamn" | "marstrand" | "vaxholm") => {
    document.getElementById("flotta")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent("skeppsvarvet:open-harbor", { detail: harborId }));
    }, 320);
  };

  const openStartBuildModal = (harbor = "Smögen", stage: VesselStatus = "building") => {
    document.getElementById("flotta")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("skeppsvarvet:open-build-modal", { detail: { harbor, stage } })
      );
    }, 220);
  };

  const metrics = useMemo(() => {
    const builders = members.filter((m) => m.visibility !== "hidden").length;
    const inHarbor = builds.filter((b) => b.stage === "building" || b.stage === "setting_sail").length;
    const seeking = missions.length;
    const shipped = builds.filter((b) => (b.stage ?? "shipped") === "shipped").length;
    return { builders, inHarbor, seeking, shipped };
  }, [members, missions, builds]);

  const galleryBuilds = useMemo(() => {
    const combined = builds.length > 0 ? builds : AMBIENT_SAILING_VESSELS;
    if (stageFilter === "all") return combined.slice(0, 8);
    return combined.filter((b) => (b.stage ?? "shipped") === stageFilter).slice(0, 8);
  }, [builds, stageFilter]);

  const featuredMissions = useMemo(() => {
    const matchProfile = buildMatchProfile(currentMember);
    return missions.slice(0, 4).map((mission) => computeMissionMatch(matchProfile, mission));
  }, [missions, currentMember]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      router.push(`/medlemmar?q=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      router.push("/medlemmar");
    }
  };

  const activeQuote1 = liveVhfQuotes[quoteIdx % liveVhfQuotes.length];
  const activeQuote2 = liveVhfQuotes[(quoteIdx + 1) % liveVhfQuotes.length];

  return (
    <div className="bg-[#f6f4ed] text-[#0f2331]">
      {/* 1. HERO — Svenska Skärgården Naval Chart & Crew Hero */}
      <section id="hero" className="border-b border-[#d7d5ca]">
        <div className="px-[var(--gut,20px)] py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_510px] gap-8 lg:gap-10 items-center">
          <div>
            <a
              href="#sjosaatta"
              className="group inline-flex items-center gap-2.5 mb-5 p-1 pr-3 rounded-full border border-[#d7d5ca] bg-[#ffffff] hover:border-[#0f2331] text-[13.5px] font-medium text-[#0f2331] transition-colors"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] bg-[#b3381c] text-white rounded-full px-2.5 py-1">
                Farled 59°19′N
              </span>
              <span>I hamn → Målning → Skippat ut på havet</span>
              <i aria-hidden="true" className="not-italic font-mono text-[#6c7982] group-hover:translate-x-0.5 transition-transform">
                →
              </i>
            </a>

            <h1 className="font-sans text-[clamp(38px,7vw,78px)] font-bold tracking-[-0.048em] leading-[0.94] text-[#0f2331] max-w-[13ch]">
              Skärgårdens varv
              <br />
              där byggare{" "}
              <em className="font-display italic font-normal text-[#b3381c] tracking-[-0.01em]">
                mönstrar på.
              </em>
            </h1>

            <p className="mt-5 text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#4d5c66] max-w-[46ch]">
              <span className="font-mono text-[#0f2331]">{metrics.builders}</span> registrerade byggare,{" "}
              <span className="font-mono text-[#0f2331]">{metrics.inHarbor}</span> byggen i hamnarna och{" "}
              <span className="font-mono text-[#0f2331]">{metrics.shipped}</span> skippade skepp ute till havs.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => openStartBuildModal("Smögen", "building")}
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-[#0f2331] hover:bg-[#b3381c] text-white text-[16px] font-bold tracking-[-0.01em] transition-colors cursor-pointer btn-tactile"
              >
                <Hammer size={18} />
                <span>Påbörja båt i din hamn</span>
              </button>

              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-transparent border border-[#d7d5ca] hover:border-[#0f2331] text-[#0f2331] text-[16px] font-bold tracking-[-0.01em] transition-colors"
              >
                <span>Skapa byggprofil →</span>
              </Link>
            </div>

            <form onSubmit={handleHeroSearch} className="mt-6 max-w-xl">
              <div className="flex items-center gap-2 rounded-[4px] border border-[#d7d5ca] focus-within:border-[#0f2331] bg-[#ffffff] px-3 py-1.5 shadow-[0_1px_2px_rgba(15,35,49,0.04)] transition-colors">
                <IconSearch size={17} className="text-[#6c7982] shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Sök skärgårdshamn, kompetens eller LLM (t.ex. Rust, Smögen)..."
                  className="w-full min-w-0 bg-transparent text-[14px] text-[#0f2331] placeholder-[#6c7982] focus:outline-none py-1.5 font-sans"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer shrink-0 btn-tactile"
                >
                  <span>Sök</span>
                  <IconArrowRight size={13} />
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Svenska Skärgården Admiralty Chart Folio + Live VHF */}
          <div className="relative flex flex-col items-center justify-center py-2 space-y-3">
            <div className="w-full sk-chart-panel border border-[#203a4c]">
              <div className="sk-chart-bar">
                <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-[0.09em] text-[#f6f4ed] uppercase">
                  <span className="h-2 w-2 rounded-full bg-[#b3381c]" />
                  <span>SJÖKORT NR 61 · SVENSKA SKÄRGÅRDEN</span>
                </div>
                <span className="font-mono text-[10px] tracking-[0.05em] text-[#8fa3b0]">
                  VIND SV 7 M/S
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#203a4c] pb-3.5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#e07257] block">
                      Fiskelägen &amp; Farleder
                    </span>
                    <p className="font-display text-[26px] leading-tight text-white mt-0.5">
                      Kobbar, fyrar &amp; gemensam kurs
                    </p>
                  </div>
                  <IconAnchor size={24} className="text-[#d4a259]" />
                </div>

                <div className="rounded-[5px] bg-[#0b1b26] border border-[#203a4c] p-3.5">
                  <svg viewBox="0 0 380 132" className="w-full h-28" fill="none">
                    <path d="M0 32 H380 M0 66 H380 M0 100 H380" stroke="#183345" strokeWidth="0.6" />
                    <path d="M76 0 V132 M190 0 V132 M304 0 V132" stroke="#183345" strokeWidth="0.6" />
                    <path d="M12 108 Q85 96 155 110 T320 98" stroke="#244961" strokeWidth="0.9" strokeDasharray="3 4" />
                    <path
                      d="M44 92 C98 76, 152 44, 212 66 S302 82, 342 46"
                      stroke="#d4a259"
                      strokeOpacity="0.6"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />

                    <g
                      role="button"
                      tabIndex={0}
                      onClick={() => jumpToHarbor("smogen")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") jumpToHarbor("smogen");
                      }}
                      className="cursor-pointer group/isl"
                      aria-label="Utforska Smögen i 3D-skärgården"
                    >
                      <path
                        d="M18 96 Q32 76 58 82 Q72 90 66 106 Q36 112 18 96 Z"
                        className="fill-[#1e3d52] group-hover/isl:fill-[#2b5470] transition-colors"
                        stroke="#53768d"
                        strokeWidth="1"
                      />
                      <rect x="38" y="80" width="9" height="6" fill="#b3381c" />
                      <rect x="49" y="82" width="7" height="5" fill="#b3381c" />
                      <text x="18" y="121" fill="#c5d4dd" fontFamily="monospace" fontSize="8">
                        SMÖGEN ↗
                      </text>
                    </g>

                    <g
                      role="button"
                      tabIndex={0}
                      onClick={() => jumpToHarbor("marstrand")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") jumpToHarbor("marstrand");
                      }}
                      className="cursor-pointer group/isl"
                      aria-label="Utforska Marstrand i 3D-skärgården"
                    >
                      <path
                        d="M148 38 Q168 24 188 38 Q178 52 152 48 Z"
                        className="fill-[#1e3d52] group-hover/isl:fill-[#2b5470] transition-colors"
                        stroke="#53768d"
                        strokeWidth="1"
                      />
                      <circle cx="166" cy="39" r="2.2" fill="#f6f4ed" />
                      <text x="140" y="21" fill="#c5d4dd" fontFamily="monospace" fontSize="8">
                        MARSTRAND ↗
                      </text>
                    </g>

                    <g transform="translate(208, 60)">
                      <path d="M-12 6 L12 6 L8 11 L-9 11 Z" fill="#f6f4ed" />
                      <line x1="-1" y1="-8" x2="-1" y2="6" stroke="#f6f4ed" strokeWidth="1.3" />
                      <path d="M-1 -7 L8 4 L-1 4 Z" fill="#e07257" />
                      <path d="M-1 -5 L-8 4 L-1 4 Z" fill="#f6f4ed" fillOpacity="0.55" />
                    </g>

                    <g
                      role="button"
                      tabIndex={0}
                      onClick={() => jumpToHarbor("sandhamn")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") jumpToHarbor("sandhamn");
                      }}
                      className="cursor-pointer group/isl"
                      aria-label="Utforska Sandhamn Fyr i 3D-skärgården"
                    >
                      <path
                        d="M312 44 Q334 26 356 42 Q364 56 342 62 Q318 60 312 44 Z"
                        className="fill-[#1e3d52] group-hover/isl:fill-[#2b5470] transition-colors"
                        stroke="#53768d"
                        strokeWidth="1"
                      />
                      <rect x="336" y="26" width="5" height="14" fill="#f6f4ed" />
                      <rect x="336" y="30" width="5" height="4" fill="#b3381c" />
                      <circle cx="338.5" cy="24" r="3" fill="#d4a259" />
                      <path d="M338 24 L310 12 L310 36 Z" fill="#d4a259" fillOpacity="0.16" />
                      <text x="298" y="76" fill="#c5d4dd" fontFamily="monospace" fontSize="8">
                        SANDHAMN FYR ↗
                      </text>
                    </g>
                  </svg>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-[#8fa3b0] gap-2">
                    <span className="truncate">{activeRigSummary}</span>
                    <span className="text-[#f6f4ed] shrink-0">{metrics.inHarbor} PÅ VARVSBÄDD</span>
                  </div>
                </div>

                <div className="rounded-[5px] bg-[#0b1b26] border border-[#203a4c] px-4 py-3 flex items-center justify-between text-xs font-mono text-[#a6b8c4]">
                  <span>FYR STATUS: KLAR SIKT I SUNDET</span>
                  <span className="text-[#4cc78c]">● {metrics.builders} BYGGARE</span>
                </div>
              </div>
            </div>

            <div className="w-full flex flex-col sm:flex-row items-stretch justify-between gap-3">
              <figure className="flex-1 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-3.5 shadow-[0_12px_28px_-16px_rgba(15,35,49,0.2)]">
                <blockquote className="text-[13.5px] leading-[1.4] text-[#0f2331]">
                  &ldquo;{activeQuote1.text}&rdquo;
                </blockquote>
                <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#b3381c]">
                  {activeQuote1.channel}
                </figcaption>
              </figure>
              <figure className="hidden xl:block os-drift flex-1 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-3.5 shadow-[0_12px_28px_-16px_rgba(15,35,49,0.2)]">
                <blockquote className="text-[13.5px] leading-[1.4] text-[#0f2331]">
                  &ldquo;{activeQuote2.text}&rdquo;
                </blockquote>
                <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#b3381c]">
                  {activeQuote2.channel}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BALTIC NAVY 3D ARCHIPELAGO FLEET & FLOW RIBBON */}
      <section id="flotta" className="border-b border-[#d7d5ca] bg-[#0f2331] text-[#f6f4ed]">
        <SailingShipsFleet />
        <div className="border-t border-[#203a4c] py-5">
          <HarborFlowRibbon />
        </div>
      </section>

      {/* 3. ARCHIPELAGO TWO-PILLAR FOUNDATION */}
      <section id="hamnar" className="border-b border-[#d7d5ca] bg-[#f6f4ed]">
        <div className="px-[var(--gut,20px)] py-12 sm:py-16">
          <h2 className="font-sans text-[clamp(30px,6vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#0f2331]">
            Från enslig brygga till full besättning.
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="#matchning"
              className="group flex items-start gap-4 rounded-[4px] border border-[#d7d5ca] hover:border-[#0f2331] bg-[#ffffff] p-5 sm:p-6 transition-colors"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] bg-[#f7e5df] text-[#b3381c] transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] group-hover:-rotate-9 origin-[20%_90%]">
                <IconCompass size={32} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-[20px] font-bold tracking-[-0.025em] text-[#0f2331]">
                  Kunskapsutbyte i sjöboden
                </h3>
                <p className="mt-1.5 text-[16px] leading-[1.5] text-[#4d5c66]">
                  Para ihop din tekniska rigg och dina AI-modeller med byggare som kan grynnorna just du står inför.
                </p>
                <span className="inline-block mt-3.5 text-[15px] font-bold text-[#b3381c]">
                  Matcha lots →
                </span>
              </div>
            </a>

            <Link
              href="/uppdrag"
              className="group flex items-start gap-4 rounded-[4px] border border-[#d7d5ca] hover:border-[#0f2331] bg-[#ffffff] p-5 sm:p-6 transition-colors"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] bg-[#eeebe2] border border-[#d7d5ca] text-[#0f2331] transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] group-hover:-rotate-9 origin-[20%_90%]">
                <IconShip size={32} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-[20px] font-bold tracking-[-0.025em] text-[#0f2331]">
                  Fiskelägen &amp; Varvsbädd
                </h3>
                <p className="mt-1.5 text-[16px] leading-[1.5] text-[#4d5c66]">
                  Lägg ut projekt i vår farled, mönstra medgrundare, byt parprogrammering och skippa skeppet på öppet hav.
                </p>
                <span className="inline-block mt-3.5 text-[15px] font-bold text-[#b3381c]">
                  Utforska hamnuppdrag →
                </span>
              </div>
            </Link>
          </div>

          <Link
            href="/medlemmar"
            className="inline-block mt-5 text-[15px] font-bold text-[#0f2331] hover:text-[#b3381c] transition-colors"
          >
            Se hela besättningen ({metrics.builders}) →
          </Link>
        </div>
      </section>

      {/* 4. FLAGSHIP CENTERPIECE: KNOWLEDGE & PARTNER MATCHMAKER */}
      <KnowledgePartnerMatcher />

      {/* 5. ARCHIPELAGO LOGBOOK & DEPTH SPINE */}
      <HarborStorySpine />

      {/* 6. BUILD EVOLUTION PIPELINE & FLEET GALLERY */}
      <section id="sjosaatta" className="border-b border-[#d7d5ca] bg-[#f6f4ed]">
        <div className="px-[var(--gut,20px)] pt-12 sm:pt-16 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#b3381c]">
              Evolutionsstadier · Från Köl till Skippat
            </span>
            <h2 className="font-sans text-[clamp(30px,6vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#0f2331] mt-1">
              Båtar i hamn &amp; skepp{" "}
              <em className="font-display italic font-normal text-[#b3381c]">
                skippat till havs
              </em>
              .
            </h2>
            <p className="mt-2.5 max-w-[54ch] text-[17px] font-medium leading-[1.5] text-[#4d5c66]">
              Följ varje projekts resa: börja bygga i hemmahamn, måla skrovet och lägg till detaljer, och skippa ut på öppet 3D-hav när projektet är färdigt.
            </p>
          </div>

          {/* 3-Stage Evolution Filter Pills + New Build CTA */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#eeebe2] border border-[#d7d5ca]">
              <button
                type="button"
                onClick={() => setStageFilter("all")}
                className={`px-3 py-1 rounded-full font-mono text-[11px] transition-colors cursor-pointer ${
                  stageFilter === "all"
                    ? "bg-[#0f2331] text-white font-semibold"
                    : "text-[#4d5c66] hover:text-[#0f2331]"
                }`}
              >
                Alla ({builds.length || AMBIENT_SAILING_VESSELS.length})
              </button>
              {VESSEL_STAGE_ORDER.map((st) => {
                const meta = VESSEL_STAGES[st];
                const cnt = (builds.length > 0 ? builds : AMBIENT_SAILING_VESSELS).filter(
                  (b) => (b.stage ?? "shipped") === st
                ).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStageFilter(st)}
                    className={`px-3 py-1 rounded-full font-mono text-[11px] transition-colors cursor-pointer ${
                      stageFilter === st
                        ? "bg-[#0f2331] text-white font-semibold"
                        : "text-[#4d5c66] hover:text-[#0f2331]"
                    }`}
                  >
                    {meta.step}. {meta.shortLabel} ({cnt})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => openStartBuildModal("Smögen", "building")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#b3381c] hover:bg-[#992d14] text-white px-4 py-2 font-mono text-[11px] uppercase tracking-[0.06em] font-bold transition-colors cursor-pointer btn-tactile"
            >
              <Plus size={14} />
              <span>Påbörja båt i hamn</span>
            </button>
          </div>
        </div>

        {/* 3 Evolution Stage Explainer Banner */}
        <div className="px-[var(--gut,20px)] pb-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          {VESSEL_STAGE_ORDER.map((st) => {
            const meta = VESSEL_STAGES[st];
            return (
              <div
                key={st}
                className="rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-3.5 flex items-start gap-3"
              >
                <div
                  className="h-8 w-8 rounded-[4px] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
                >
                  {st === "building" ? (
                    <Hammer size={16} />
                  ) : st === "setting_sail" ? (
                    <Paintbrush size={16} />
                  ) : (
                    <Ship size={16} />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.1em]" style={{ color: meta.badgeText }}>
                    <span>STADIUM {meta.step} · {meta.shortLabel}</span>
                  </div>
                  <p className="text-[12.5px] text-[#4d5c66] mt-0.5 leading-[1.4]">
                    {meta.summary}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vessels Grid Reflecting Stage & Hull Paint */}
        <div className="px-[var(--gut,20px)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {galleryBuilds.length === 0 ? (
            <div className="col-span-full rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-10 text-center space-y-3">
              <IconAnchor size={32} className="mx-auto text-[#b3381c]" />
              <h3 className="text-base font-bold text-[#0f2331]">
                Inga båtar just nu i stadiet &quot;{getStageMeta(stageFilter as VesselStatus).shortLabel}&quot;
              </h3>
              <p className="text-xs text-[#4d5c66] max-w-md mx-auto">
                Varvet är redo — lägg kölen för din egen båt vid bryggan i Smögen, Sandhamn, Marstrand eller Vaxholm.
              </p>
              <button
                type="button"
                onClick={() =>
                  openStartBuildModal(
                    "Smögen",
                    stageFilter === "all" ? "building" : stageFilter
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white px-5 py-2 text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus size={14} />
                <span>Starta ett bygge i detta stadium →</span>
              </button>
            </div>
          ) : (
            galleryBuilds.map((vessel) => {
              const st: VesselStatus = vessel.stage || "shipped";
              const meta = getStageMeta(st);
              return (
                <div
                  key={vessel.id}
                  className="group flex flex-col bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] rounded-[7px] overflow-hidden shadow-[0_1px_2px_rgba(15,35,49,0.04)] hover:shadow-[0_18px_40px_-18px_rgba(15,35,49,0.34)] transition-all duration-150"
                >
                  <button
                    type="button"
                    onClick={() => {
                      document.getElementById("flotta")?.scrollIntoView({ behavior: "smooth", block: "center" });
                      window.setTimeout(() => {
                        window.dispatchEvent(
                          new CustomEvent("skeppsvarvet:inspect-vessel", { detail: vessel.id })
                        );
                      }, 220);
                    }}
                    className="aspect-[16/10] overflow-hidden bg-[#eeebe2] border-b border-[#d7d5ca] relative cursor-pointer text-left"
                  >
                    <VesselThumbSvg
                      type={vessel.type}
                      stage={st}
                      paintColor={vessel.paintColor}
                    />
                    <span
                      className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[3px] font-mono text-[9.5px] uppercase tracking-[0.08em] font-semibold border border-black/10"
                      style={{ backgroundColor: meta.badgeBg, color: meta.badgeText }}
                    >
                      {vessel.isAmbient ? "Skärgårdsflottan" : `${meta.step}/3 · ${meta.shortLabel}`}
                    </span>
                  </button>

                  <div className="flex flex-col flex-1 p-3.5 sm:p-4">
                    <h3 className="flex items-baseline gap-2 text-[15.5px] sm:text-[17px] font-bold tracking-[-0.02em] leading-[1.2] text-[#0f2331]">
                      <span className="truncate">{vessel.name}</span>
                      {vessel.harbor && (
                        <span className="ml-auto font-mono text-[10px] font-normal text-[#6c7982] shrink-0">
                          {vessel.harbor}
                        </span>
                      )}
                    </h3>
                    <p className="mt-1.5 text-[13px] sm:text-[14px] leading-[1.4] text-[#4d5c66] line-clamp-2">
                      {vessel.description}
                    </p>

                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-[#6c7982] truncate">
                        {vessel.authorName}
                      </span>

                      {!vessel.isAmbient && meta.nextStage && meta.nextActionLabel ? (
                        <button
                          type="button"
                          onClick={() => {
                            advanceVesselStage(vessel.id, meta.nextStage!);
                            toast.success(`${vessel.name} → ${getStageMeta(meta.nextStage).shortLabel}!`);
                          }}
                          className="font-mono text-[10.5px] font-bold text-[#b3381c] hover:underline cursor-pointer shrink-0"
                        >
                          {meta.nextActionLabel}
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-[#1f6b53] uppercase">
                          {vessel.isAmbient ? "Till havs" : "Skippat"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Compact Seaworthiness Backlink Bar */}
        <div className="px-[var(--gut,20px)] pt-6 pb-12 sm:pb-14">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca]">
            <div className="flex items-center gap-3">
              <IconCompass className="text-[#b3381c] shrink-0" size={20} />
              <span className="text-[14px] text-[#23333f]">
                Skärgårdsvarvets <b className="font-semibold text-[#0f2331]">Sjöduglig</b>-märke ges till skepp med verifierad länk hem till varvet:
              </span>
            </div>
            <SeaworthySeal memberDisplayName="Skeppsvarvets Flotta" size="sm" />
          </div>
        </div>
      </section>

      {/* 7. FEATURED MISSIONS */}
      <section className="border-b border-[#d7d5ca] bg-[#f6f4ed]">
        <div className="px-[var(--gut,20px)] py-12 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#b3381c]">
              Bryggan · Senaste Efterlysningarna
            </span>
            <h2 className="font-sans text-[clamp(28px,5vw,42px)] font-bold tracking-[-0.04em] leading-[1.04] text-[#0f2331] mt-1">
              Uppdrag som söker besättning
            </h2>
          </div>
          <Link
            href="/uppdrag"
            className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#0f2331] hover:text-[#b3381c] transition-colors"
          >
            <span>Öppna hela marknaden ({missions.length})</span>
            <IconArrowRight size={15} />
          </Link>
        </div>

        {featuredMissions.length === 0 ? (
          <div className="mx-[var(--gut,20px)] mb-10 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold text-[#0f2331]">
                Anslagstavlan vid bryggan väntar på sitt första uppdrag
              </h3>
              <p className="text-[14px] text-[#4d5c66]">
                Ingen fejkad eller förifylld data — publicera en riktig efterlysning, medgrundarsök eller kunskapsutbyte när du är redo.
              </p>
            </div>
            <Link
              href="/uppdrag"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white px-5 py-2.5 text-xs font-bold transition-colors shrink-0 btn-tactile"
            >
              <span>Lägg in första uppdraget</span>
              <IconArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#d7d5ca]">
            {featuredMissions.map(({ mission, score }, idx) => (
              <div
                key={mission.id}
                className={`px-[var(--gut,20px)] py-7 border-b border-[#d7d5ca] hover:bg-[#eeebe2] transition-colors flex flex-col justify-between ${
                  idx % 2 === 0 ? "md:border-r md:border-[#d7d5ca]" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[#6c7982]">
                    <span className="inline-flex items-center gap-1.5">
                      <IconClock size={12} />
                      {mission.createdAt}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-[2px] bg-[#0f2331] text-white">
                        {score}% MATCH
                      </span>
                      <span className="px-2 py-0.5 rounded-[2px] bg-[#f7e5df] text-[#b3381c]">
                        {mission.type === "team_search"
                          ? "Medgrundare"
                          : mission.type === "offer"
                          ? "Kunskapsutbyte"
                          : "Efterlysning"}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 text-[20px] font-bold tracking-[-0.025em] leading-[1.2] text-[#0f2331]">
                    {mission.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.55] text-[#4d5c66] max-w-[48ch] line-clamp-2">
                    {mission.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {mission.targetLlms.map((llm) => (
                      <span key={llm} className="px-2 py-0.5 rounded-[2px] bg-[#ffffff] border border-[#d7d5ca] text-[#0f2331]">
                        {llm}
                      </span>
                    ))}
                    {mission.requiredSkills.slice(0, 2).map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-[2px] bg-[#eeebe2] text-[#4d5c66]">
                        {s}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/uppdrag?q=${encodeURIComponent(mission.requiredSkills[0] || "")}`}
                    className="inline-flex items-center gap-1 text-[14px] font-bold text-[#b3381c] hover:underline"
                  >
                    <span>Mönstra på</span>
                    <IconArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="px-[var(--gut,20px)] py-3.5 bg-[#eeebe2] font-mono text-[11px] uppercase tracking-[0.13em] text-[#6c7982]">
          Ingen pitchdeck krävs · Direkt anrop på Discord · Öppen källkod &amp; kommersiella byggen
        </div>
      </section>

      {/* 8. BALTIC COASTGUARD RADAR BRIDGE */}
      <HarborTacticalBridge />

      {/* 9. CLOSING SECTION ("Lämna bryggan. Sätt segel.") */}
      <section id="slut" className="px-[var(--gut,20px)] py-14 sm:py-16 bg-[#f6f4ed]">
        <h2 className="font-sans text-[clamp(32px,7vw,50px)] font-bold tracking-[-0.04em] leading-[1.02] text-[#0f2331]">
          Lämna bryggan.
          <br />
          Sätt{" "}
          <em className="font-display italic font-normal text-[#b3381c]">
            segel
          </em>{" "}
          i dag.
        </h2>
        <p className="mt-3.5 max-w-[44ch] text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#4d5c66]">
          Hitta en navigatör från din skärgårdshamn i kväll — eller börja bygga ditt nästa projekt vid bryggan.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {["Smögen", "Sandhamn", "Marstrand", "Vaxholm", "Stockholm", "Göteborg", "Malmö"].map((city) => (
            <Link
              key={city}
              href={`/medlemmar?q=${encodeURIComponent(city)}`}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#0f2331] bg-[#ffffff] hover:bg-[#0f2331] hover:text-white border border-[#0f2331] rounded-full px-3.5 py-1.5 transition-colors"
            >
              <span>{city}</span>
              <i aria-hidden="true" className="not-italic opacity-60">→</i>
            </Link>
          ))}
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#6c7982] hover:text-[#0f2331] border border-dashed border-[#d7d5ca] hover:border-[#0f2331] rounded-full px-3.5 py-1.5 bg-[#ffffff] transition-colors"
          >
            Din ö +
          </Link>
          <span className="text-[15px] text-[#4d5c66] pl-1">
            Två par händer vid årorna. Det räcker.
          </span>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-2.5">
          <a
            href="https://discord.gg/ZbV4qB34um"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 h-[54px] px-6 rounded-[4px] bg-[#5865F2] hover:bg-[#4752c4] text-white text-[17px] font-bold tracking-[-0.01em] transition-colors btn-tactile"
          >
            <DiscordIcon className="h-[22px] w-[22px] text-white" />
            <span>Gå med i Discord</span>
          </a>
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1.5 h-[54px] px-6 rounded-[4px] bg-transparent border border-[#d7d5ca] hover:border-[#0f2331] text-[#0f2331] text-[17px] font-bold tracking-[-0.01em] transition-colors"
          >
            <span>Skapa byggprofil →</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
