"use client";

import { Suspense, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSearch,
  IconPlus,
  IconCpu,
  IconAnchor,
  IconBriefcase,
  IconCoins,
  IconUsers,
  IconX,
  IconBrandDiscord,
  IconArrowUpRight,
  IconClock,
  IconCode,
  IconPalette,
  IconShieldCheck,
  IconCopy,
  IconArrowsSort,
} from "@tabler/icons-react";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import {
  CANONICAL_LLMS,
  CANONICAL_SKILLS,
  INITIAL_MEMBERS,
  INITIAL_MISSIONS,
} from "@/lib/data/community-data";
import { buildMatchProfile, computeMissionMatch } from "@/lib/matching";
import {
  MissionListing,
  MissionCategory,
  MissionType,
  MissionCompensation,
} from "@/types/member";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";

function UppdragMarketplaceContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialLlm = searchParams.get("llm") || "all";
  const initialCategory = searchParams.get("category") || "all";
  const initialType = searchParams.get("type") || "all";

  const hydrated = useHasHydrated();
  const storeMissions = useCommunityStore((state) => state.missions);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());
  const createMission = useCommunityStore((state) => state.createMission);
  const applyToMission = useCommunityStore((state) => state.applyToMission);

  const missions = hydrated ? storeMissions : INITIAL_MISSIONS;
  const currentMember = hydrated ? storeCurrentMember : INITIAL_MEMBERS[0];

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedLlm, setSelectedLlm] = useState<string>(initialLlm);
  const [selectedSkill, setSelectedSkill] = useState<string>("all");
  const [selectedCompensation, setSelectedCompensation] = useState<string>("all");
  const [sortByMatch, setSortByMatch] = useState<boolean>(true);

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [applyingMission, setApplyingMission] = useState<MissionListing | null>(null);
  const [applicationNote, setApplicationNote] = useState("");

  // New Mission Form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<MissionCategory>("ai_agents");
  const [newType, setNewType] = useState<MissionType>("request");
  const [newDescription, setNewDescription] = useState("");
  const [newSkills, setNewSkills] = useState<string[]>(["Rust", "TypeScript"]);
  const [newTargetLlms, setNewTargetLlms] = useState<string[]>(["DeepSeek-V4.1"]);
  const [newCompensation, setNewCompensation] = useState<MissionCompensation>("bounty");
  const [newCompensationDetails, setNewCompensationDetails] = useState("Fast arvode");

  const matchProfile = useMemo(
    () => buildMatchProfile(currentMember),
    [currentMember]
  );

  // Filtered & match-scored Missions
  const filteredMissions = useMemo(() => {
    const filtered = missions.filter((mission) => {
      if (selectedCategory !== "all" && mission.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== "all" && mission.type !== selectedType) {
        return false;
      }
      if (selectedCompensation !== "all" && mission.compensation !== selectedCompensation) {
        return false;
      }
      if (selectedLlm !== "all") {
        const hasLlm = mission.targetLlms.some(
          (l) => l.toLowerCase() === selectedLlm.toLowerCase()
        );
        if (!hasLlm) return false;
      }
      if (selectedSkill !== "all") {
        const hasSkill = mission.requiredSkills.some(
          (s) => s.toLowerCase() === selectedSkill.toLowerCase()
        );
        if (!hasSkill) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = mission.title.toLowerCase().includes(q);
        const matchesDesc = mission.description.toLowerCase().includes(q);
        const matchesAuthor = mission.authorName.toLowerCase().includes(q);
        const matchesSkill = mission.requiredSkills.some((s) => s.toLowerCase().includes(q));
        const matchesLlm = mission.targetLlms.some((l) => l.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesAuthor && !matchesSkill && !matchesLlm) {
          return false;
        }
      }
      return true;
    });

    const scored = filtered.map((mission) => computeMissionMatch(matchProfile, mission));
    if (sortByMatch) {
      scored.sort((a, b) => b.score - a.score);
    }
    return scored;
  }, [
    missions,
    selectedCategory,
    selectedType,
    selectedCompensation,
    selectedLlm,
    selectedSkill,
    searchQuery,
    matchProfile,
    sortByMatch,
  ]);

  const categories = [
    { id: "all", label: "Alla", Icon: IconBriefcase, count: missions.length },
    {
      id: "ai_agents",
      label: "AI & Agenter",
      Icon: IconCpu,
      count: missions.filter((m) => m.category === "ai_agents").length,
    },
    {
      id: "development",
      label: "Utveckling",
      Icon: IconCode,
      count: missions.filter((m) => m.category === "development").length,
    },
    {
      id: "design",
      label: "Design & UX",
      Icon: IconPalette,
      count: missions.filter((m) => m.category === "design").length,
    },
    {
      id: "co_founder",
      label: "Medgrundare",
      Icon: IconUsers,
      count: missions.filter((m) => m.category === "co_founder").length,
    },
    {
      id: "code_review",
      label: "Kodgranskning",
      Icon: IconShieldCheck,
      count: missions.filter((m) => m.category === "code_review").length,
    },
  ];

  const handleCreateMissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) {
      toast.error("Vänligen fyll i titel och beskrivning.");
      return;
    }

    createMission({
      title: newTitle.trim(),
      description: newDescription.trim(),
      category: newCategory,
      type: newType,
      requiredSkills: newSkills,
      targetLlms: newTargetLlms,
      compensation: newCompensation,
      compensationDetails: newCompensationDetails.trim(),
      authorId: currentMember?.id || "m-current",
      authorName: currentMember?.displayName || "Skeppare",
      authorDiscord: currentMember?.discordUsername || "skeppare",
      authorAvatar:
        currentMember?.discordAvatar ||
        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230B1726'/><text x='60' y='73' font-family='sans-serif' font-size='42' font-weight='bold' fill='%2334D399' text-anchor='middle'>SK</text></svg>",
      vesselName: currentMember?.activeVessel?.name,
    });

    toast.success("Efterlysningen har publicerats på marknaden!", {
      description: "Andra utvecklare på varvet kan nu se och mönstra på uppdraget.",
    });

    setShowCreateModal(false);
    setNewTitle("");
    setNewDescription("");
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingMission) return;

    applyToMission(applyingMission.id, currentMember?.displayName || "Skeppare");
    toast.success("Mönstring registrerad!", {
      description: `Du har anmält intresse för "${applyingMission.title}". Kontakta @${applyingMission.authorDiscord} på Discord.`,
    });
    setApplyingMission(null);
    setApplicationNote("");
  };

  const copyDiscordToClipboard = (discord: string) => {
    navigator.clipboard.writeText(discord);
    toast.success(`Kopierade Discord-tagg: @${discord}`);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedType("all");
    setSelectedLlm("all");
    setSelectedSkill("all");
    setSelectedCompensation("all");
    setSearchQuery("");
  };

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedType !== "all" ||
    selectedLlm !== "all" ||
    selectedSkill !== "all" ||
    selectedCompensation !== "all" ||
    Boolean(searchQuery);

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-slate-100">
      {/* Editorial Header */}
      <div className="mb-8 pb-6 border-b border-white/[0.06] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            <IconBriefcase size={15} strokeWidth={1.75} />
            <span>Marknaden • Efterlysningar &amp; Uppdrag</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">OpenSverige Varvet</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Projektuppdrag &amp; Efterlysningar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl font-sans leading-relaxed">
            Hitta kompetens till ditt skepp, erbjud dina tjänster eller mönstra på som medgrundare.
            Filtrera efter stack, LLM-modeller och ersättning.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="group inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-5 py-3 shadow-xl shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap btn-tactile shrink-0"
        >
          <IconPlus size={16} className="group-hover:rotate-90 transition-transform" />
          <span>Lägg in uppdrag / efterlysning</span>
        </button>
      </div>

      {/* Streamlined Filter Workbench */}
      <div className="space-y-4 mb-8">
        {/* Search Bar + Type Pill Segment */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1">
            <IconSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sök titel, teknik eller LLM ('DeepSeek-V4.1', 'Rust', 'Claude Opus 5.6', 'Next.js 16')..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#080f1d] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                aria-label="Rensa sökning"
              >
                <IconX size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center p-1 rounded-2xl bg-[#080f1d] border border-white/10 shrink-0 overflow-x-auto">
            {[
              { id: "all", label: "Alla typer" },
              { id: "request", label: "Efterlysningar" },
              { id: "offer", label: "Erbjudanden" },
              { id: "team_search", label: "Medgrundare" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedType(item.id)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-xl font-medium transition-all whitespace-nowrap cursor-pointer",
                  selectedType === item.id
                    ? "bg-white/[0.1] text-white shadow-sm font-semibold"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Pills (Tabler SVG icons, zero emojis) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.Icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all border cursor-pointer",
                  selectedCategory === cat.id
                    ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold shadow-sm"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.06]"
                )}
              >
                <Icon size={14} />
                <span>{cat.label}</span>
                <span className="font-mono text-[10px] opacity-70 tabular-nums">({cat.count})</span>
              </button>
            );
          })}
        </div>

        {/* LLM Pills + Compact Secondary Selects */}
        <div className="p-3.5 rounded-2xl bg-[#080f1d]/80 border border-white/[0.06] space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5 mr-1">
              <IconCpu size={14} className="text-sky-400" />
              <span>LLM:</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedLlm("all")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-mono transition-all border cursor-pointer",
                selectedLlm === "all"
                  ? "bg-sky-500/20 border-sky-400/50 text-sky-200 font-semibold"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200"
              )}
            >
              Alla modeller
            </button>
            {CANONICAL_LLMS.map((llm) => (
              <button
                key={llm}
                type="button"
                onClick={() => setSelectedLlm(selectedLlm === llm ? "all" : llm)}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-mono transition-all border cursor-pointer",
                  selectedLlm === llm
                    ? "bg-sky-500/25 border-sky-400 text-sky-100 font-bold"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-sky-300 hover:border-sky-500/30"
                )}
              >
                {llm}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 border-t border-white/[0.05]">
            <div className="flex items-center gap-1.5">
              <IconCoins size={14} className="text-amber-400" />
              <span>Ersättning:</span>
              <select
                value={selectedCompensation}
                onChange={(e) => setSelectedCompensation(e.target.value)}
                className="bg-[#050912] border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
              >
                <option value="all">Alla modeller</option>
                <option value="knowledge_swap">Kunskapsutbyte / Sparring</option>
                <option value="bounty">Fast arvode (Bounty)</option>
                <option value="equity">Delägarskap / Equity</option>
                <option value="open_source">Öppen Källkod</option>
                <option value="revenue_share">Revenue Share</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <IconCode size={14} className="text-emerald-400" />
              <span>Teknik:</span>
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="bg-[#050912] border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
              >
                <option value="all">Alla tekniker</option>
                {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s) => (
                  <option key={s.slug} value={s.displayName}>
                    {s.displayName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSortByMatch((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-all cursor-pointer",
                sortByMatch
                  ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
              )}
            >
              <IconArrowsSort size={13} />
              <span>{sortByMatch ? "Sorterat: Bäst match" : "Sorterat: Standard"}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-emerald-400 hover:underline text-xs ml-auto cursor-pointer"
              >
                Återställ alla filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Listing Counter */}
      <div className="flex items-center justify-between mb-4 text-xs font-mono text-slate-400">
        <span>
          Visar {filteredMissions.length} av {missions.length} uppdrag
        </span>
        <span className="text-emerald-400">Matchat mot din stack</span>
      </div>

      {/* Listing Stream */}
      <div className="space-y-3.5">
        {filteredMissions.length === 0 ? (
          <div className="py-16 text-center rounded-3xl bg-[#080f1d] border border-white/10 space-y-3">
            <IconBriefcase size={32} className="mx-auto text-slate-600" />
            <h3 className="text-base font-bold text-white">Inga uppdrag matchade dina filter</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Prova att bredda din sökning eller ta bort något av dina LLM- eller teknikfilter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-4 py-2 rounded-xl bg-white/[0.08] text-xs font-medium text-white hover:bg-white/[0.15] cursor-pointer"
            >
              Rensa alla filter
            </button>
          </div>
        ) : (
          filteredMissions.map(({ mission, score }) => {
            const isOffer = mission.type === "offer";
            const isTeam = mission.type === "team_search";

            return (
              <motion.div
                key={mission.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative rounded-3xl p-5 bg-[#080f1d]/95 border border-white/[0.08] hover:border-emerald-500/35 transition-all duration-200 shadow-xl"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1">
                        <IconClock size={12} className="text-slate-500" />
                        <span>{mission.createdAt}</span>
                      </span>

                      <span className="font-mono text-[10px] font-bold tabular-nums px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-300">
                        {score}% MATCH
                      </span>

                      <span
                        className={cn(
                          "font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border",
                          isOffer
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                            : isTeam
                            ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                            : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        )}
                      >
                        {isOffer ? "Erbjudande" : isTeam ? "Medgrundare / Team" : "Efterlysning"}
                      </span>

                      {mission.vesselName && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-300 bg-white/[0.03] border border-white/10 px-2 py-0.5 rounded-md">
                          <IconAnchor size={11} className="text-emerald-400" />
                          <span>{mission.vesselName}</span>
                        </span>
                      )}
                    </div>

                    <h2 className="font-heading text-lg sm:text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {mission.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans line-clamp-2 max-w-[75ch]">
                      {mission.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {mission.targetLlms.map((llm) => (
                        <span
                          key={llm}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/25 shadow-sm"
                        >
                          <IconCpu size={12} className="text-sky-400" />
                          <span>{llm}</span>
                        </span>
                      ))}

                      {mission.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-white/[0.04] text-slate-200 border border-white/10"
                        >
                          {skill}
                        </span>
                      ))}

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/25">
                        <IconCoins size={12} className="text-amber-400" />
                        <span>
                          {mission.compensationDetails ||
                            (mission.compensation === "knowledge_swap"
                              ? "Kunskapsutbyte"
                              : mission.compensation === "bounty"
                              ? "Bounty"
                              : mission.compensation === "equity"
                              ? "Delägarskap"
                              : mission.compensation === "revenue_share"
                              ? "Revenue Share"
                              : "Öppen Källkod")}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="flex items-center lg:flex-col lg:items-end justify-between gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/[0.06] shrink-0">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={mission.authorAvatar}
                        alt={mission.authorName}
                        className="w-9 h-9 rounded-xl border border-white/10 bg-slate-900 object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-white leading-tight">
                          {mission.authorName}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyDiscordToClipboard(mission.authorDiscord)}
                          className="font-mono text-[11px] text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <IconBrandDiscord size={12} />
                          <span>@{mission.authorDiscord}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {mission.applicantsCount} anmälda
                      </span>
                      <button
                        type="button"
                        onClick={() => setApplyingMission(mission)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap btn-tactile"
                      >
                        <span>Mönstra på / Ansök</span>
                        <IconArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Apply Modal */}
      <AnimatePresence>
        {applyingMission && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
            onClick={() => setApplyingMission(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-[#080f1d] border border-emerald-500/30 p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <button
                type="button"
                onClick={() => setApplyingMission(null)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                  MÖNSTRING &amp; ANSÖKAN
                </span>
                <h3 className="font-heading text-xl font-bold text-white">
                  Mönstra på: {applyingMission.title}
                </h3>
                <p className="text-xs text-slate-400">
                  Upplagt av <span className="text-white font-medium">{applyingMission.authorName}</span> (@{applyingMission.authorDiscord})
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2 text-xs">
                <p className="text-slate-300 leading-relaxed font-sans">{applyingMission.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {applyingMission.targetLlms.map((l) => (
                    <span
                      key={l}
                      className="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/25"
                    >
                      {l}
                    </span>
                  ))}
                  {applyingMission.requiredSkills.map((s) => (
                    <span
                      key={s}
                      className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.05] text-slate-300 border border-white/10"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#050a14] border border-emerald-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconBrandDiscord size={20} className="text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold text-white">Direktkontakt på Discord:</div>
                    <div className="font-mono text-xs text-emerald-300">@{applyingMission.authorDiscord}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyDiscordToClipboard(applyingMission.authorDiscord)}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-xs font-mono text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <IconCopy size={13} />
                  <span>Kopiera</span>
                </button>
              </div>

              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Kort hälsning eller presentation (valfritt):
                  </label>
                  <textarea
                    rows={3}
                    value={applicationNote}
                    onChange={(e) => setApplicationNote(e.target.value)}
                    placeholder="T.ex: Hej! Jag bygger med Rust och DeepSeek-V4.1 och har erfarenhet av just denna typ av inferens-optimering..."
                    className="w-full rounded-2xl bg-[#050912] border border-white/10 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setApplyingMission(null)}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer btn-tactile"
                  >
                    Registrera min mönstring
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Mission Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl bg-[#080f1d] border border-emerald-500/30 p-6 sm:p-8 shadow-2xl my-8 space-y-5"
            >
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
                  MARKNADEN FÖR BYGGARE
                </span>
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mt-1">
                  Publicera ny efterlysning eller uppdrag
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Beskriv vad du bygger, vilken hjälp du söker och vilka LLM-modeller samt tekniker du arbetar med.
                </p>
              </div>

              <form onSubmit={handleCreateMissionSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Titel på uppdraget / efterlysningen:
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="T.ex: Söker Rust-utvecklare för lokal inferens-pipeline (DeepSeek-V4.1)"
                    className="w-full rounded-2xl bg-[#050912] border border-white/10 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Kategori:</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as MissionCategory)}
                      className="w-full rounded-xl bg-[#050912] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="ai_agents">AI &amp; Agenter</option>
                      <option value="development">Utveckling</option>
                      <option value="design">Design &amp; UI/UX</option>
                      <option value="co_founder">Medgrundare</option>
                      <option value="code_review">Kodgranskning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Typ av inlägg:</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as MissionType)}
                      className="w-full rounded-xl bg-[#050912] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="request">Efterlysning (Jag söker hjälp/kompetens)</option>
                      <option value="offer">Erbjudande (Jag erbjuder min kompetens)</option>
                      <option value="team_search">Team &amp; Medgrundarsökning</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Beskrivning av projektet &amp; vad som behövs göras:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Beskriv målet, nuvarande arkitektur, vad som förväntas och vilken typ av samarbete du söker..."
                    className="w-full rounded-2xl bg-[#050912] border border-white/10 p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <IconCpu size={14} className="text-sky-400" />
                    <span>Vilka LLM:er &amp; AI-modeller används i projektet?</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CANONICAL_LLMS.map((llm) => {
                      const isSelected = newTargetLlms.includes(llm);
                      return (
                        <button
                          key={llm}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setNewTargetLlms(newTargetLlms.filter((l) => l !== llm));
                            } else {
                              setNewTargetLlms([...newTargetLlms, llm]);
                            }
                          }}
                          className={cn(
                            "font-mono text-xs px-2.5 py-1 rounded-xl transition-all border cursor-pointer",
                            isSelected
                              ? "bg-sky-500/25 border-sky-400 text-sky-100 font-bold shadow-sm"
                              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                          )}
                        >
                          {isSelected && "✓ "}
                          {llm}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <IconCode size={14} className="text-emerald-400" />
                    <span>Relevanta tekniker &amp; verktyg:</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((skill) => {
                      const isSelected = newSkills.includes(skill.displayName);
                      return (
                        <button
                          key={skill.slug}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setNewSkills(newSkills.filter((s) => s !== skill.displayName));
                            } else {
                              setNewSkills([...newSkills, skill.displayName]);
                            }
                          }}
                          className={cn(
                            "font-mono text-xs px-2.5 py-1 rounded-xl transition-all border cursor-pointer",
                            isSelected
                              ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 font-bold shadow-sm"
                              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                          )}
                        >
                          {isSelected && "✓ "}
                          {skill.displayName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Ersättningsmodell:</label>
                    <select
                      value={newCompensation}
                      onChange={(e) => setNewCompensation(e.target.value as MissionCompensation)}
                      className="w-full rounded-xl bg-[#050912] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                    >
                      <option value="knowledge_swap">Kunskapsutbyte / Sparring</option>
                      <option value="bounty">Fast arvode / Bounty</option>
                      <option value="equity">Delägarskap / Medgrundare</option>
                      <option value="open_source">Öppen Källkod (Ideellt)</option>
                      <option value="revenue_share">Revenue Share</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Ersättningsdetalj (t.ex. summa eller villkor):
                    </label>
                    <input
                      type="text"
                      value={newCompensationDetails}
                      onChange={(e) => setNewCompensationDetails(e.target.value)}
                      placeholder="T.ex: 10 000 SEK eller 20% delägarskap"
                      className="w-full rounded-xl bg-[#050912] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer btn-tactile"
                  >
                    Publicera på marknaden
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function UppdragPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-16 px-4 text-center text-xs font-mono text-slate-400">
          Laddar marknaden...
        </div>
      }
    >
      <UppdragMarketplaceContent />
    </Suspense>
  );
}
