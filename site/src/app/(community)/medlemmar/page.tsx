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
  IconTerminal2,
  IconArrowUpRight,
  IconArrowsExchange,
  IconCpu,
} from "@tabler/icons-react";
import { DiscordIcon } from "@/components/ui/icons";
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
        const matchesLocation = member.location.toLowerCase().includes(query);

        if (
          !matchesName &&
          !matchesUsername &&
          !matchesHeadline &&
          !matchesBio &&
          !matchesSkills &&
          !matchesLlms &&
          !matchesVessel &&
          !matchesLocation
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
    <div className="py-10 px-[var(--gut,20px)] text-[#151515]">
      {/* OpenSverige Editorial Header */}
      <div className="mb-8 pb-6 border-b border-[#e4e2dc] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#b72c07] mb-2">
            <IconAnchor size={14} strokeWidth={1.75} />
            <span>OpenSverige Varvsregister</span>
            <span className="text-[#e4e2dc]">·</span>
            <span className="text-[#5b5651]">{fellowBuildersCount} anslutna byggare</span>
          </div>
          <h1 className="font-sans text-[clamp(30px,5.5vw,48px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#151515]">
            Varvskatalogen &amp;{" "}
            <em className="font-display italic font-normal text-[#b72c07]">
              Besättning
            </em>
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17.5px] text-[#5b5651] max-w-[54ch] leading-[1.5]">
            Hitta svenska utvecklare och designers, se hur era kunskaper kompletterar varandra och mönstra på gemensamma projekt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/home#matchning"
            className="inline-flex items-center gap-2 rounded-full bg-[#151515] hover:bg-[#b72c07] text-white px-4 py-2 text-xs font-bold transition-colors btn-tactile"
          >
            <IconArrowsExchange size={15} />
            <span>Öppna matcharen</span>
          </Link>
          <Link
            href="/profil/installningar"
            className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] border border-[#e4e2dc] hover:border-[#151515] text-[#151515] px-4 py-2 text-xs font-semibold transition-colors"
          >
            <IconSparkles size={15} className="text-[#b72c07]" />
            <span>Min profil &amp; LLM:er</span>
          </Link>
        </div>
      </div>

      {/* Active User Strip */}
      {currentMember && (
        <div className="mb-6 px-4 py-3 rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#5b5651]">
            <span className="h-2 w-2 rounded-full bg-[#2a7743]" />
            <span>
              Matchar utifrån{" "}
              <strong className="text-[#151515] font-semibold">{currentMember.displayName}</strong>:
            </span>
            <span className="font-mono text-[11px] text-[#b72c07]">
              {currentMember.skills.slice(0, 3).join(", ")}
            </span>
          </div>
          <Link
            href="/profil/installningar"
            className="font-mono text-[11px] font-medium text-[#151515] hover:text-[#b72c07] underline decoration-[#e4e2dc] underline-offset-4 inline-flex items-center gap-1"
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
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#767169] pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sök byggare, stad, tekniker, LLM eller skepp..."
              className="w-full rounded-[4px] bg-[#ffffff] border border-[#e4e2dc] pl-10 pr-10 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767169] hover:text-[#151515] cursor-pointer"
                aria-label="Rensa"
              >
                <IconX size={14} />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-[2px] bg-[#f5f3ef] border border-[#e4e2dc] text-[10px] font-mono text-[#5b5651]">
                /
              </kbd>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSortByMatch((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors cursor-pointer",
                sortByMatch
                  ? "bg-[#151515] border-[#151515] text-white"
                  : "bg-[#ffffff] border-[#e4e2dc] text-[#5b5651] hover:text-[#151515]"
              )}
            >
              <IconArrowsExchange size={14} />
              <span>{sortByMatch ? "Sorterat: Bäst matchning" : "Standardordning"}</span>
            </button>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-[#5b5651] hover:text-[#151515] select-none">
              <input
                type="checkbox"
                checked={onlyOpenForCollab}
                onChange={(e) => setOnlyOpenForCollab(e.target.checked)}
                className="rounded border-[#e4e2dc] accent-[#b72c07]"
              />
              <span>Endast tillgängliga</span>
            </label>

            <div className="h-4 w-px bg-[#e4e2dc]" />

            <div className="flex items-center p-0.5 rounded-full bg-[#f5f3ef] border border-[#e4e2dc]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-full transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-[#151515] text-white"
                    : "text-[#767169] hover:text-[#151515]"
                )}
                title="Kortvy"
              >
                <IconLayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("manifest")}
                className={cn(
                  "p-1.5 rounded-full transition-colors cursor-pointer",
                  viewMode === "manifest"
                    ? "bg-[#151515] text-white"
                    : "text-[#767169] hover:text-[#151515]"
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
                  "px-3 py-1.5 rounded-full font-semibold transition-colors whitespace-nowrap cursor-pointer border",
                  activeCategory === cat.id
                    ? "bg-[#151515] border-[#151515] text-white"
                    : "bg-[#ffffff] border-[#e4e2dc] text-[#5b5651] hover:border-[#151515] hover:text-[#151515]"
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
              className="bg-[#ffffff] border border-[#e4e2dc] rounded-[4px] px-2.5 py-1.5 text-xs text-[#151515] focus:outline-none focus:border-[#151515]"
            >
              {intentOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center gap-1.5 bg-[#ffffff] border border-[#e4e2dc] rounded-[4px] px-2.5 py-1">
              <IconCpu size={13} className="text-[#b72c07]" />
              <select
                value={selectedLlm}
                onChange={(e) => setSelectedLlm(e.target.value)}
                className="bg-transparent text-xs text-[#151515] focus:outline-none py-0.5"
              >
                <option value="all">Alla LLM:er</option>
                {CANONICAL_LLMS.map((llm) => (
                  <option key={llm} value={llm}>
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
          <div className="overflow-x-auto rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] shadow-[0_1px_2px_rgba(0,0,0,0.03)] mb-12">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#e4e2dc] bg-[#f5f3ef] font-mono text-[10.5px] uppercase tracking-[0.11em] text-[#5b5651]">
                  <th className="py-3 px-4 font-medium">Byggare</th>
                  <th className="py-3 px-4 font-medium">Match</th>
                  <th className="py-3 px-4 font-medium">Aktivt Skepp</th>
                  <th className="py-3 px-4 font-medium">Teknisk Rigg</th>
                  <th className="py-3 px-4 font-medium text-center">Sjöduglig</th>
                  <th className="py-3 px-4 font-medium text-right">Granska</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e2dc]">
                {filteredMembers.map(({ member, score, swapSummary }) => (
                  <tr
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className="hover:bg-[#f5f3ef] transition-colors cursor-pointer group"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-9 w-9 rounded-[4px] object-cover border border-[#e4e2dc] bg-[#151515] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-[#151515] group-hover:text-[#b72c07] transition-colors truncate">
                              {member.displayName}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#767169] font-mono truncate">
                            @{member.discordUsername} · {member.location}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 max-w-[220px]">
                      <span className="inline-block font-mono tabular-nums text-[10.5px] font-medium text-white bg-[#151515] px-2 py-0.5 rounded-[2px] mb-1">
                        {score}% MATCH
                      </span>
                      <p className="text-[11px] text-[#5b5651] truncate">{swapSummary}</p>
                    </td>

                    <td className="py-3 px-4 max-w-[200px]">
                      {member.activeVessel ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#151515] truncate">
                            <IconShip size={14} className="text-[#b72c07] shrink-0" />
                            <span className="truncate">{member.activeVessel.name}</span>
                          </div>
                          <p className="text-[11px] text-[#5b5651] truncate mt-0.5">
                            {member.activeVessel.description}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[#767169] font-mono text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {member.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-[2px] px-1.5 py-0.5 text-[11px] font-mono text-[#151515] bg-[#f5f3ef] border border-[#e4e2dc]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {member.hasVerifiedBacklink ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2a7743] font-mono">
                          <IconCheck size={13} />
                          <span>Intygad</span>
                        </span>
                      ) : (
                        <span className="text-[#767169] font-mono text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs text-[#5b5651] group-hover:text-[#b72c07] font-semibold transition-colors">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {filteredMembers.map(({ member, score, matchLabel, swapSummary }) => (
              <motion.div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="group relative flex flex-col justify-between rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] hover:border-[#151515] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_18px_40px_-18px_rgba(20,8,4,0.24)] hover:-translate-y-0.5 transition-all duration-150 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-11 w-11 rounded-[4px] object-cover border border-[#e4e2dc] bg-[#151515]"
                        />
                        {member.isOpenForCollaboration && (
                          <span
                            className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-[#2a7743] ring-2 ring-[#ffffff]"
                            title="Öppen för samarbete"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-[#151515] text-[15px] group-hover:text-[#b72c07] transition-colors">
                            {member.displayName}
                          </h3>
                          {member.hasVerifiedBacklink && (
                            <span title="Sjöduglig verifierad hamn">
                              <IconAnchor size={12} className="text-[#2a7743]" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#767169] font-mono">
                          @{member.discordUsername} · {member.location}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono tabular-nums text-[10.5px] font-medium px-2 py-0.5 rounded-[2px] bg-[#151515] text-white shrink-0">
                      {score}% MATCH
                    </span>
                  </div>

                  <p className="text-[13px] text-[#5b5651] line-clamp-2 leading-relaxed mb-3">
                    {member.headline}
                  </p>

                  {/* Match explanation strip */}
                  <div className="mb-3 px-3 py-2 rounded-[4px] bg-[#fbfaf7] border border-[#e4e2dc] border-l-2 border-l-[#b72c07] text-[11.5px]">
                    <span className="font-mono text-[9.5px] text-[#b72c07] uppercase tracking-[0.1em] block">
                      {matchLabel}
                    </span>
                    <span className="text-[#2b2724] line-clamp-2">{swapSummary}</span>
                  </div>

                  {member.activeVessel && (
                    <div className="mb-3 px-3 py-2 rounded-[4px] bg-[#f5f3ef] border border-[#e4e2dc]">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#151515]">
                        <IconShip size={13} className="text-[#b72c07]" />
                        <span className="truncate">{member.activeVessel.name}</span>
                      </div>
                    </div>
                  )}

                  {member.llms && member.llms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {member.llms.map((llm) => (
                        <span
                          key={llm}
                          className="px-2 py-0.5 rounded-[2px] bg-[#f6e3dc] text-[10.5px] font-mono text-[#b72c07]"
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
                        className="px-2 py-0.5 rounded-[2px] bg-[#f5f3ef] border border-[#e4e2dc] text-[11px] font-mono text-[#2b2724]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#e4e2dc] flex items-center justify-between text-xs text-[#5b5651] transition-colors">
                  <span className="text-[11px] inline-flex items-center gap-1.5 font-mono">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        member.isOpenForCollaboration ? "bg-[#2a7743]" : "bg-[#767169]"
                      )}
                    />
                    <span>{member.isOpenForCollaboration ? "Öppen för samarbete" : "Bygger i docka"}</span>
                  </span>
                  <span className="flex items-center gap-1 text-[11.5px] text-[#151515] group-hover:text-[#b72c07] font-bold">
                    <span>Granska</span>
                    <IconArrowUpRight size={12} />
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <div className="rounded-[5px] bg-[#ffffff] border border-[#e4e2dc] p-12 text-center my-8">
          <IconAnchor size={36} className="text-[#767169] mx-auto mb-3" />
          <h3 className="text-sm font-bold text-[#151515]">Inga byggare matchade sökningen</h3>
          <p className="text-xs text-[#5b5651] max-w-sm mx-auto mt-1">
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
            className="mt-4 rounded-full bg-[#151515] hover:bg-[#b72c07] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Återställ filter
          </button>
        </div>
      )}

      {/* Dark OpenSverige Discord Bridge Strip */}
      <div className="rounded-[7px] bg-[#151515] border border-[#262422] p-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-4 text-white">
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-[5px] bg-[#262422] flex items-center justify-center text-[#b72c07] shrink-0">
            <IconTerminal2 size={20} strokeWidth={1.75} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              Sök direkt i Discord med snabbkommando
            </h4>
            <p className="text-xs text-[#a09a92] mt-0.5">
              Skriv <code className="text-[#f2f0ec] font-mono bg-[#262422] px-1.5 py-0.5 rounded-[2px]">/hitta &lt;teknik&gt;</code> i valfri kanal för att hitta lagkamrater direkt i chatten.
            </p>
          </div>
        </div>

        <a
          href="https://discord.gg/ZbV4qB34um"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#5865F2] hover:bg-[#4752c4] text-white px-5 py-2.5 text-xs font-bold transition-colors whitespace-nowrap"
        >
          <DiscordIcon className="h-4 w-4 text-white" />
          <span>Gå med i Discord</span>
          <IconArrowUpRight size={13} />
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
        <div className="min-h-screen py-16 px-4 text-center text-xs font-mono text-[#767169]">
          Laddar varvskatalogen...
        </div>
      }
    >
      <MedlemmarDirectoryContent />
    </Suspense>
  );
}
