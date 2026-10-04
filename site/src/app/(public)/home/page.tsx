"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useScroll } from "framer-motion";
import {
  Anchor,
  Compass,
  Ship,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageSquare,
  Radio,
} from "lucide-react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS } from "@/lib/data/community-data";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";

// Dynamic import with ssr: false — WebGL Canvas mounts client-side only
const OceanCanvas = dynamic(
  () => import("@/components/ui/ocean-canvas").then((m) => m.OceanCanvas),
  { ssr: false }
);

export default function HomePage() {
  const router = useRouter();
  const { scrollYProgress } = useScroll();
  const members = useCommunityStore((state) => state.members);
  const hackathons = useCommunityStore((state) => state.hackathons);
  const currentMember = useCommunityStore((state) => state.getCurrentMember());

  const [heroSearch, setHeroSearch] = useState("");

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      router.push(`/medlemmar?q=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      router.push("/medlemmar");
    }
  };

  const activeVessels = members
    .filter((m) => m.activeVessel)
    .map((m) => ({
      member: m,
      vessel: m.activeVessel!,
    }));

  return (
    <div className="relative min-h-screen bg-[#070b12] text-slate-100 overflow-x-hidden selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* 3D Ocean Canvas Background */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-45">
        <OceanCanvas scrollProgress={scrollYProgress} />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Community Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-4 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md shadow-sm mb-6"
        >
          <Anchor className="h-4 w-4 text-emerald-400" />
          <span>The Shipyard • OpenSverige Matchmaking</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </motion.div>

        {/* Hero Title */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-4xl leading-[1.1]"
        >
          Varvet där AI-byggare{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
            sätter segel tillsammans
          </span>
        </motion.h1>

        {/* Subhead with Nautical Metaphor */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl leading-relaxed"
        >
          Ett gemensamt skeppsvarv för den svenska tech- och AI-communityn. 
          Ett skepp är ett projekt — hitta din besättning, synliggör dina kompetenser 
          och skeppa din kod ut på öppet hav.
        </motion.p>

        {/* Live Search Bar (/hitta rust design) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="w-full max-w-2xl mt-10"
        >
          <form
            onSubmit={handleHeroSearch}
            className="relative flex items-center rounded-2xl border border-slate-700/80 bg-slate-900/90 p-2 shadow-2xl backdrop-blur-md focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all"
          >
            <div className="flex items-center gap-2 pl-3 pr-2 text-slate-400 font-mono text-xs">
              <span className="text-emerald-400 font-bold">/hitta</span>
            </div>
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="teknik, inriktning eller namn (t.ex. 'rust design', 'figma', 'ai')..."
              className="w-full bg-transparent px-2 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md shadow-emerald-500/20 whitespace-nowrap"
            >
              <Search className="h-4 w-4" />
              <span>Sök i varvet</span>
            </button>
          </form>

          {/* Quick Skill Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-slate-400">
            <span>Snabbkika på:</span>
            {["Rust", "TypeScript", "Figma", "Next.js", "PyTorch", "Go"].map((skill) => (
              <Link
                key={skill}
                href={`/medlemmar?q=${encodeURIComponent(skill)}`}
                className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1 text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 transition-all backdrop-blur-sm btn-tactile"
              >
                {skill}
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Archipelagic Sensor Telemetry Ticker (State-of-the-Art Frontend Craft) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-xl border border-cyan-500/20 bg-[#040d18]/70 px-4 py-1.5 font-mono text-[11px] text-cyan-300/80 backdrop-blur-md shadow-sm"
        >
          <span className="flex items-center gap-1 text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>STOCKHOLMS SKÄRGÅRD 59°19&apos;N 18°04&apos;E</span>
          </span>
          <span className="text-cyan-600 hidden sm:inline">•</span>
          <span>TIDVATTEN: +12 CM</span>
          <span className="text-cyan-600 hidden sm:inline">•</span>
          <span>VATTENTEMP: 14°C</span>
          <span className="text-cyan-600 hidden sm:inline">•</span>
          <span>VIND: NO 4.2 M/S</span>
          <span className="text-cyan-600 hidden sm:inline">•</span>
          <span className="text-emerald-400 font-bold">VARVET ÖPPET</span>
        </motion.div>

        {/* Fleet Readiness Counter */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
          <span className="rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 text-slate-300">
            ⛵ <strong className="text-white">12 Slupar</strong> i dockan
          </span>
          <span className="rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 text-slate-300">
            🛥️ <strong className="text-white">5 Skonare</strong> till sjöss
          </span>
          <span className="rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 text-slate-300">
            🚢 <strong className="text-white">2 Galeoner</strong> under kölsträckning
          </span>
        </div>

        {/* Live Shipped Vessel Ticker */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-6 inline-flex items-center gap-3 rounded-full border border-cyan-500/30 bg-cyan-950/30 px-5 py-2 text-xs text-cyan-200 backdrop-blur-md shadow-inner"
        >
          <Ship className="h-4 w-4 text-cyan-400 animate-bounce" />
          <span className="font-semibold text-white">Sjösatta skepp:</span>
          <span>&quot;Isbrytaren KubeSverige&quot; satte precis segel • &quot;Kustbåten Borealis&quot; redo för kuling</span>
        </motion.div>
      </section>

      {/* The Metaphor: How the Shipyard Works */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-2">
            Hur Varvet Fungerar
          </h2>
          <p className="text-2xl sm:text-3xl font-extrabold text-white">
            Från anonym i Discord till skeppsbyggare
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0c121e]/90 to-[#070b12] p-8 shadow-sm space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Anchor className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">1. Lägg till dina verktyg</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Logga in med Discord på 10 sekunder. Välj dina teknikområden (Rust, Next.js, Figma) 
              och slå på &quot;Öppen för samarbete&quot;. Dina roller synkas direkt i Discordservrarna.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0c121e]/90 to-[#070b12] p-8 shadow-sm space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">2. Mönstra på en besättning</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Kör <span className="font-mono text-cyan-300">/hitta rust design</span> direkt i chatten 
              eller bläddra i Varvskatalogen. Hitta lagkamrater med kompletterande färdigheter 
              inför höstens hackathons.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0c121e]/90 to-[#070b12] p-8 shadow-sm space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-white">3. Sätt segel (Skeppa!)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ett skepp är ett projekt. När koden är färdig och levererad lanseras båten och sätter 
              segel ut över oceanen. Få märket &quot;Sjöduglig&quot; genom att länka tillbaka till nätverket.
            </p>
          </div>
        </div>

        {/* Interactive Vessel Blueprint Showcase (State-of-the-Art Frontend Craft) */}
        <div className="mt-12 rounded-3xl border border-cyan-500/30 bg-gradient-to-b from-[#091524] to-[#040a12] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-cyan-400 font-bold">
                Interaktiv Varvsritning
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                Så här ser ditt projekt ut i varvet
              </h3>
              <p className="text-xs text-slate-300 font-sans mt-1">
                Varje projekt tilldelas en skeppsklass, lastmanifest (teknikstack) och bemanningsstationer.
              </p>
            </div>
            <Link
              href="/profil/installningar"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 font-mono text-xs font-bold text-slate-950 transition-colors btn-tactile"
            >
              <span>Bygg ditt skepp i Studion</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <VesselBlueprint
            vessel={{
              id: "showcase-schooner",
              type: "schooner",
              name: "Kustbåten Borealis (Exempel)",
              description: "Öppen AI-agent för svensk lagtolkning och myndighetsdata. Byggs i gemensamt team.",
              hullDesignation: "SKONARE-02",
              status: "building",
              cargo: ["Next.js 15", "PyTorch", "Tailwind CSS", "FastAPI", "VectorDB"],
              crewStationLead: "Erik (Skeppare)",
              crewRolesNeeded: ["Rorsman (Frontend UI)", "Maskinist (LLM Pipeline)"],
              crewCount: 3,
            }}
          />
        </div>
      </section>

      {/* Featured Builders in the Harbor */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
              Besättning i Varvet
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Byggare redo för samarbete
            </h3>
          </div>

          <Link
            href="/medlemmar"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <span>Se alla {members.length} medlemmar</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {members.slice(0, 3).map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0c121e] p-6 shadow-md flex flex-col justify-between hover:border-cyan-500/40 transition-all"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="relative">
                    <img
                      src={member.discordAvatar}
                      alt={member.displayName}
                      className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-700"
                    />
                    {member.isOpenForCollaboration && (
                      <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-[#0c121e]" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">
                      {member.displayName}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono">
                      @{member.discordUsername} • {member.location}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed mb-3">
                  {member.headline}
                </p>

                {member.activeVessel && (
                  <div className="mb-4 rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-2.5 text-xs text-cyan-200">
                    <p className="font-semibold text-white text-xs truncate">
                      ⛵ {member.activeVessel.name}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {member.skills.slice(0, 4).map((s) => (
                    <span
                      key={s}
                      className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300 border border-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <Link
                  href={`/u/${member.discordUsername}`}
                  className="font-semibold text-emerald-400 hover:text-emerald-300"
                >
                  Visa profil &rarr;
                </Link>

                <a
                  href={`https://discord.com/users/${member.discordUserId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white"
                >
                  <MessageSquare className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}

          {/* Invitation Berth 1: Join as Builder */}
          <div className="rounded-2xl border border-dashed border-emerald-500/30 bg-gradient-to-b from-emerald-950/15 via-[#0c121e]/40 to-[#070b12] p-6 shadow-sm flex flex-col justify-between hover:border-emerald-500/50 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Anchor className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  Ledig båtplats
                </span>
              </div>
              <h4 className="font-bold text-white text-base mb-1">
                Mönstra på som byggare
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Varvet väntar på din båt. Skapa din profil på 15 sekunder via Discord och synliggör dina tekniska färdigheter.
              </p>
              <div className="space-y-1 text-[11px] text-emerald-300/90 mb-4">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Strikt opt-in (full GDPR-kontroll)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Sökbar i Discord med /hitta</span>
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-500 text-[11px]">Gratis för alla</span>
              <Link
                href="/profil/installningar"
                className="font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <span>Skapa profil</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Invitation Berth 2: Hackathon Crew Callout */}
          <div className="rounded-2xl border border-dashed border-cyan-500/30 bg-gradient-to-b from-cyan-950/15 via-[#0c121e]/40 to-[#070b12] p-6 shadow-sm flex flex-col justify-between hover:border-cyan-500/50 transition-all">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                  Hackathon-sökes
                </span>
              </div>
              <h4 className="font-bold text-white text-base mb-1">
                Sök besättning till lag
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Ska du delta i Hack for Sweden eller AI Sweden Hackathon? Hitta kompletterande utvecklare och designers i nätverket.
              </p>
              <div className="space-y-1 text-[11px] text-cyan-300/90 mb-4">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  <span>3 aktiva svenska hackathons</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Matchning mot specifika roller</span>
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-500 text-[11px]">Höst 2026</span>
              <Link
                href="/hackathons"
                className="font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Utforska lag</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Swedish Hackathons Spotlight */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
              Hackathons & Tävlingar
            </h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Hitta ditt lag till höstens hackathons
            </h3>
          </div>

          <Link
            href="/hackathons"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <span>Se hela hackathon-kalendern</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hackathons.map((h) => (
            <div
              key={h.id}
              className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-md flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                  {h.organizer}
                </span>
                <h4 className="text-lg font-bold text-white mt-1 mb-2">
                  {h.title}
                </h4>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">
                  {h.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">📅 {h.startDate}</span>
                <Link
                  href="/hackathons"
                  className="font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Sök lag &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & GDPR Firewall Banner */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900/90 via-[#0c121e] to-slate-900/90 p-8 sm:p-10 shadow-2xl backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Strikt opt-in & GDPR-brandvägg</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Dina uppgifter tillhör dig. Alltid.
            </h3>
            <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
              Inga profiler skapas automatiskt. Föreningen OpenSveriges legala medlemsregister 
              kopplas aldrig ihop med profildata. 1-klicks export och 1-klicks permanent radering.
            </p>
          </div>

          <Link
            href="/om-integritet"
            className="rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            Läs vår integritetspolicy
          </Link>
        </div>
      </section>

      {/* Discord CTA Footer Banner */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
        <div className="space-y-4">
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Redo att mönstra på?
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            Gå med i Discord, kör <span className="font-mono text-emerald-400">/profil</span> och 
            visa communityt vad du bygger på under 30 sekunder.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://discord.gg/opensverige"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 transition-all"
            >
              <MessageSquare className="h-5 w-5" />
              <span>Gå med i Discord</span>
            </a>

            <Link
              href="/medlemmar"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 px-6 py-3 text-sm font-bold text-white transition-all"
            >
              <span>Utforska Varvskatalogen</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
