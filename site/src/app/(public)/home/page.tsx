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
  IconSailboat,
  IconClock,
} from "@tabler/icons-react";
import { DiscordIcon } from "@/components/ui/icons";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import {
  INITIAL_MEMBERS,
  INITIAL_MISSIONS,
  INITIAL_SHIPPED_VESSELS,
} from "@/lib/data/community-data";
import { buildMatchProfile, computeMissionMatch } from "@/lib/matching";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";
import { HarborTacticalBridge } from "@/components/vessel/harbor-tactical-bridge";
import { SailingShipsFleet } from "@/components/ocean/sailing-ships-fleet";
import { HarborFlowRibbon } from "@/components/ocean/harbor-flow-ribbon";
import { HarborStorySpine } from "@/components/ocean/harbor-story-spine";
import { KnowledgePartnerMatcher } from "@/components/matchmaking/knowledge-partner-matcher";

const QUOTE_POOL = [
  {
    text: "Byter gärna Rust-inferens och WebGPU-shadrar mot Next.js 16 & skarpt designsystem vid bryggan.",
    channel: "VHF CH 16 · SMÖGEN",
  },
  {
    text: "Ensam i sjöboden snurrar man bara runt samma ritning. En lots ser grynnorna direkt.",
    channel: "VHF CH 72 · SANDHAMN",
  },
  {
    text: "Sjösatt S/Y AgentForge på en helg efter att ha mönstrat på en frontend-navigatör i farleden.",
    channel: "VHF CH 09 · MARSTRAND",
  },
  {
    text: "Någon i Göteborg eller Vaxholm som vill bygga lokal röstagent i helgen? Har riggen redo.",
    channel: "VHF CH 16 · VAXHOLM",
  },
];

function VesselThumbSvg({ type }: { type: "sloop" | "schooner" | "galleon" }) {
  return (
    <svg
      viewBox="0 0 240 150"
      className="h-full w-full text-[#0f2331] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
      fill="none"
    >
      <defs>
        <pattern id={`grid-${type}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#d7d5ca" strokeWidth="0.65" />
        </pattern>
      </defs>
      <rect width="240" height="150" fill="#eeebe2" />
      <rect width="240" height="150" fill={`url(#grid-${type})`} />

      {/* Archipelago granite skerry silhouettes + Falu red sjöbod / coastal fyr */}
      <path d="M0 112 Q24 94 54 106 Q74 114 96 112 L0 112 Z" fill="#c9c4b8" />
      <path d="M168 112 Q196 96 240 108 L240 112 Z" fill="#b8b3a6" />
      {/* Tiny Swedish Falu sjöbod on left skerry */}
      <rect x="20" y="92" width="16" height="11" fill="#b3381c" />
      <polygon points="18,92 28,85 38,92" fill="#0f2331" />
      {/* Tiny lighthouse tower on right island */}
      <rect x="204" y="84" width="6" height="20" fill="#ffffff" stroke="#0f2331" strokeWidth="0.9" />
      <rect x="204" y="90" width="6" height="4" fill="#b3381c" />
      <circle cx="207" cy="82" r="2.2" fill="#b3381c" />

      {/* Sound Waterline */}
      <path d="M12 112 Q66 108 120 112 T228 112" stroke="#4d5c66" strokeWidth="1" strokeDasharray="3 3" />

      {/* Baltic Navy Hull */}
      <path d="M56 104 L184 104 L168 122 L70 122 Z" fill="#0f2331" />
      <path d="M64 110 L176 110" stroke="#b3381c" strokeWidth="1.6" />

      {/* Masts & Sails */}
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
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeMissions = useCommunityStore((state) => state.missions);
  const storeShippedVessels = useCommunityStore((state) => state.shippedVessels);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());

  const members = hydrated ? storeMembers : INITIAL_MEMBERS;
  const missions = hydrated ? storeMissions : INITIAL_MISSIONS;
  const shippedVessels = hydrated ? storeShippedVessels : INITIAL_SHIPPED_VESSELS;
  const currentMember = hydrated ? storeCurrentMember : INITIAL_MEMBERS[0];

  const [heroSearch, setHeroSearch] = useState("");
  const [blueprintClass, setBlueprintClass] = useState<"sloop" | "schooner" | "galleon">("schooner");
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % QUOTE_POOL.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const metrics = useMemo(() => {
    const builders = members.filter((m) => m.visibility !== "hidden" && m.id !== currentMember?.id).length;
    const docked = members.filter((m) => m.activeVessel).length;
    const seeking = missions.length;
    const shipped = shippedVessels.length;
    return { builders, docked, seeking, shipped };
  }, [members, missions, shippedVessels, currentMember?.id]);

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

  const blueprintPresets = {
    sloop: {
      id: "showcase-sloop",
      type: "sloop" as const,
      name: "S/Y Snabbbris (Solo AI-Agent)",
      description: "Lättgående slup för snabb prototyping av lokala LLM-verktyg och skript.",
      hullDesignation: "SLUP-01",
      status: "building" as const,
      cargo: ["FastAPI", "React", "Ollama / Lokalt", "Tailwind CSS"],
      crewStationLead: "Skeppare (Solo)",
      crewRolesNeeded: ["Skotgast (Fullstack)"],
      crewCount: 1,
    },
    schooner: {
      id: "showcase-schooner",
      type: "schooner" as const,
      name: "Kustbåten Borealis (Teamprojekt)",
      description: "Öppen AI-agent för svensk lagtolkning och myndighetsdata. Byggs i gemensamt team.",
      hullDesignation: "SKONARE-02",
      status: "building" as const,
      cargo: ["Next.js 16", "PyTorch", "Tailwind CSS", "FastAPI", "VectorDB"],
      crewStationLead: "Teamlead (Arkitekt)",
      crewRolesNeeded: ["Rorsman (Frontend UI)", "Maskinist (LLM Pipeline)"],
      crewCount: 3,
    },
    galleon: {
      id: "showcase-galleon",
      type: "galleon" as const,
      name: "S/Y Kronan (Community Flaggskepp)",
      description: "Storskalig svensk öppen AI-infrastruktur och distribuerad klusterkoordinering.",
      hullDesignation: "GALEON-01",
      status: "shipped" as const,
      cargo: ["Rust", "Kubernetes", "PyTorch", "Wasm", "gRPC", "Next.js 16"],
      crewStationLead: "Flaggkapten (Infrastruktur)",
      crewRolesNeeded: ["Navigatör (Distributed Systems)", "Kvartersman (DevOps)", "Segelmakare (UI/UX)"],
      crewCount: 6,
    },
  };

  const activeQuote1 = QUOTE_POOL[quoteIdx % QUOTE_POOL.length];
  const activeQuote2 = QUOTE_POOL[(quoteIdx + 1) % QUOTE_POOL.length];

  return (
    <div className="bg-[#f6f4ed] text-[#0f2331]">
      {/* 1. HERO — Svenska Skärgården Naval Chart & Crew Hero */}
      <section id="hero" className="border-b border-[#d7d5ca]">
        <div className="px-[var(--gut,20px)] py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_510px] gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy & Search */}
          <div>
            <a
              href="#matchning"
              className="group inline-flex items-center gap-2.5 mb-5 p-1 pr-3 rounded-full border border-[#d7d5ca] bg-[#ffffff] hover:border-[#0f2331] text-[13.5px] font-medium text-[#0f2331] transition-colors"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] bg-[#b3381c] text-white rounded-full px-2.5 py-1">
                Farled 59°19′N
              </span>
              <span>Matcha besättning &amp; kunskap på 30 sek</span>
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

            <p className="mt-5 text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#4d5c66] max-w-[44ch]">
              <span className="font-mono text-[#0f2331]">{metrics.builders}</span> anslutna byggare,{" "}
              <span className="font-mono text-[#0f2331]">{metrics.seeking}</span> uppdrag i sjöbodarna och{" "}
              <span className="font-mono text-[#0f2331]">{metrics.shipped}</span> sjösatta skepp mellan Smögen och Sandhamn.
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <a
                href="#matchning"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-[#0f2331] hover:bg-[#173549] text-white text-[16px] font-bold tracking-[-0.01em] transition-colors btn-tactile"
              >
                <IconCompass size={19} />
                <span>Öppna partnermatcharen</span>
              </a>

              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-transparent border border-[#d7d5ca] hover:border-[#0f2331] text-[#0f2331] text-[16px] font-bold tracking-[-0.01em] transition-colors"
              >
                <span>Skapa byggprofil →</span>
              </Link>
            </div>

            {/* Compact Search Bar */}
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

          {/* Right Column: Svenska Skärgården Admiralty Chart Folio + VHF Sjöbod Call Plaques */}
          <div className="relative flex flex-col items-center justify-center py-2 space-y-3">
            {/* Archipelago Sea Chart Frame */}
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

                {/* Hydrographic Archipelago Islands & Lighthouse Map */}
                <div className="rounded-[5px] bg-[#0b1b26] border border-[#203a4c] p-3.5">
                  <svg viewBox="0 0 380 132" className="w-full h-28" fill="none">
                    {/* Bathymetric contour & chart grid lines */}
                    <path d="M0 32 H380 M0 66 H380 M0 100 H380" stroke="#183345" strokeWidth="0.6" />
                    <path d="M76 0 V132 M190 0 V132 M304 0 V132" stroke="#183345" strokeWidth="0.6" />
                    <path d="M12 108 Q85 96 155 110 T320 98" stroke="#244961" strokeWidth="0.9" strokeDasharray="3 4" />

                    {/* Dotted Farled (Shipping lane connecting islands) */}
                    <path
                      d="M44 92 C98 76, 152 44, 212 66 S302 82, 342 46"
                      stroke="#d4a259"
                      strokeOpacity="0.6"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />

                    {/* West Fishing Cove Island: Smögen w/ Falu Sjöbod */}
                    <path d="M18 96 Q32 76 58 82 Q72 90 66 106 Q36 112 18 96 Z" fill="#1e3d52" stroke="#53768d" strokeWidth="1" />
                    <rect x="38" y="80" width="9" height="6" fill="#b3381c" />
                    <rect x="49" y="82" width="7" height="5" fill="#b3381c" />
                    <text x="18" y="121" fill="#8fa3b0" fontFamily="monospace" fontSize="8">SMÖGEN</text>

                    {/* Mid Sound Skerries: Marstrand */}
                    <path d="M148 38 Q168 24 188 38 Q178 52 152 48 Z" fill="#1e3d52" stroke="#53768d" strokeWidth="1" />
                    <circle cx="166" cy="39" r="2.2" fill="#f6f4ed" />
                    <text x="140" y="21" fill="#8fa3b0" fontFamily="monospace" fontSize="8">MARSTRAND</text>

                    {/* Central Active Builder Vessel in Sound */}
                    <g transform="translate(208, 60)">
                      <path d="M-12 6 L12 6 L8 11 L-9 11 Z" fill="#f6f4ed" />
                      <line x1="-1" y1="-8" x2="-1" y2="6" stroke="#f6f4ed" strokeWidth="1.3" />
                      <path d="M-1 -7 L8 4 L-1 4 Z" fill="#e07257" />
                      <path d="M-1 -5 L-8 4 L-1 4 Z" fill="#f6f4ed" fillOpacity="0.55" />
                    </g>

                    {/* East Outer Lighthouse Island: Sandhamn / Landsort Fyr */}
                    <path d="M312 44 Q334 26 356 42 Q364 56 342 62 Q318 60 312 44 Z" fill="#1e3d52" stroke="#53768d" strokeWidth="1" />
                    {/* Lighthouse Tower & Beacon Rays */}
                    <rect x="336" y="26" width="5" height="14" fill="#f6f4ed" />
                    <rect x="336" y="30" width="5" height="4" fill="#b3381c" />
                    <circle cx="338.5" cy="24" r="3" fill="#d4a259" />
                    <path d="M338 24 L310 12 L310 36 Z" fill="#d4a259" fillOpacity="0.16" />
                    <text x="304" y="76" fill="#8fa3b0" fontFamily="monospace" fontSize="8">SANDHAMN FYR</text>
                  </svg>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-[#8fa3b0]">
                    <span>RIGG: CLAUDE OPUS 5.6 + DEEPSEEK-V4.1</span>
                    <span className="text-[#f6f4ed]">{metrics.docked} I SJÖBODARNA</span>
                  </div>
                </div>

                {/* Live Sound Readout */}
                <div className="rounded-[5px] bg-[#0b1b26] border border-[#203a4c] px-4 py-3 flex items-center justify-between text-xs font-mono text-[#a6b8c4]">
                  <span>FYR STATUS: KLAR SIKT I SUNDET</span>
                  <span className="text-[#4cc78c]">● {metrics.builders} BYGGARE</span>
                </div>
              </div>
            </div>

            {/* VHF Harbor Call Plaques cleanly stacked underneath chart frame */}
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
                  Lägg ut projekt i vår farled, mönstra medgrundare, byt parprogrammering och sjösätt skeppet på öppet hav.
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

      {/* 6. SHIPPED VESSELS GALLERY + ARCHIPELAGO BLUEPRINT */}
      <section id="sjosaatta" className="border-b border-[#d7d5ca] bg-[#f6f4ed]">
        <div className="px-[var(--gut,20px)] pt-12 sm:pt-16 pb-6">
          <h2 className="font-sans text-[clamp(30px,6vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#0f2331]">
            Skepp som lagt ut från{" "}
            <em className="font-display italic font-normal text-[#b3381c]">
              skären
            </em>
            .
          </h2>
          <p className="mt-2.5 max-w-[52ch] text-[17.5px] font-medium leading-[1.5] text-[#4d5c66]">
            Skutor byggda och sjösatta från varvets vikar. Klicka för ritning, hemmahamn och AI-rigg.
          </p>
        </div>

        {/* 4-column Ship Cards Grid */}
        <div className="px-[var(--gut,20px)] grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {shippedVessels.slice(0, 4).map((vessel) => (
            <Link
              key={vessel.id}
              href={`/medlemmar?q=${encodeURIComponent(vessel.authorName)}`}
              className="group flex flex-col bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] rounded-[7px] overflow-hidden shadow-[0_1px_2px_rgba(15,35,49,0.04)] hover:shadow-[0_18px_40px_-18px_rgba(15,35,49,0.34)] hover:-translate-y-[3px] transition-all duration-150"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#eeebe2] border-b border-[#d7d5ca]">
                <VesselThumbSvg type={vessel.type} />
              </div>
              <div className="flex flex-col flex-1 p-3.5 sm:p-4">
                <h3 className="flex items-baseline gap-2 text-[15.5px] sm:text-[17px] font-bold tracking-[-0.02em] leading-[1.2] text-[#0f2331]">
                  <span className="truncate">{vessel.name}</span>
                  <i
                    aria-hidden="true"
                    className="ml-auto not-italic font-normal text-[14px] text-[#4d5c66] group-hover:text-[#b3381c] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  >
                    ↗
                  </i>
                </h3>
                <p className="mt-1.5 text-[13px] sm:text-[14px] leading-[1.4] text-[#4d5c66] line-clamp-2">
                  {vessel.description}
                </p>
                <span className="mt-auto pt-3 font-mono text-[11px] text-[#6c7982] truncate">
                  {vessel.authorName} · {vessel.llmsUsed[0] || vessel.stack[0]}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Vessel Classification & Interactive Blueprint Inspector */}
        <div className="px-[var(--gut,20px)] py-12 sm:py-14 mt-8 border-t border-[#d7d5ca]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#b3381c]">
                Skeppsvarvets Båtklasser
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0f2331] mt-1">
                Skeppstyper efter farled och skala
              </h3>
              <p className="text-sm text-[#4d5c66] mt-1">
                Varje projekt riggas som Slup, Skonare eller Galeon utifrån besättning och sjögång.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#eeebe2] border border-[#d7d5ca] self-start sm:self-auto">
              {[
                { id: "sloop" as const, label: "Slup", tag: "Solo", Icon: IconSailboat },
                { id: "schooner" as const, label: "Skonare", tag: "Team", Icon: IconShip },
                { id: "galleon" as const, label: "Galeon", tag: "Plattform", Icon: IconAnchor },
              ].map(({ id, label, tag, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBlueprintClass(id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                    blueprintClass === id
                      ? "bg-[#0f2331] text-white"
                      : "text-[#4d5c66] hover:text-[#0f2331]"
                  }`}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                  <span className="font-mono text-[10px] opacity-70">{tag}</span>
                </button>
              ))}
            </div>
          </div>

          <VesselBlueprint vessel={blueprintPresets[blueprintClass]} />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 p-4 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca]">
            <div className="flex items-center gap-3">
              <IconCompass className="text-[#b3381c]" size={20} />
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
          Hitta en navigatör från din skärgårdshamn i kväll — eller sjösätt ett helt nytt bygge mot horisonten.
        </p>

        {/* Swedish Archipelago & Fishing Harbor Pills */}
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
