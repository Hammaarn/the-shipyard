"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconAnchor,
  IconSearch,
  IconSparkles,
  IconArrowRight,
  IconBrandDiscord,
  IconTerminal2,
  IconArrowUpRight,
  IconCompass,
  IconShieldCheck,
  IconUsers,
  IconCpu,
  IconShip,
  IconSailboat,
  IconBriefcase,
  IconClock,
  IconArrowsExchange,
} from "@tabler/icons-react";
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
import { KnowledgePartnerMatcher } from "@/components/matchmaking/knowledge-partner-matcher";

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

  const metrics = useMemo(() => {
    const builders = members.filter((m) => m.visibility !== "hidden" && m.id !== currentMember?.id).length;
    const docked = members.filter((m) => m.activeVessel).length;
    const seeking = missions.length;
    const shipped = shippedVessels.length;
    return { builders, docked, seeking, shipped };
  }, [members, missions, shippedVessels, currentMember?.id]);

  const featuredMissions = useMemo(() => {
    const matchProfile = buildMatchProfile(currentMember);

    return missions
      .slice(0, 4)
      .map((mission) => computeMissionMatch(matchProfile, mission));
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
      cargo: ["FastAPI", "React", "Ollama", "Tailwind CSS"],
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
      cargo: ["Rust", "Kubernetes", "PyTorch", "Wasm", "gRPC", "Next.js"],
      crewStationLead: "Flaggkapten (Infrastruktur)",
      crewRolesNeeded: ["Navigatör (Distributed Systems)", "Kvartersman (DevOps)", "Segelmakare (UI/UX)"],
      crewCount: 6,
    },
  };

  return (
    <div className="relative min-h-screen bg-[#050912] text-slate-100 overflow-x-clip selection:bg-emerald-500/25 selection:text-emerald-200">
      {/* Real 3D WebGPU FFT Ocean + Sculpted 3D Sailing Ships Floating on Waves */}
      <SailingShipsFleet />

      {/* Hero Section */}
      <section className="relative z-20 -mt-10 pt-2 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Rotating Nautical Compass Astrolabe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[560px] h-[560px] sm:w-[740px] sm:h-[740px] -z-10 opacity-[0.055] select-none"
        >
          <svg
            viewBox="0 0 500 500"
            className="w-full h-full animate-[compass-drift_180s_linear_infinite]"
          >
            <circle cx="250" cy="250" r="240" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="250" cy="250" r="225" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="250" cy="250" r="215" fill="none" stroke="currentColor" strokeWidth="0.75" />
            <polygon points="250,30 262,238 470,250 262,262 250,470 238,262 30,250 238,238" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <polygon points="250,70 258,242 430,250 258,258 250,430 242,258 70,250 242,242" fill="none" stroke="currentColor" strokeWidth="0.75" />
            <circle cx="250" cy="250" r="140" fill="none" stroke="currentColor" strokeWidth="1" />
            <circle cx="250" cy="250" r="80" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 4" />
            <circle cx="250" cy="250" r="25" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>

        {/* Eyebrow Tag */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#070e1c]/80 ring-1 ring-white/10 backdrop-blur-xl text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-300 mb-6 shadow-sm"
        >
          <IconAnchor size={13} className="text-emerald-400" />
          <span>The Shipyard • OpenSverige</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </motion.div>

        {/* Monumental Editorial Display Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="font-display text-4xl sm:text-6xl md:text-[4.35rem] font-semibold tracking-tight text-slate-50 max-w-4xl leading-[1.06]"
        >
          <span className="block">Bygg ditt skepp.</span>
          <span className="block text-[#e3be74] mt-1 font-normal italic">
            Matcha kunskap &amp; besättning.
          </span>
        </motion.h1>

        {/* Concise Value Proposition (65ch reading measure) */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mt-5 text-sm sm:text-base text-slate-300/90 max-w-[62ch] leading-relaxed font-sans"
        >
          Sveriges varv för utvecklare, designers och AI-byggare. Para ihop din tekniska
          kompetens och dina LLM-modeller med rätt medgrundare, sparringpartners och uppdrag.
        </motion.p>

        {/* Compact Inline Harbor Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-2 rounded-2xl bg-[#070e1c]/75 border border-white/[0.07] backdrop-blur-md text-[11px] font-mono tracking-wider uppercase text-slate-400"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="text-white font-bold tabular-nums">{metrics.builders}</span>
            <span>byggare redo</span>
          </span>
          <span className="text-slate-600">•</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-amber-300 font-bold tabular-nums">{metrics.seeking}</span>
            <span>aktiva uppdrag</span>
          </span>
          <span className="text-slate-600">•</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-emerald-400 font-bold tabular-nums">{metrics.shipped}</span>
            <span>sjösatta skepp</span>
          </span>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span className="hidden sm:inline text-emerald-400/80">59°19′N 18°04′E</span>
        </motion.div>

        {/* Machined Double-Bezel Search Console */}
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          onSubmit={handleHeroSearch}
          className="mt-7 w-full max-w-2xl"
        >
          <div className="relative rounded-3xl p-1.5 ring-1 ring-white/10 bg-white/[0.03] backdrop-blur-2xl shadow-[0_24px_60px_rgba(2,6,16,0.85),inset_0_1px_1px_rgba(255,255,255,0.1)]">
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-[calc(1.5rem-6px)] bg-[#060c18]/95 px-2.5 sm:px-3 py-2 border border-emerald-500/20">
              <IconSearch size={17} className="text-emerald-400/80 ml-1 sm:ml-2 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Sök kunskap, LLM eller partner..."
                className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none px-1.5 sm:px-2 font-sans"
              />
              <kbd className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] bg-white/[0.06] border border-white/10 px-2 py-1 rounded-md text-slate-400 shrink-0">
                <span>/</span>
              </kbd>
              <button
                type="submit"
                className="group inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs pl-3 sm:pl-4 pr-1.5 py-1.5 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer shrink-0 btn-tactile"
              >
                <span>Sök</span>
                <span className="hidden sm:inline">byggare</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950/15 group-hover:translate-x-0.5 transition-transform">
                  <IconArrowRight size={13} className="text-slate-950" />
                </span>
              </button>
            </div>
          </div>
        </motion.form>

        {/* Direct Action Capsules */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs"
        >
          <a
            href="#matchning"
            className="group inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-200 px-4 py-2.5 transition-all shadow-sm font-bold btn-tactile"
          >
            <IconArrowsExchange size={15} className="text-emerald-400" />
            <span>Matcha kunskap &amp; partner direkt</span>
          </a>
          <Link
            href="/uppdrag"
            className="group inline-flex items-center gap-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 px-4 py-2.5 transition-all shadow-sm font-medium btn-tactile"
          >
            <IconBriefcase size={14} className="text-amber-300" />
            <span>Uppdrag &amp; efterlysningar ({missions.length})</span>
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex items-center gap-2 rounded-xl bg-transparent hover:bg-white/[0.04] text-slate-300 hover:text-white px-3.5 py-2.5 transition-colors border border-white/[0.07] hover:border-white/15 font-medium"
          >
            <IconSparkles size={14} className="text-sky-400" />
            <span>Skapa din byggprofil</span>
            <IconArrowUpRight size={13} />
          </Link>
        </motion.div>
      </section>

      {/* Flagship Centerpiece: Interactive Knowledge & Partner Matchmaker */}
      <KnowledgePartnerMatcher />

      {/* Featured Missions & Efterlysningar (Matched to your stack) */}
      <section className="relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-1">
              <IconBriefcase size={14} />
              <span>MARKNADEN • SENASTE EFTERLYSNINGARNA</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Uppdrag som söker byggare &amp; medgrundare
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Sorterade med stack-matchning mot de tekniker och LLM:er du valt ovan.
            </p>
          </div>

          <Link
            href="/uppdrag"
            className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 hover:text-emerald-300 hover:underline self-start sm:self-auto"
          >
            <span>Öppna hela marknaden ({missions.length} uppdrag)</span>
            <IconArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredMissions.map(({ mission, score }) => (
            <div
              key={mission.id}
              className="group rounded-3xl p-5 bg-[#080f1d]/95 border border-white/[0.08] hover:border-emerald-500/40 transition-all duration-200 shadow-xl flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
                    <IconClock size={12} className="text-slate-500" />
                    <span>{mission.createdAt}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-300">
                      {score}% MATCH
                    </span>
                    <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      {mission.type === "team_search"
                        ? "Medgrundare"
                        : mission.type === "offer"
                        ? "Erbjudande"
                        : "Efterlysning"}
                    </span>
                  </div>
                </div>

                <h3 className="font-heading text-base sm:text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {mission.title}
                </h3>

                <p className="text-xs text-slate-300 font-sans leading-relaxed line-clamp-2">
                  {mission.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mission.targetLlms.map((llm) => (
                    <span
                      key={llm}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/25"
                    >
                      {llm}
                    </span>
                  ))}
                  {mission.requiredSkills.map((s) => (
                    <span
                      key={s}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-300 border border-white/10"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="font-mono text-[11px] text-amber-300 font-medium">
                  {mission.compensationDetails || "Ersättning enligt överenskommelse"}
                </span>

                <Link
                  href={`/uppdrag?q=${encodeURIComponent(mission.requiredSkills[0] || "")}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform"
                >
                  <span>Mönstra på</span>
                  <IconArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Interactive Tactical Harbor Bridge */}
      <section className="relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <HarborTacticalBridge />
      </section>

      {/* 3-Step Journey (Torrdockans Stationer) */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-emerald-400">
            TORRDOCKANS STATIONER
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-2 tracking-tight">
            Från efterlysning till sjösatt skepp
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 font-sans">
            Strikt opt-in. Inga profiler skapas automatiskt, och du bestämmer själv vad som syns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group relative rounded-3xl p-1 bg-gradient-to-b from-white/[0.08] to-transparent ring-1 ring-white/10 hover:ring-emerald-500/30 transition-all duration-300">
            <div className="relative rounded-[calc(1.5rem-4px)] bg-[#080f1d]/95 p-7 shadow-2xl backdrop-blur-xl h-full flex flex-col justify-between overflow-hidden">
              <div className="absolute top-3.5 right-3.5 font-mono text-[9px] text-emerald-400/50 uppercase tracking-wider">
                FAS 01
              </div>
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-[11px] font-bold px-2 py-1 rounded bg-white/[0.05] border border-white/10 text-emerald-400 uppercase tracking-wider">
                    STATION 01
                  </span>
                  <IconUsers size={20} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">
                  Mönstringsrulla &amp; LLM-val
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Deklarera dina tekniska discipliner, vilka LLM-modeller du behärskar och vilken kompletterande kunskap du söker hos en partner.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.05] font-mono text-[10px] text-slate-500 flex items-center justify-between">
                <span>AUTENTISERING</span>
                <span className="text-emerald-400">DISCORD OAUTH2</span>
              </div>
            </div>
          </div>

          <div className="group relative rounded-3xl p-1 bg-gradient-to-b from-white/[0.08] to-transparent ring-1 ring-white/10 hover:ring-amber-500/30 transition-all duration-300">
            <div className="relative rounded-[calc(1.5rem-4px)] bg-[#080f1d]/95 p-7 shadow-2xl backdrop-blur-xl h-full flex flex-col justify-between overflow-hidden">
              <div className="absolute top-3.5 right-3.5 font-mono text-[9px] text-amber-400/50 uppercase tracking-wider">
                FAS 02
              </div>
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-[11px] font-bold px-2 py-1 rounded bg-white/[0.05] border border-white/10 text-amber-400 uppercase tracking-wider">
                    STATION 02
                  </span>
                  <IconCpu size={20} className="text-slate-500 group-hover:text-amber-400 transition-colors" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">
                  Kunskapsutbyte &amp; Team
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Matcha med byggare som kompletterar din stack, eller lägg in en efterlysning på marknaden för att fylla lediga roller ombord.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.05] font-mono text-[10px] text-slate-500 flex items-center justify-between">
                <span>STRUKTUR</span>
                <span className="text-amber-400">MATCHNING &amp; MARKNAD</span>
              </div>
            </div>
          </div>

          <div className="group relative rounded-3xl p-1 bg-gradient-to-b from-white/[0.08] to-transparent ring-1 ring-white/10 hover:ring-cyan-500/30 transition-all duration-300">
            <div className="relative rounded-[calc(1.5rem-4px)] bg-[#080f1d]/95 p-7 shadow-2xl backdrop-blur-xl h-full flex flex-col justify-between overflow-hidden">
              <div className="absolute top-3.5 right-3.5 font-mono text-[9px] text-cyan-400/50 uppercase tracking-wider">
                FAS 03
              </div>
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-[11px] font-bold px-2 py-1 rounded bg-white/[0.05] border border-white/10 text-cyan-400 uppercase tracking-wider">
                    STATION 03
                  </span>
                  <IconShieldCheck size={20} className="text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-white mb-2">
                  Sjösättning &amp; Flotta
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  När bygget är klart sjösätts skeppet och seglar över horisonten. Länka tillbaka till OpenSverige för att erhålla mässingssigillet.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/[0.05] font-mono text-[10px] text-slate-500 flex items-center justify-between">
                <span>CERTIFIERING</span>
                <span className="text-cyan-400">MÄSSINGSSIGILL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Blueprint Showcase */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-400">
              VARVETS SKEPPSKLASSER
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mt-1.5 tracking-tight">
              Skeppstyper efter projektets skala
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 font-sans">
              Varje projekt definieras som en båtklass baserad på besättningens storlek och ambition.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#080f1d] ring-1 ring-white/10 shadow-lg self-start sm:self-auto max-w-full">
            <button
              type="button"
              onClick={() => setBlueprintClass("sloop")}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium rounded-xl transition-all cursor-pointer ${
                blueprintClass === "sloop"
                  ? "bg-white/[0.1] text-white shadow-sm ring-1 ring-white/10 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <IconSailboat size={15} className="text-cyan-400" />
              <span>Slup</span>
              <span className="hidden sm:inline text-[10px] font-mono text-slate-500 bg-white/[0.04] px-1.5 py-0.5 rounded">Solo</span>
            </button>
            <button
              type="button"
              onClick={() => setBlueprintClass("schooner")}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium rounded-xl transition-all cursor-pointer ${
                blueprintClass === "schooner"
                  ? "bg-white/[0.1] text-white shadow-sm ring-1 ring-white/10 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <IconShip size={15} className="text-emerald-400" />
              <span>Skonare</span>
              <span className="hidden sm:inline text-[10px] font-mono text-slate-500 bg-white/[0.04] px-1.5 py-0.5 rounded">Team</span>
            </button>
            <button
              type="button"
              onClick={() => setBlueprintClass("galleon")}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium rounded-xl transition-all cursor-pointer ${
                blueprintClass === "galleon"
                  ? "bg-white/[0.1] text-white shadow-sm ring-1 ring-white/10 font-semibold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <IconAnchor size={15} className="text-amber-400" />
              <span>Galeon</span>
              <span className="hidden sm:inline text-[10px] font-mono text-slate-500 bg-white/[0.04] px-1.5 py-0.5 rounded">Plattform</span>
            </button>
          </div>
        </div>

        <VesselBlueprint vessel={blueprintPresets[blueprintClass]} />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#070d19]/80 border border-white/[0.06] backdrop-blur-md">
          <div className="flex items-center gap-3">
            <IconCompass className="text-amber-400" size={20} />
            <span className="text-xs text-slate-300 font-sans">
              Varvets officiella sjöduglighetsmärke ges till skepp som länkats till OpenSverige:
            </span>
          </div>
          <SeaworthySeal memberDisplayName="OpenSverige Flotta" size="sm" />
        </div>
      </section>

      {/* Discord Terminal Callout Footer */}
      <section className="relative z-10 py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="rounded-3xl bg-[#070d19] ring-1 ring-white/10 shadow-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400">
              <IconTerminal2 size={16} />
              <span>DISCORD MATCHMAKING BOT</span>
            </div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-white tracking-tight">
              Sök direkt i servern med <code className="text-emerald-400 font-mono lowercase">/hitta</code>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg leading-relaxed font-sans">
              Skriv <code className="text-emerald-300 font-mono">/hitta rust deepseek</code> i valfri kanal för att hitta matchande medlemmar och uppdrag direkt via Varvets Discord-bot.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://discord.gg/opensverige"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-6 py-3.5 shadow-xl shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap btn-tactile"
            >
              <IconBrandDiscord size={18} />
              <span>Gå med i Discord</span>
              <IconArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
