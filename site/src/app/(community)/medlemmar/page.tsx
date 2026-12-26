"use client";

import { Suspense, useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconSearch,
  IconAnchor,
  IconShip,
  IconSparkles,
  IconCheck,
  IconLayoutGrid,
  IconList,
  IconX,
  IconBrandDiscord,
  IconTerminal2,
  IconArrowUpRight,
  IconArrowsExchange,
  IconCpu,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { CANONICAL_LLMS, INITIAL_MEMBERS } from "@/lib/data/community-data";
import { buildMatchProfile, computePartnerMatch } from "@/lib/matching";
import { CollaborationIntent, MemberProfile } from "@/types/member";
import { BuilderDrawer } from "@/components/vessel/builder-drawer";

function MedlemmarDirectoryContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialIntent = searchParams.get("intent") || "all";
  const initialSort = searchParams.get("sort") === "match";

  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());

  const members = hydrated ? storeMembers : INITIAL_MEMBERS;
  const currentMember = hydrated ? storeCurrentMember : INITIAL_MEMBERS[0];

  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedLlm, setSelectedLlm] = useState<string>("all");
  const [onlyOpenForCollab, setOnlyOpenForCollab] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<string>(initialIntent);
  const [viewMode, setViewMode] = useState<"grid" | "manifest">("grid");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [sortByMatch, setSortByMatch] = useState<boolean>(initialSort || true);
  const [selectedMember, setSelectedMember] = useState<MemberProfile | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName || "")) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const categories = [
    { id: "all", label: "Alla Byggare" },
    { id: "ai", label: "AI & Agenter" },
    { id: "systems", label: "Rust & System" },
    { id: "web", label: "Webb & Fullstack" },
    { id: "design", label: "Design & UX" },
    { id: "cloud", label: "Cloud & DevOps" },
  ];

  const intentOptions: { id: string; label: string }[] = [
    { id: "all", label: "Alla syften" },
    { id: "co_founder", label: "Medgrundare" },
    { id: "team", label: "Team" },
    { id: "project", label: "Projekt" },
    { id: "mentor", label: "Söker mentor" },
    { id: "mentee", label: "Mentorera" },
  ];

  const matchProfile = useMemo(
    () => buildMatchProfile(currentMember),
    [currentMember]
  );

  // Fellow builders (exclude current configurable template 'm-current' from masquerading as another builder)
  const fellowBuildersCount = useMemo(
    () =>
      members.filter((m) => m.visibility !== "hidden" && m.id !== currentMember?.id).length,
    [members, currentMember?.id]
  );

  const filteredMembers = useMemo(() => {
    const filtered = members.filter((member) => {
      if (member.visibility === "hidden") return false;
      if (member.id === currentMember?.id) return false;
      if (onlyOpenForCollab && !member.isOpenForCollaboration) return false;

      if (selectedIntent !== "all") {
        if (!member.seeking.includes(selectedIntent as CollaborationIntent)) {
          return false;
        }
      }

      if (selectedLlm !== "all") {
        const hasLlm = member.llms?.some((l) => l.toLowerCase() === selectedLlm.toLowerCase());
        if (!hasLlm) return false;
      }

      if (activeCategory !== "all") {
        const categoryMap: Record<string, string[]> = {
          ai: ["llm & ai agents", "pytorch", "computer vision"],
          systems: ["rust", "c++", "go", "c# / .net", "embedded / iot"],
          web: ["typescript", "next.js", "react", "tailwind css", "postgresql", "supabase"],
          design: ["figma", "ui/ux design", "design systems", "product design"],
          cloud: ["docker", "kubernetes", "graphql", "node.js"],
        };
        const allowed = categoryMap[activeCategory];
        if (allowed) {
          const hasCategorySkill = member.skills.some((s) => allowed.includes(s.toLowerCase()));
          if (!hasCategorySkill) return false;
        }
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = member.displayName.toLowerCase().includes(query);
        const matchesUsername = member.discordUsername.toLowerCase().includes(query);
        const matchesHeadline = member.headline.toLowerCase().includes(query);
        const matchesBio = member.bio.toLowerCase().includes(query);
        const matchesSkills = member.skills.some((s) => s.toLowerCase().includes(query));
        const matchesLlms = member.llms?.some((l) => l.toLowerCase().includes(query));
        const matchesVessel = member.activeVessel?.name.toLowerCase().includes(query);

        if (
          !matchesName &&
          !matchesUsername &&
          !matchesHeadline &&
          !matchesBio &&
          !matchesSkills &&
          !matchesLlms &&
          !matchesVessel
        ) {
          return false;
        }
      }

      return true;
    });

    const scored = filtered.map((member) => computePartnerMatch(matchProfile, member));
    if (sortByMatch) {
      scored.sort((a, b) => b.score - a.score);
    }
    return scored;
  }, [
    members,
    currentMember?.id,
    onlyOpenForCollab,
    selectedIntent,
    selectedLlm,
    searchQuery,
    activeCategory,
    matchProfile,
    sortByMatch,
  ]);

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Nordic Header */}
      <div className="mb-8 pb-6 border-b border-white/[0.06] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            <IconAnchor size={15} strokeWidth={1.75} />
            <span>OpenSverige Varvsregister</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">{fellowBuildersCount} anslutna byggare</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Varvskatalogen &amp; Besättning
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed font-sans">
            Hitta svenska utvecklare, se hur era kunskaper kompletterar varandra och mönstra på projekt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/home#matchning"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 px-4 py-2.5 text-xs font-semibold transition-all"
          >
            <IconArrowsExchange size={15} className="text-emerald-400" />
            <span>Öppna matcharen</span>
          </Link>
          <Link
            href="/profil/installningar"
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 hover:text-white px-4 py-2.5 text-xs font-semibold transition-all shadow-sm"
          >
            <IconSparkles size={15} className="text-amber-400" />
            <span>Min profil &amp; LLM:er</span>
          </Link>
        </div>
      </div>

      {/* Active User Strip */}
      {currentMember && (
        <div className="mb-6 px-4 py-2.5 rounded-2xl bg-[#080f1d] border border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>
              Matchar utifrån{" "}
              <strong className="text-white">{currentMember.displayName}</strong>:
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              {currentMember.skills.slice(0, 3).join(", ")}
            </span>
          </div>
          <Link
            href="/profil/installningar"
            className="font-mono text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Redigera min profil</span>
            <IconArrowUpRight size={12} />
          </Link>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <IconSearch
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sök byggare, tekniker, LLM eller skepp..."
              className="w-full rounded-xl bg-[#080f1d] border border-white/[0.08] pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 transition-colors shadow-inner"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white cursor-pointer"
                aria-label="Rensa"
              >
                <IconX size={14} />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] font-mono text-slate-400">
                /
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSortByMatch((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all cursor-pointer",
                sortByMatch
                  ? "bg-amber-500/15 border-amber-500/35 text-amber-300"
                  : "bg-[#080f1d] border-white/10 text-slate-400 hover:text-white"
              )}
            >
              <IconArrowsExchange size={14} />
              <span>{sortByMatch ? "Sorterat: Bäst matchning" : "Standardordning"}</span>
            </button>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-200 select-none">
              <input
                type="checkbox"
                checked={onlyOpenForCollab}
                onChange={(e) => setOnlyOpenForCollab(e.target.checked)}
                className="rounded bg-white/[0.05] border-white/10 text-emerald-500 focus:ring-0 focus:ring-offset-0"
              />
              <span>Endast tillgängliga</span>
            </label>

            <div className="h-4 w-px bg-white/[0.08]" />

            <div className="flex items-center p-0.5 rounded-lg bg-[#080f1d] border border-white/[0.06]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  viewMode === "grid"
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-500 hover:text-slate-300"
                )}
                title="Kortvy"
              >
                <IconLayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("manifest")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  viewMode === "manifest"
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-500 hover:text-slate-300"
                )}
                title="Tabellvy (Manifest)"
              >
                <IconList size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Category + Intent + LLM filter strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer",
                  activeCategory === cat.id
                    ? "bg-white/[0.1] text-white font-semibold"
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={selectedIntent}
              onChange={(e) => setSelectedIntent(e.target.value)}
              className="bg-[#080f1d] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            >
              {intentOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1.5 bg-[#080f1d] border border-white/10 rounded-lg px-2.5 py-1">
              <IconCpu size={13} className="text-sky-400" />
              <select
                value={selectedLlm}
                onChange={(e) => setSelectedLlm(e.target.value)}
                className="bg-transparent text-xs text-slate-200 focus:outline-none py-0.5"
              >
                <option value="all" className="bg-[#080f1d]">Alla LLM:er</option>
                {CANONICAL_LLMS.map((llm) => (
                  <option key={llm} value={llm} className="bg-[#080f1d]">
                    {llm}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Directory Content */}
      {filteredMembers.length > 0 ? (
        viewMode === "manifest" ? (
          <div className="overflow-x-auto rounded-2xl bg-[#080f1d] border border-white/[0.06] shadow-xl mb-12">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Byggare</th>
                  <th className="py-3 px-4 font-semibold">Match</th>
                  <th className="py-3 px-4 font-semibold">Aktivt Skepp</th>
                  <th className="py-3 px-4 font-semibold">Teknisk Rigg</th>
                  <th className="py-3 px-4 font-semibold text-center">Sjöduglig</th>
                  <th className="py-3 px-4 font-semibold text-right">Granska</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredMembers.map(({ member, score, swapSummary }) => (
                  <tr
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-9 w-9 rounded-xl object-cover ring-1 ring-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors truncate">
                              {member.displayName}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">
                            @{member.discordUsername} • {member.location}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 max-w-[220px]">
                      <span className="inline-block font-mono tabular-nums text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md mb-0.5">
                        {score}% MATCH
                      </span>
                      <p className="text-[11px] text-slate-400 truncate">{swapSummary}</p>
                    </td>

                    <td className="py-3 px-4 max-w-[200px]">
                      {member.activeVessel ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-medium text-cyan-300 truncate">
                            <IconShip size={14} className="shrink-0" />
                            <span className="truncate">{member.activeVessel.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {member.activeVessel.description}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-600 font-mono text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {member.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded px-1.5 py-0.5 text-[11px] text-slate-300 bg-white/[0.04]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {member.hasVerifiedBacklink ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 font-mono">
                          <IconCheck size={13} />
                          <span>Intygad</span>
                        </span>
                      ) : (
                        <span className="text-slate-600 font-mono text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400 group-hover:text-white font-medium transition-colors">
                        <span>Öppna</span>
                        <IconArrowUpRight size={13} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {filteredMembers.map(({ member, score, matchLabel, swapSummary }) => (
              <motion.div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="group relative flex flex-col justify-between rounded-2xl bg-[#080f1d] hover:bg-[#0b1426] border border-white/[0.06] hover:border-emerald-500/35 p-5 shadow-lg transition-all duration-150 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10"
                        />
                        {member.isOpenForCollaboration && (
                          <span
                            className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#080f1d]"
                            title="Öppen för samarbete"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-white text-sm group-hover:text-emerald-400 transition-colors">
                            {member.displayName}
                          </h3>
                          {member.hasVerifiedBacklink && (
                            <span title="Sjöduglig verifierad hamn">
                              <IconAnchor size={12} className="text-emerald-400" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono">
                          @{member.discordUsername} • {member.location}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono tabular-nums text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-300 shrink-0">
                      {score}% MATCH
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-3">
                    {member.headline}
                  </p>

                  {/* Match explanation strip */}
                  <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 text-[11px]">
                    <span className="font-mono text-[10px] text-emerald-400 uppercase block">
                      {matchLabel}
                    </span>
                    <span className="text-slate-300 line-clamp-2">{swapSummary}</span>
                  </div>

                  {member.activeVessel && (
                    <div className="mb-3 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-cyan-300">
                        <IconShip size={13} />
                        <span className="truncate">{member.activeVessel.name}</span>
                      </div>
                    </div>
                  )}

                  {member.llms && member.llms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {member.llms.map((llm) => (
                        <span
                          key={llm}
                          className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/25 text-[10px] font-mono text-sky-300 font-medium"
                        >
                          {llm}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {member.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[11px] text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.05] flex items-center justify-between text-xs text-slate-500 group-hover:text-slate-300 transition-colors">
                  <span className="text-[11px] inline-flex items-center gap-1.5">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        member.isOpenForCollaboration ? "bg-emerald-400" : "bg-slate-500"
                      )}
                    />
                    <span>{member.isOpenForCollaboration ? "Öppen för samarbete" : "Bygger i docka"}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                    <span>Granska</span>
                    <IconArrowUpRight size={12} />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <div className="rounded-2xl bg-[#080f1d] border border-white/[0.06] shadow-xl p-12 text-center my-8">
          <IconAnchor size={36} className="text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">Inga byggare matchade sökningen</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Testa att rensa sökordet eller bocka ur &quot;Endast tillgängliga&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedLlm("all");
              setSelectedIntent("all");
              setOnlyOpenForCollab(false);
              setActiveCategory("all");
            }}
            className="mt-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            Återställ filter
          </button>
        </div>
      )}

      {/* Discord Bridge Footer */}
      <div className="rounded-2xl bg-[#070d19] border border-white/[0.06] shadow-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <IconTerminal2 size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              Sök direkt i Discord med snabbkommando
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Skriv <code className="text-emerald-400 font-mono">/hitta &lt;teknik&gt;</code> i valfri kanal för att hitta lagkamrater utan att lämna chatten.
            </p>
          </div>
        </div>

        <a
          href="https://discord.gg/opensverige"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap"
        >
          <IconBrandDiscord size={15} />
          <span>Gå med i Discord</span>
          <IconArrowUpRight size={13} className="text-slate-500" />
        </a>
      </div>

      <BuilderDrawer
        member={selectedMember}
        isOpen={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
}

export default function MedlemmarDirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-16 px-4 text-center text-xs font-mono text-slate-400">
          Laddar varvskatalogen...
        </div>
      }
    >
      <MedlemmarDirectoryContent />
    </Suspense>
  );
}
