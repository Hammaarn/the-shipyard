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
    text: "Byter gärna Rust-inferens och WebGPU-shadrar mot Next.js 16 & skarpt designsystem.",
    channel: "#kunskapsutbyte",
  },
  {
    text: "Ensam i dockan snurrar man bara runt samma idé. En partner ser flaskhalsen direkt.",
    channel: "#skeppsvarvet",
  },
  {
    text: "Sjösatt S/Y AgentForge på en helg efter att vi hittade en frontend-lead här inne.",
    channel: "#projekt-show",
  },
  {
    text: "Någon i Göteborg som vill bygga lokal röstagent i veckan? Har hårdvaran redo.",
    channel: "#besättning",
  },
];

function VesselThumbSvg({ type }: { type: "sloop" | "schooner" | "galleon" }) {
  return (
    <svg
      viewBox="0 0 240 150"
      className="h-full w-full text-[#151515] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]"
      fill="none"
    >
      {/* Hydrographic Chart Grid */}
      <defs>
        <pattern id={`grid-${type}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e4e2dc" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="240" height="150" fill="#f2f0ec" />
      <rect width="240" height="150" fill={`url(#grid-${type})`} />

      {/* Waterline */}
      <path d="M18 112 Q70 108 120 112 T222 112" stroke="#767169" strokeWidth="1" strokeDasharray="3 3" />

      {/* Hull */}
      <path
        d="M52 104 L188 104 L172 122 L66 122 Z"
        fill="#151515"
      />
      <path d="M62 110 L178 110" stroke="#b72c07" strokeWidth="1.5" />

      {/* Masts & Sails */}
      {type === "sloop" && (
        <>
          <line x1="118" y1="24" x2="118" y2="104" stroke="#151515" strokeWidth="2" />
          <path d="M118 28 Q154 62 148 96 L118 98 Z" fill="#ffffff" stroke="#151515" strokeWidth="1.2" />
          <path d="M118 34 L82 96 L118 96 Z" fill="#fbfaf7" stroke="#151515" strokeWidth="1.2" />
          <path d="M118 24 L132 28 L118 32 Z" fill="#b72c07" />
        </>
      )}
      {type === "schooner" && (
        <>
          <line x1="94" y1="30" x2="94" y2="104" stroke="#151515" strokeWidth="2" />
          <line x1="142" y1="22" x2="142" y2="104" stroke="#151515" strokeWidth="2" />
          <path d="M94 34 L66 96 L94 96 Z" fill="#fbfaf7" stroke="#151515" strokeWidth="1.2" />
          <path d="M94 38 L124 66 L120 96 L94 96 Z" fill="#ffffff" stroke="#151515" strokeWidth="1.2" />
          <path d="M142 28 Q174 58 170 96 L142 98 Z" fill="#ffffff" stroke="#151515" strokeWidth="1.2" />
          <path d="M142 22 L156 26 L142 30 Z" fill="#b72c07" />
        </>
      )}
      {type === "galleon" && (
        <>
          <line x1="82" y1="34" x2="82" y2="104" stroke="#151515" strokeWidth="2" />
          <line x1="120" y1="20" x2="120" y2="104" stroke="#151515" strokeWidth="2" />
          <line x1="158" y1="30" x2="158" y2="104" stroke="#151515" strokeWidth="2" />
          <rect x="68" y="42" width="28" height="22" rx="1" fill="#fbfaf7" stroke="#151515" strokeWidth="1.1" />
          <rect x="66" y="70" width="32" height="22" rx="1" fill="#ffffff" stroke="#151515" strokeWidth="1.1" />
          <rect x="103" y="28" width="34" height="28" rx="1" fill="#ffffff" stroke="#151515" strokeWidth="1.2" />
          <rect x="100" y="62" width="40" height="30" rx="1" fill="#fbfaf7" stroke="#151515" strokeWidth="1.2" />
          <path d="M158 36 L186 78 L158 96 Z" fill="#ffffff" stroke="#151515" strokeWidth="1.1" />
          <path d="M120 20 L136 24 L120 28 Z" fill="#b72c07" />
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
    <div className="bg-[#fbfaf7] text-[#151515]">
      {/* 1. HERO — OpenSverige 2-Column Editorial Hero on Warm Paper */}
      <section id="hero" className="border-b border-[#e4e2dc]">
        <div className="px-[var(--gut,20px)] py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_510px] gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy & Search */}
          <div>
            <a
              href="#matchning"
              className="group inline-flex items-center gap-2.5 mb-5 p-1 pr-3 rounded-full border border-[#e4e2dc] bg-[#ffffff] hover:border-[#151515] text-[13.5px] font-medium text-[#151515] transition-colors"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] bg-[#b72c07] text-white rounded-full px-2.5 py-1">
                Varvet
              </span>
              <span>Matcha kunskap &amp; partner på 30 sek</span>
              <i aria-hidden="true" className="not-italic font-mono text-[#767169] group-hover:translate-x-0.5 transition-transform">
                →
              </i>
            </a>

            <h1 className="font-sans text-[clamp(38px,7vw,80px)] font-bold tracking-[-0.048em] leading-[0.94] text-[#151515] max-w-[12.5ch]">
              Här seglar de
              <br />
              som{" "}
              <em className="font-display italic font-normal text-[#b72c07] tracking-[-0.01em]">
                bygger ihop.
              </em>
            </h1>

            <p className="mt-5 text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#5b5651] max-w-[44ch]">
              <span className="font-mono text-[#151515]">{metrics.builders}</span> anslutna byggare,{" "}
              <span className="font-mono text-[#151515]">{metrics.seeking}</span> uppdrag i torrdockan och{" "}
              <span className="font-mono text-[#151515]">{metrics.shipped}</span> sjösatta skepp till havs.
              Byt expertis, hitta medgrundare och sätt segel tillsammans.
            </p>

            {/* Primary CTA Buttons (OpenSverige .row) */}
            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <a
                href="#matchning"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-[#151515] hover:bg-[#2c2b2a] text-white text-[16px] font-bold tracking-[-0.01em] transition-colors btn-tactile"
              >
                <IconCompass size={19} />
                <span>Öppna partnermatcharen</span>
              </a>

              <Link
                href="/sign-in"
                className="inline-flex items-center justify-center gap-2 h-[52px] px-6 rounded-[4px] bg-transparent border border-[#e4e2dc] hover:border-[#151515] text-[#151515] text-[16px] font-bold tracking-[-0.01em] transition-colors"
              >
                <span>Skapa byggprofil →</span>
              </Link>
            </div>

            {/* Compact Search Bar */}
            <form onSubmit={handleHeroSearch} className="mt-6 max-w-xl">
              <div className="flex items-center gap-2 rounded-[4px] border border-[#e4e2dc] focus-within:border-[#151515] bg-[#ffffff] px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors">
                <IconSearch size={17} className="text-[#767169] shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Sök kunskap, LLM eller partner (t.ex. Rust, DeepSeek-V4.1)..."
                  className="w-full min-w-0 bg-transparent text-[14px] text-[#151515] placeholder-[#767169] focus:outline-none py-1.5 font-sans"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#151515] hover:bg-[#b72c07] text-white font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer shrink-0 btn-tactile"
                >
                  <span>Sök</span>
                  <IconArrowRight size={13} />
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Naval Drafting Station + Clean OpenSverige Quote Plaques */}
          <div className="relative flex flex-col items-center justify-center py-2 space-y-3">
            {/* Main Nautical Instrument Card */}
            <div className="w-full os-window border border-[#262422]">
              <div className="os-wbar justify-between sm:justify-start">
                <div className="flex items-center gap-2 shrink-0 relative z-10">
                  <span className="os-dot bg-[#ff5f57]" />
                  <span className="os-dot bg-[#febc2e]" />
                  <span className="os-dot bg-[#28c840]" />
                </div>
                <span className="pointer-events-none sm:absolute sm:inset-x-0 text-right sm:text-center font-mono text-[10.5px] sm:text-[11px] tracking-[0.04em] text-[#a9a49e] truncate pl-2">
                  torrdockan · 59°19′N
                </span>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-[#262422] pb-3.5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b72c07] block">
                      Varvsjournal · Aktivt utbyte
                    </span>
                    <p className="font-display text-[26px] leading-tight text-white mt-0.5">
                      Kompletterande kompetens
                    </p>
                  </div>
                  <IconAnchor size={24} className="text-[#8b857e]" />
                </div>

                {/* Schematic Hull Diagram */}
                <div className="rounded-[5px] bg-[#111010] border border-[#262422] p-4">
                  <svg viewBox="0 0 360 120" className="w-full h-24 text-white" fill="none">
                    <path d="M12 92 Q90 86 180 92 T348 92" stroke="#3d3935" strokeWidth="1" strokeDasharray="4 4" />
                    <path d="M72 82 L288 82 L264 104 L94 104 Z" fill="#1c1a18" stroke="#f2f0ec" strokeWidth="1.2" />
                    <line x1="145" y1="22" x2="145" y2="82" stroke="#f2f0ec" strokeWidth="1.6" />
                    <line x1="215" y1="16" x2="215" y2="82" stroke="#f2f0ec" strokeWidth="1.6" />
                    <path d="M145 26 L108 76 L145 76 Z" fill="#262422" stroke="#8b857e" strokeWidth="1" />
                    <path d="M145 30 L192 76 L145 76 Z" fill="#f2f0ec" fillOpacity="0.14" stroke="#f2f0ec" strokeWidth="1" />
                    <path d="M215 20 Q258 50 250 76 L215 76 Z" fill="#f2f0ec" fillOpacity="0.22" stroke="#f2f0ec" strokeWidth="1" />
                    <path d="M215 16 L232 20 L215 24 Z" fill="#b72c07" />
                  </svg>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10.5px] text-[#8b857e]">
                    <span>RIGG: CLAUDE OPUS 5.6 + DEEPSEEK-V4.1</span>
                    <span className="text-[#f2f0ec]">{metrics.docked} I DOCKA</span>
                  </div>
                </div>

                {/* Below diagram row: single non-overlapping telemetry readout on xl, quote card on smaller screens */}
                <div className="rounded-[5px] bg-[#111010] border border-[#262422] px-4 py-3 flex items-center justify-between text-xs font-mono text-[#a09a92]">
                  <span>STATUS: REDO FÖR MÖNSTRING</span>
                  <span className="text-[#7ae09b]">● {metrics.builders} BYGGARE</span>
                </div>
              </div>
            </div>

            {/* Drifting OpenSverige Quote Plaques cleanly stacked below dark card with zero text occlusion */}
            <div className="w-full flex flex-col sm:flex-row items-stretch justify-between gap-3">
              <figure className="flex-1 rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] p-3.5 shadow-[0_12px_28px_-16px_rgba(20,8,4,0.18)]">
                <blockquote className="text-[13.5px] leading-[1.4] text-[#151515]">
                  &ldquo;{activeQuote1.text}&rdquo;
                </blockquote>
                <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#b72c07]">
                  {activeQuote1.channel}
                </figcaption>
              </figure>
              <figure className="hidden xl:block os-drift flex-1 rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] p-3.5 shadow-[0_12px_28px_-16px_rgba(20,8,4,0.18)]">
                <blockquote className="text-[13.5px] leading-[1.4] text-[#151515]">
                  &ldquo;{activeQuote2.text}&rdquo;
                </blockquote>
                <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#b72c07]">
                  {activeQuote2.channel}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DARK #151515 SAILING FLEET HORIZON + ANIMATED SVG FLOW RIBBON */}
      <section id="flotta" className="border-b border-[#e4e2dc] bg-[#151515] text-[#f2f0ec]">
        <SailingShipsFleet />
        <div className="border-t border-[#262422] py-5">
          <HarborFlowRibbon />
        </div>
      </section>

      {/* 3. OPENSVERIGE "TVÅ SAKER" TWO-CARD FOUNDATION */}
      <section id="tva" className="border-b border-[#e4e2dc] bg-[#fbfaf7]">
        <div className="px-[var(--gut,20px)] py-12 sm:py-16">
          <h2 className="font-sans text-[clamp(30px,6vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#151515]">
            Varvet handlar om två saker.
          </h2>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="#matchning"
              className="group flex items-start gap-4 rounded-[3px] border border-[#e4e2dc] hover:border-[#151515] bg-[#ffffff] p-5 sm:p-6 transition-colors"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] bg-[#f6e3dc] text-[#b72c07] transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] group-hover:-rotate-9 origin-[20%_90%]">
                <IconCompass size={32} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-[20px] font-bold tracking-[-0.025em] text-[#151515]">
                  Kunskapsutbyte &amp; Besättning
                </h3>
                <p className="mt-1.5 text-[16px] leading-[1.5] text-[#5b5651]">
                  Para ihop din tekniska rigg och dina AI-modeller med byggare som kompletterar just det du saknar.
                </p>
                <span className="inline-block mt-3.5 text-[15px] font-bold text-[#b72c07]">
                  Matcha partner →
                </span>
              </div>
            </a>

            <Link
              href="/uppdrag"
              className="group flex items-start gap-4 rounded-[3px] border border-[#e4e2dc] hover:border-[#151515] bg-[#ffffff] p-5 sm:p-6 transition-colors"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] bg-[#f5f3ef] border border-[#e4e2dc] text-[#151515] transition-transform duration-200 ease-[cubic-bezier(.4,0,.2,1)] group-hover:-rotate-9 origin-[20%_90%]">
                <IconShip size={32} strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-[20px] font-bold tracking-[-0.025em] text-[#151515]">
                  Torrdocka &amp; Efterlysningar
                </h3>
                <p className="mt-1.5 text-[16px] leading-[1.5] text-[#5b5651]">
                  Lägg ut projekt i varvet, bjud in medgrundare, byt parprogrammering och sjösätt skeppet på öppet hav.
                </p>
                <span className="inline-block mt-3.5 text-[15px] font-bold text-[#b72c07]">
                  Utforska uppdrag →
                </span>
              </div>
            </Link>
          </div>

          <Link
            href="/medlemmar"
            className="inline-block mt-5 text-[15px] font-bold text-[#151515] hover:text-[#b72c07] transition-colors"
          >
            Se hela besättningen ({metrics.builders}) →
          </Link>
        </div>
      </section>

      {/* 4. FLAGSHIP CENTERPIECE: KNOWLEDGE & PARTNER MATCHMAKER */}
      <KnowledgePartnerMatcher />

      {/* 5. OPENSVERIGE STORY SPINE + SONOMA WINDOW */}
      <HarborStorySpine />

      {/* 6. SHIPPED VESSELS GALLERY (OpenSverige "Det här ramlade ut." 4-col grid) + BLUEPRINT */}
      <section id="sjosaatta" className="border-b border-[#e4e2dc] bg-[#fbfaf7]">
        <div className="px-[var(--gut,20px)] pt-12 sm:pt-16 pb-6">
          <h2 className="font-sans text-[clamp(30px,6vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#151515]">
            Det här har{" "}
            <em className="font-display italic font-normal text-[#b72c07]">
              sjösatts
            </em>
            .
          </h2>
          <p className="mt-2.5 max-w-[52ch] text-[17.5px] font-medium leading-[1.5] text-[#5b5651]">
            Skepp byggda och sjösatta i varvet. Klicka för att se ritning, besättning och AI-stack.
          </p>
        </div>

        {/* 4-column Ship Cards Grid */}
        <div className="px-[var(--gut,20px)] grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {shippedVessels.slice(0, 4).map((vessel) => (
            <Link
              key={vessel.id}
              href={`/medlemmar?q=${encodeURIComponent(vessel.authorName)}`}
              className="group flex flex-col bg-[#ffffff] border border-[#e4e2dc] hover:border-[#cfcac2] rounded-[7px] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_18px_40px_-18px_rgba(20,8,4,0.32)] hover:-translate-y-[3px] transition-all duration-150"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#f2f0ec] border-b border-[#e4e2dc]">
                <VesselThumbSvg type={vessel.type} />
              </div>
              <div className="flex flex-col flex-1 p-3.5 sm:p-4">
                <h3 className="flex items-baseline gap-2 text-[15.5px] sm:text-[17px] font-bold tracking-[-0.02em] leading-[1.2] text-[#151515]">
                  <span className="truncate">{vessel.name}</span>
                  <i
                    aria-hidden="true"
                    className="ml-auto not-italic font-normal text-[14px] text-[#5b5651] group-hover:text-[#b72c07] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                  >
                    ↗
                  </i>
                </h3>
                <p className="mt-1.5 text-[13px] sm:text-[14px] leading-[1.4] text-[#5b5651] line-clamp-2">
                  {vessel.description}
                </p>
                <span className="mt-auto pt-3 font-mono text-[11px] text-[#767169] truncate">
                  {vessel.authorName} · {vessel.llmsUsed[0] || vessel.stack[0]}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Vessel Classification & Interactive Blueprint Inspector */}
        <div className="px-[var(--gut,20px)] py-12 sm:py-14 mt-8 border-t border-[#e4e2dc]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#b72c07]">
                Varvets Skeppsklasser
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#151515] mt-1">
                Skeppstyper efter projektets skala
              </h3>
              <p className="text-sm text-[#5b5651] mt-1">
                Varje projekt riggas som Slup, Skonare eller Galeon utifrån besättning och omfång.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-[#f5f3ef] border border-[#e4e2dc] self-start sm:self-auto">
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
                      ? "bg-[#151515] text-white"
                      : "text-[#5b5651] hover:text-[#151515]"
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

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 p-4 rounded-[5px] bg-[#ffffff] border border-[#e4e2dc]">
            <div className="flex items-center gap-3">
              <IconCompass className="text-[#b72c07]" size={20} />
              <span className="text-[14px] text-[#2b2724]">
                Varvets officiella <b className="font-semibold text-[#151515]">Sjöduglig</b>-märke ges till skepp som länkar tillbaka till OpenSverige:
              </span>
            </div>
            <SeaworthySeal memberDisplayName="OpenSverige Flotta" size="sm" />
          </div>
        </div>
      </section>

      {/* 7. FEATURED MISSIONS (OpenSverige .workrow 2-col architectural grid) */}
      <section className="border-b border-[#e4e2dc] bg-[#fbfaf7]">
        <div className="px-[var(--gut,20px)] py-12 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#b72c07]">
              Marknaden · Senaste Efterlysningarna
            </span>
            <h2 className="font-sans text-[clamp(28px,5vw,42px)] font-bold tracking-[-0.04em] leading-[1.04] text-[#151515] mt-1">
              Uppdrag som söker besättning
            </h2>
          </div>
          <Link
            href="/uppdrag"
            className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#151515] hover:text-[#b72c07] transition-colors"
          >
            <span>Öppna hela marknaden ({missions.length})</span>
            <IconArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#e4e2dc]">
          {featuredMissions.map(({ mission, score }, idx) => (
            <div
              key={mission.id}
              className={`px-[var(--gut,20px)] py-7 border-b border-[#e4e2dc] hover:bg-[#f5f3ef] transition-colors flex flex-col justify-between ${
                idx % 2 === 0 ? "md:border-r md:border-[#e4e2dc]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[#767169]">
                  <span className="inline-flex items-center gap-1.5">
                    <IconClock size={12} />
                    {mission.createdAt}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#151515] text-white">
                      {score}% MATCH
                    </span>
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#f6e3dc] text-[#b72c07]">
                      {mission.type === "team_search"
                        ? "Medgrundare"
                        : mission.type === "offer"
                        ? "Kunskapsutbyte"
                        : "Efterlysning"}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-[20px] font-bold tracking-[-0.025em] leading-[1.2] text-[#151515]">
                  {mission.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-[#5b5651] max-w-[48ch] line-clamp-2">
                  {mission.description}
                </p>
              </div>

              <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {mission.targetLlms.map((llm) => (
                    <span key={llm} className="px-2 py-0.5 rounded-[2px] bg-[#ffffff] border border-[#e4e2dc] text-[#151515]">
                      {llm}
                    </span>
                  ))}
                  {mission.requiredSkills.slice(0, 2).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-[2px] bg-[#f1efeb] text-[#5b5651]">
                      {s}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/uppdrag?q=${encodeURIComponent(mission.requiredSkills[0] || "")}`}
                  className="inline-flex items-center gap-1 text-[14px] font-bold text-[#b72c07] hover:underline"
                >
                  <span>Mönstra på</span>
                  <IconArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="px-[var(--gut,20px)] py-3.5 bg-[#f5f3ef] font-mono text-[11px] uppercase tracking-[0.13em] text-[#767169]">
          Ingen pitchdeck krävs · Direktkontakt på Discord · Öppen källkod &amp; kommersiella byggen
        </div>
      </section>

      {/* 8. DARK #151515 HARBOR TACTICAL BRIDGE & RADAR */}
      <HarborTacticalBridge />

      {/* 9. CLOSING SECTION ("Sluta segla ensam." + City Pills — verbatim OpenSverige #slut) */}
      <section id="slut" className="px-[var(--gut,20px)] py-14 sm:py-16 bg-[#fbfaf7]">
        <h2 className="font-sans text-[clamp(32px,7vw,50px)] font-bold tracking-[-0.04em] leading-[1.02] text-[#151515]">
          Sluta lurka.
          <br />
          <em className="font-display italic font-normal text-[#b72c07]">
            Sätt segel.
          </em>
        </h2>
        <p className="mt-3.5 max-w-[44ch] text-[17.5px] sm:text-[18.5px] font-medium leading-[1.5] text-[#5b5651]">
          Hitta någon att bolla arkitektur med i kväll — eller bygg ett helt nytt skepp från din hamn.
        </p>

        {/* Swedish City Harbor Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {["Stockholm", "Göteborg", "Malmö", "Linköping", "Uppsala"].map((city) => (
            <Link
              key={city}
              href={`/medlemmar?q=${encodeURIComponent(city)}`}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#151515] bg-[#ffffff] hover:bg-[#151515] hover:text-white border border-[#151515] rounded-full px-3.5 py-1.5 transition-colors"
            >
              <span>{city}</span>
              <i aria-hidden="true" className="not-italic opacity-60">→</i>
            </Link>
          ))}
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#767169] hover:text-[#151515] border border-dashed border-[#e4e2dc] hover:border-[#151515] rounded-full px-3.5 py-1.5 bg-[#ffffff] transition-colors"
          >
            Din hamn +
          </Link>
          <span className="text-[15px] text-[#5b5651] pl-1">
            Minst två byggare. Det är hela kravet.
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
            className="inline-flex items-center justify-center gap-2 h-[54px] px-6 rounded-[4px] bg-transparent border border-[#e4e2dc] hover:border-[#151515] text-[#151515] text-[17px] font-bold tracking-[-0.01em] transition-colors"
          >
            <span>Skapa byggprofil →</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
