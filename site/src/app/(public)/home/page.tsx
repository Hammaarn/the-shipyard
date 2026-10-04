"use client";

import { useState } from "react";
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
} from "@tabler/icons-react";
import dynamic from "next/dynamic";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";

// Dynamic import for WebGPU FFT Ocean Canvas (client-side only)
const FftOceanCanvas = dynamic(
  () => import("@/components/ocean/fft-ocean-canvas").then((m) => m.FftOceanCanvas),
  { ssr: false }
);

export default function HomePage() {
  const router = useRouter();
  const [heroSearch, setHeroSearch] = useState("");
  const [blueprintClass, setBlueprintClass] = useState<"sloop" | "schooner" | "galleon">("schooner");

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
      crewStationLead: "Erik (Skeppare)",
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
      cargo: ["Next.js 15", "PyTorch", "Tailwind CSS", "FastAPI", "VectorDB"],
      crewStationLead: "Erik (Skeppare)",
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
      crewStationLead: "Erik (Flaggkapten)",
      crewRolesNeeded: ["Navigatör (Distributed Systems)", "Kvartersman (DevOps)", "Segelmakare (UI/UX)"],
      crewCount: 6,
    },
  };

  return (
    <div className="relative min-h-screen bg-[#05080e] text-slate-100 overflow-x-hidden selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Real WebGPU FFT Ocean Canvas (Atmospheric Horizon) */}
      <div className="absolute inset-x-0 top-0 h-[680px] pointer-events-none z-0 overflow-hidden">
        <FftOceanCanvas className="h-full w-full" intensity={0.75} />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto flex flex-col items-center text-center">
        {/* Subtle pill header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md text-xs font-mono uppercase tracking-wider text-emerald-300 mb-6"
        >
          <IconAnchor size={14} className="text-emerald-400" />
          <span>The Shipyard • OpenSverige</span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </motion.div>

        {/* Big Editorial Title */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.08]"
        >
          Bygg ditt skepp. Hitta din besättning. Sätt segel.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed"
        >
          I Discord ser vi bara smeknamn. Varvet gör kompetenser och projekt synliga så att utvecklare, designers och AI-byggare kan kroka arm och bygga saker på riktigt.
        </motion.p>

        {/* Hero Search Bar */}
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          onSubmit={handleHeroSearch}
          className="mt-8 w-full max-w-xl"
        >
          <div className="relative flex items-center rounded-2xl bg-[#090e18]/90 border border-white/[0.08] p-1.5 shadow-2xl backdrop-blur-xl">
            <IconSearch size={18} className="text-slate-400 ml-3 mr-2 shrink-0" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Sök på teknik t.ex. 'Rust', 'PyTorch', 'Next.js' eller 'Design'..."
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none px-1"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 transition-all shrink-0 cursor-pointer shadow-md shadow-emerald-500/20"
            >
              <span>Hitta byggare</span>
              <IconArrowRight size={14} />
            </button>
          </div>
        </motion.form>

        {/* Quick Direct Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs"
        >
          <Link
            href="/profil/installningar"
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white px-4 py-2 border border-white/[0.08] transition-all"
          >
            <IconSparkles size={14} className="text-emerald-400" />
            <span>Koppla din båt (Mönstra på)</span>
          </Link>
          <Link
            href="/medlemmar"
            className="inline-flex items-center gap-2 rounded-xl bg-transparent hover:bg-white/[0.04] text-slate-400 hover:text-white px-4 py-2 transition-colors"
          >
            <span>Öppna hela varvskatalogen</span>
            <IconArrowUpRight size={14} />
          </Link>
        </motion.div>
      </section>

      {/* 3-Step Journey (Editorial, Spacious Progression) */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto border-t border-white/[0.05]">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
            HUR VARVET FUNGERAR
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight">
            Från Discord-chatt till sammansatt besättning
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Strikt opt-in. Inga profiler skapas automatiskt, och du bestämmer själv vad som syns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.04] space-y-3">
            <span className="text-2xl font-mono font-bold text-slate-600 block">01</span>
            <h3 className="text-base font-bold text-white">Mönstra på</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Logga in med Discord på 15 sekunder. Välj vilka tekniker du kan och vad du söker (team, mentor, projekt). Du får automatiska roller i Discord.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.04] space-y-3">
            <span className="text-2xl font-mono font-bold text-slate-600 block">02</span>
            <h3 className="text-base font-bold text-white">Ditt Skepp i Dockan</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Ett skepp representerar en idé eller ett repo du bygger. Ange vilken besättning du saknar (t.ex. rorsman eller frontend). Andra ser vad du skapar.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.04] space-y-3">
            <span className="text-2xl font-mono font-bold text-slate-600 block">03</span>
            <h3 className="text-base font-bold text-white">Sjösätt & Bli Sjöduglig</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              När projektet lanseras sätter ni segel. Lägg till en länk till OpenSverige för att få det officiella mässingssigillet och en kopierbar GitHub-badge.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Blueprint Showcase */}
      <section className="relative z-10 py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto border-t border-white/[0.05]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              VARVETS SKEPPSKASSER
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1.5 tracking-tight">
              Skeppstyper efter projektets skala
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Varje projekt definieras som en båtklass baserad på besättningens storlek och ambition.
            </p>
          </div>

          {/* Class Switcher */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.05] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setBlueprintClass("sloop")}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                blueprintClass === "sloop"
                  ? "bg-white/[0.08] text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ⛵ Slup (Solo)
            </button>
            <button
              type="button"
              onClick={() => setBlueprintClass("schooner")}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                blueprintClass === "schooner"
                  ? "bg-white/[0.08] text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🛥️ Skonare (Team)
            </button>
            <button
              type="button"
              onClick={() => setBlueprintClass("galleon")}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                blueprintClass === "galleon"
                  ? "bg-white/[0.08] text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              🚢 Galeon (Plattform)
            </button>
          </div>
        </div>

        {/* Live Blueprint Renderer */}
        <VesselBlueprint vessel={blueprintPresets[blueprintClass]} />
      </section>

      {/* Discrete Discord Terminal Callout Footer */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto border-t border-white/[0.05]">
        <div className="rounded-2xl bg-[#080c14] border border-white/[0.04] p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400">
              <IconTerminal2 size={16} />
              <span>DISCORD MATCHMAKING BOT</span>
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">
              Sök direkt i servern med <code className="text-emerald-400 font-mono">/hitta</code>
            </h3>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Du behöver inte ens besöka webbplatsen varje dag. Skriv <code className="text-white font-mono">/hitta rust figma</code> i valfri kanal för att hitta matchande medlemmar direkt.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://discord.gg/opensverige"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-5 py-2.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap"
            >
              <IconBrandDiscord size={16} />
              <span>Gå med i Discord</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
