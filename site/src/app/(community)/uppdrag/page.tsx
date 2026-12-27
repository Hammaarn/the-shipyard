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

  const missions = useMemo(() => (hydrated ? storeMissions : []), [hydrated, storeMissions]);
  const currentMember = hydrated ? storeCurrentMember : undefined;

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedLlm, setSelectedLlm] = useState<string>(initialLlm);
  const [selectedSkill, setSelectedSkill] = useState<string>("all");
  const [selectedCompensation, setSelectedCompensation] = useState<string>("all");
  const [sortByMatch, setSortByMatch] = useState<boolean>(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [applyingMission, setApplyingMission] = useState<MissionListing | null>(null);
  const [applicationNote, setApplicationNote] = useState("");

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

  const filteredMissions = useMemo(() => {
    const filtered = missions.filter((mission) => {
      if (selectedCategory !== "all" && mission.category !== selectedCategory) return false;
      if (selectedType !== "all" && mission.type !== selectedType) return false;
      if (selectedCompensation !== "all" && mission.compensation !== selectedCompensation) return false;
      if (selectedLlm !== "all") {
        const hasLlm = mission.targetLlms.some((l) => l.toLowerCase() === selectedLlm.toLowerCase());
        if (!hasLlm) return false;
      }
      if (selectedSkill !== "all") {
        const hasSkill = mission.requiredSkills.some((s) => s.toLowerCase() === selectedSkill.toLowerCase());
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
    { id: "ai_agents", label: "AI & Agenter", Icon: IconCpu, count: missions.filter((m) => m.category === "ai_agents").length },
    { id: "development", label: "Utveckling", Icon: IconCode, count: missions.filter((m) => m.category === "development").length },
    { id: "design", label: "Design & UX", Icon: IconPalette, count: missions.filter((m) => m.category === "design").length },
    { id: "co_founder", label: "Medgrundare", Icon: IconUsers, count: missions.filter((m) => m.category === "co_founder").length },
    { id: "code_review", label: "Kodgranskning", Icon: IconShieldCheck, count: missions.filter((m) => m.category === "code_review").length },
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
      authorId: currentMember?.id || "anon-skipper",
      authorName: currentMember?.displayName || "Skeppare",
      authorDiscord: currentMember?.discordUsername || "skeppare",
      authorAvatar:
        currentMember?.discordAvatar ||
        "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='18' fill='%23151515'/><text x='60' y='73' font-family='sans-serif' font-size='42' font-weight='bold' fill='%23ffffff' text-anchor='middle'>SK</text></svg>",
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
    <div className="py-10 px-[var(--gut,20px)] text-[#0f2331]">
      {/* OpenSverige Editorial Header */}
      <div className="mb-8 pb-6 border-b border-[#d7d5ca] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#b3381c] mb-2">
            <IconBriefcase size={14} strokeWidth={1.75} />
            <span>Marknaden · Efterlysningar &amp; Uppdrag</span>
            <span className="text-[#d7d5ca]">·</span>
            <span className="text-[#4d5c66]">OpenSverige Varvet</span>
          </div>
          <h1 className="font-sans text-[clamp(30px,5.5vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#0f2331]">
            Projektuppdrag &amp;{" "}
            <em className="font-display italic font-normal text-[#b3381c]">
              Efterlysningar
            </em>
          </h1>
          <p className="text-[16px] sm:text-[17.5px] text-[#4d5c66] mt-2.5 max-w-[56ch] leading-[1.5]">
            Hitta kompetens till ditt skepp, byt erfarenheter eller mönstra på som medgrundare. Filtrera efter stack, LLM-modeller och samarbetsform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="group inline-flex items-center gap-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs px-5 py-3 transition-colors cursor-pointer whitespace-nowrap btn-tactile shrink-0"
        >
          <IconPlus size={16} className="group-hover:rotate-90 transition-transform" />
          <span>Lägg in uppdrag / efterlysning</span>
        </button>
      </div>

      {/* Filter Workbench */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="relative flex-1">
            <IconSearch size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6c7982]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sök titel, teknik eller LLM ('DeepSeek-V4.1', 'Rust', 'Claude Opus 5.6', 'Next.js 16')..."
              className="w-full pl-10 pr-9 py-2.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-sm text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6c7982] hover:text-[#0f2331] cursor-pointer"
                aria-label="Rensa sökning"
              >
                <IconX size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center p-1 rounded-full bg-[#eeebe2] border border-[#d7d5ca] shrink-0 overflow-x-auto">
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
                  "px-3.5 py-1.5 text-xs rounded-full font-semibold transition-colors whitespace-nowrap cursor-pointer",
                  selectedType === item.id
                    ? "bg-[#0f2331] text-white"
                    : "text-[#4d5c66] hover:text-[#0f2331]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.Icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border cursor-pointer",
                  selectedCategory === cat.id
                    ? "bg-[#f7e5df] border-[#b3381c]/50 text-[#b3381c]"
                    : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
        <div className="p-4 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#6c7982] flex items-center gap-1.5 mr-1">
              <IconCpu size={14} className="text-[#b3381c]" />
              <span>LLM:</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedLlm("all")}
              className={cn(
                "px-2.5 py-1 rounded-[3px] text-xs font-mono transition-colors border cursor-pointer",
                selectedLlm === "all"
                  ? "bg-[#0f2331] border-[#0f2331] text-white"
                  : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
                  "px-2.5 py-1 rounded-[3px] text-xs font-mono transition-colors border cursor-pointer",
                  selectedLlm === llm
                    ? "bg-[#5865F2] border-[#5865F2] text-white"
                    : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                )}
              >
                {llm}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#4d5c66] pt-3 border-t border-[#d7d5ca]">
            <div className="flex items-center gap-1.5">
              <IconCoins size={14} className="text-[#b3381c]" />
              <span>Ersättning:</span>
              <select
                value={selectedCompensation}
                onChange={(e) => setSelectedCompensation(e.target.value)}
                className="bg-[#f6f4ed] border border-[#d7d5ca] rounded-[4px] px-2.5 py-1 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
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
              <IconCode size={14} className="text-[#0f2331]" />
              <span>Teknik:</span>
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="bg-[#f6f4ed] border border-[#d7d5ca] rounded-[4px] px-2.5 py-1 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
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
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[11px] transition-colors cursor-pointer",
                sortByMatch
                  ? "bg-[#0f2331] border-[#0f2331] text-white"
                  : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331]"
              )}
            >
              <IconArrowsSort size={13} />
              <span>{sortByMatch ? "Sorterat: Bäst match" : "Sorterat: Standard"}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#b3381c] hover:underline font-medium text-xs ml-auto cursor-pointer"
              >
                Återställ alla filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Listing Counter */}
      <div className="flex items-center justify-between mb-4 text-xs font-mono text-[#6c7982]">
        <span>
          Visar <b className="text-[#0f2331] font-medium">{filteredMissions.length}</b> av {missions.length} uppdrag
        </span>
        <span className="text-[#b3381c]">Matchat mot din stack</span>
      </div>

      {/* Listing Stream */}
      <div className="space-y-3.5">
        {filteredMissions.length === 0 ? (
          <div className="py-16 text-center rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] space-y-3">
            <IconBriefcase size={32} className="mx-auto text-[#6c7982]" />
            <h3 className="text-base font-bold text-[#0f2331]">
              {missions.length === 0
                ? "Inga uppdrag upplagda ännu"
                : "Inga uppdrag matchade dina filter"}
            </h3>
            <p className="text-xs text-[#4d5c66] max-w-sm mx-auto">
              {missions.length === 0
                ? "Varvet är fritt från fejkdata — bli först att lägga in en efterlysning eller ett kunskapsutbyte."
                : "Prova att bredda din sökning eller ta bort något av dina LLM- eller teknikfilter."}
            </p>
            {missions.length === 0 ? (
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="mt-2 px-4 py-2 rounded-full bg-[#b3381c] text-xs font-bold text-white hover:bg-[#992d14] cursor-pointer"
              >
                + Lägg in första uppdraget
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-4 py-2 rounded-full bg-[#0f2331] text-xs font-bold text-white hover:bg-[#b3381c] cursor-pointer"
              >
                Rensa alla filter
              </button>
            )}
          </div>
        ) : (
          filteredMissions.map(({ mission, score }) => {
            const isOffer = mission.type === "offer";
            const isTeam = mission.type === "team_search";

            return (
              <motion.div
                key={mission.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative rounded-[5px] p-5 bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] transition-all duration-150 hover:shadow-[0_18px_40px_-18px_rgba(20,8,4,0.2)]"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-[11px] text-[#6c7982] flex items-center gap-1">
                        <IconClock size={12} />
                        <span>{mission.createdAt}</span>
                      </span>

                      <span className="font-mono text-[10.5px] font-medium tabular-nums px-2 py-0.5 rounded-[2px] bg-[#0f2331] text-white">
                        {score}% MATCH
                      </span>

                      <span
                        className={cn(
                          "font-mono text-[10px] uppercase tracking-[0.09em] font-medium px-2 py-0.5 rounded-[2px]",
                          isOffer
                            ? "bg-[#dcefe2] text-[#1f6b53]"
                            : isTeam
                            ? "bg-[#f7e5df] text-[#b3381c]"
                            : "bg-[#eeebe2] text-[#0f2331] border border-[#d7d5ca]"
                        )}
                      >
                        {isOffer ? "Erbjudande" : isTeam ? "Medgrundare / Team" : "Efterlysning"}
                      </span>

                      {mission.vesselName && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#4d5c66] bg-[#f6f4ed] border border-[#d7d5ca] px-2 py-0.5 rounded-[2px]">
                          <IconAnchor size={11} className="text-[#b3381c]" />
                          <span>{mission.vesselName}</span>
                        </span>
                      )}
                    </div>

                    <h2 className="font-sans text-[19px] sm:text-[21px] font-bold tracking-[-0.025em] text-[#0f2331] group-hover:text-[#b3381c] transition-colors">
                      {mission.title}
                    </h2>

                    <p className="text-[14px] text-[#4d5c66] leading-relaxed font-sans line-clamp-2 max-w-[70ch]">
                      {mission.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {mission.targetLlms.map((llm) => (
                        <span
                          key={llm}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-[3px] bg-[#f7e5df] text-[#b3381c]"
                        >
                          <IconCpu size={12} />
                          <span>{llm}</span>
                        </span>
                      ))}

                      {mission.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="font-mono text-[11px] px-2.5 py-0.5 rounded-[3px] bg-[#eeebe2] text-[#0f2331] border border-[#d7d5ca]"
                        >
                          {skill}
                        </span>
                      ))}

                      <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-0.5 rounded-[3px] bg-[#ffffff] text-[#4d5c66] border border-[#d7d5ca]">
                        <IconCoins size={12} className="text-[#b3381c]" />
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
                  <div className="flex items-center lg:flex-col lg:items-end justify-between gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#d7d5ca] shrink-0">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={mission.authorAvatar}
                        alt={mission.authorName}
                        className="w-9 h-9 rounded-[4px] border border-[#d7d5ca] bg-[#0f2331] object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-[#0f2331] leading-tight">
                          {mission.authorName}
                        </div>
                        <button
                          type="button"
                          onClick={() => copyDiscordToClipboard(mission.authorDiscord)}
                          className="font-mono text-[11px] text-[#4d5c66] hover:text-[#b3381c] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <IconBrandDiscord size={12} className="text-[#5865F2]" />
                          <span>@{mission.authorDiscord}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10.5px] text-[#6c7982] tabular-nums">
                        {mission.applicantsCount} anmälda
                      </span>
                      <button
                        type="button"
                        onClick={() => setApplyingMission(mission)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap btn-tactile"
                      >
                        <span>Mönstra på</span>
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2331]/55 backdrop-blur-sm"
            onClick={() => setApplyingMission(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 sm:p-8 shadow-[0_24px_56px_-18px_rgba(20,8,4,0.35)] space-y-5 text-[#0f2331]"
            >
              <button
                type="button"
                onClick={() => setApplyingMission(null)}
                className="absolute top-5 right-5 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div className="space-y-1">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#b3381c]">
                  MÖNSTRING &amp; ANSÖKAN
                </span>
                <h3 className="font-sans text-xl font-bold text-[#0f2331]">
                  Mönstra på: {applyingMission.title}
                </h3>
                <p className="text-xs text-[#4d5c66]">
                  Upplagt av <span className="text-[#0f2331] font-semibold">{applyingMission.authorName}</span> (@{applyingMission.authorDiscord})
                </p>
              </div>

              <div className="p-4 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] space-y-2.5 text-xs">
                <p className="text-[#23333f] leading-relaxed">{applyingMission.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {applyingMission.targetLlms.map((l) => (
                    <span
                      key={l}
                      className="font-mono text-[10.5px] px-2 py-0.5 rounded-[2px] bg-[#f7e5df] text-[#b3381c]"
                    >
                      {l}
                    </span>
                  ))}
                  {applyingMission.requiredSkills.map((s) => (
                    <span
                      key={s}
                      className="font-mono text-[10.5px] px-2 py-0.5 rounded-[2px] bg-[#eeebe2] text-[#0f2331] border border-[#d7d5ca]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-[5px] bg-[#0f2331] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <IconBrandDiscord size={20} className="text-[#5865F2]" />
                  <div>
                    <div className="text-xs font-bold text-white">Direktkontakt på Discord:</div>
                    <div className="font-mono text-xs text-[#a09a92]">@{applyingMission.authorDiscord}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyDiscordToClipboard(applyingMission.authorDiscord)}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <IconCopy size={13} />
                  <span>Kopiera</span>
                </button>
              </div>

              <form onSubmit={handleApplySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1.5">
                    Kort hälsning eller presentation (valfritt):
                  </label>
                  <textarea
                    rows={3}
                    value={applicationNote}
                    onChange={(e) => setApplicationNote(e.target.value)}
                    placeholder="T.ex: Hej! Jag bygger med Rust och DeepSeek-V4.1 och har erfarenhet av just denna typ av inferens-optimering..."
                    className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] p-3 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setApplyingMission(null)}
                    className="px-4 py-2 rounded-full border border-[#d7d5ca] text-xs font-semibold text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs transition-colors cursor-pointer btn-tactile"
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2331]/55 backdrop-blur-sm overflow-y-auto"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 sm:p-8 shadow-[0_24px_56px_-18px_rgba(20,8,4,0.35)] my-8 space-y-5 text-[#0f2331]"
            >
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="absolute top-5 right-5 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#b3381c]">
                  MARKNADEN FÖR BYGGARE
                </span>
                <h3 className="font-sans text-xl sm:text-2xl font-bold text-[#0f2331] mt-1">
                  Publicera ny efterlysning eller uppdrag
                </h3>
                <p className="text-xs text-[#4d5c66] mt-1">
                  Beskriv vad du bygger, vilken hjälp du söker och vilka LLM-modeller samt tekniker du arbetar med.
                </p>
              </div>

              <form onSubmit={handleCreateMissionSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1">
                    Titel på uppdraget / efterlysningen:
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="T.ex: Söker Rust-utvecklare för lokal inferens-pipeline (DeepSeek-V4.1)"
                    className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4d5c66] mb-1">Kategori:</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as MissionCategory)}
                      className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                    >
                      <option value="ai_agents">AI &amp; Agenter</option>
                      <option value="development">Utveckling</option>
                      <option value="design">Design &amp; UI/UX</option>
                      <option value="co_founder">Medgrundare</option>
                      <option value="code_review">Kodgranskning</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4d5c66] mb-1">Typ av inlägg:</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as MissionType)}
                      className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                    >
                      <option value="request">Efterlysning (Jag söker hjälp/kompetens)</option>
                      <option value="offer">Erbjudande (Jag erbjuder min kompetens)</option>
                      <option value="team_search">Team &amp; Medgrundarsökning</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1">
                    Beskrivning av projektet &amp; vad som behövs göras:
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="Beskriv målet, nuvarande arkitektur, vad som förväntas och vilken typ av samarbete du söker..."
                    className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] p-3.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1.5 flex items-center gap-1.5">
                    <IconCpu size={14} className="text-[#b3381c]" />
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
                            "font-mono text-xs px-2.5 py-1 rounded-[3px] transition-colors border cursor-pointer",
                            isSelected
                              ? "bg-[#5865F2] border-[#5865F2] text-white font-medium"
                              : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1.5 flex items-center gap-1.5">
                    <IconCode size={14} className="text-[#0f2331]" />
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
                            "font-mono text-xs px-2.5 py-1 rounded-[3px] transition-colors border cursor-pointer",
                            isSelected
                              ? "bg-[#0f2331] border-[#0f2331] text-white font-medium"
                              : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
                    <label className="block text-xs font-semibold text-[#4d5c66] mb-1">Ersättningsmodell:</label>
                    <select
                      value={newCompensation}
                      onChange={(e) => setNewCompensation(e.target.value as MissionCompensation)}
                      className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                    >
                      <option value="knowledge_swap">Kunskapsutbyte / Sparring</option>
                      <option value="bounty">Fast arvode / Bounty</option>
                      <option value="equity">Delägarskap / Medgrundare</option>
                      <option value="open_source">Öppen Källkod (Ideellt)</option>
                      <option value="revenue_share">Revenue Share</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4d5c66] mb-1">
                      Ersättningsdetalj (t.ex. summa eller villkor):
                    </label>
                    <input
                      type="text"
                      value={newCompensationDetails}
                      onChange={(e) => setNewCompensationDetails(e.target.value)}
                      placeholder="T.ex: 10 000 SEK eller kunskapsutbyte"
                      className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#d7d5ca]">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-full border border-[#d7d5ca] text-xs font-semibold text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] cursor-pointer"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs transition-colors cursor-pointer btn-tactile"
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
        <div className="min-h-screen py-16 px-4 text-center text-xs font-mono text-[#6c7982]">
          Laddar marknaden...
        </div>
      }
    >
      <UppdragMarketplaceContent />
    </Suspense>
  );
}
