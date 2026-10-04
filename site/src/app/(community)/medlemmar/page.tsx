"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSearch,
  IconAnchor,
  IconShip,
  IconSparkles,
  IconWorld,
  IconCheck,
  IconLayoutGrid,
  IconList,
  IconX,
  IconBrandDiscord,
  IconBrandGithub,
  IconTerminal2,
  IconArrowUpRight,
  IconCircleCheck,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS } from "@/lib/data/community-data";
import { CollaborationIntent, MemberProfile } from "@/types/member";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";
import { BuilderDrawer } from "@/components/vessel/builder-drawer";

export default function MedlemmarDirectoryPage() {
  const members = useCommunityStore((state) => state.members);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [onlyOpenForCollab, setOnlyOpenForCollab] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "manifest">("grid");
  const [activeCategory, setActiveCategory] = useState<string>("all");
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

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (member.visibility === "hidden") return false;
      if (onlyOpenForCollab && !member.isOpenForCollaboration) return false;

      if (selectedIntent !== "all") {
        if (!member.seeking.includes(selectedIntent as CollaborationIntent)) {
          return false;
        }
      }

      if (selectedSkills.length > 0) {
        const hasAllSkills = selectedSkills.every((s) =>
          member.skills.some((ms) => ms.toLowerCase() === s.toLowerCase())
        );
        if (!hasAllSkills) return false;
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

        if (!matchesName && !matchesUsername && !matchesHeadline && !matchesBio && !matchesSkills) {
          return false;
        }
      }

      return true;
    });
  }, [members, onlyOpenForCollab, selectedIntent, selectedSkills, searchQuery, activeCategory]);

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Editorial Nordic Header (Spacious, Uncluttered) */}
      <div className="mb-10 pb-8 border-b border-white/[0.06] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            <IconAnchor size={15} strokeWidth={1.75} />
            <span>OpenSverige Varvsregister</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">{members.length} anslutna byggare</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Varvskatalogen
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Hitta svenska utvecklare, se vad som byggs i varvet och mönstra på projekt eller hackathons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/profil/installningar"
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-slate-200 hover:text-white border border-white/[0.08] px-4 py-2 text-xs font-semibold transition-all"
          >
            <IconSparkles size={15} className="text-emerald-400" />
            <span>Mönstra på (Skapa profil)</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-4 mb-8">
        {/* Search row with integrated category tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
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
              placeholder="Sök byggare, tekniker eller projekt..."
              className="w-full rounded-xl bg-white/[0.03] hover:bg-white/[0.05] focus:bg-[#080d16] border border-white/[0.06] focus:border-emerald-500/50 pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <IconX size={14} />
              </button>
            ) : (
              <kbd className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/[0.04] text-[10px] font-mono text-slate-500 border border-white/[0.04]">
                /
              </kbd>
            )}
          </div>

          {/* Controls: Availability Toggle & View Switcher */}
          <div className="flex items-center gap-3 self-end lg:self-auto">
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

            <div className="flex items-center p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.04]">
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

        {/* Minimal Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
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
      </div>

      {/* Directory Content */}
      {filteredMembers.length > 0 ? (
        viewMode === "manifest" ? (
          /* Nautical Manifest Table View */
          <div className="overflow-x-auto rounded-2xl bg-[#080c14] border border-white/[0.05] shadow-xl mb-12">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Byggare</th>
                  <th className="py-3 px-4 font-semibold">Status & Samarbete</th>
                  <th className="py-3 px-4 font-semibold">Aktivt Skepp</th>
                  <th className="py-3 px-4 font-semibold">Teknisk Rigg</th>
                  <th className="py-3 px-4 font-semibold text-center">Sjöduglig</th>
                  <th className="py-3 px-4 font-semibold text-right">Granska</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {filteredMembers.map((member) => (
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
                            {member.isAssociationMember && (
                              <span className="text-[10px] text-amber-300 bg-amber-500/10 px-1 rounded font-mono">
                                Medlem
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">
                            @{member.discordUsername} • {member.location}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full shrink-0",
                            member.isOpenForCollaboration
                              ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                              : "bg-slate-600"
                          )}
                        />
                        <span
                          className={cn(
                            "text-xs whitespace-nowrap",
                            member.isOpenForCollaboration ? "text-emerald-400 font-medium" : "text-slate-500"
                          )}
                        >
                          {member.isOpenForCollaboration ? "Öppen för samarbete" : "Upptagen / Bygger"}
                        </span>
                      </div>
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
                        {member.skills.length > 3 && (
                          <span className="text-[10px] text-slate-500 self-center">
                            +{member.skills.length - 3}
                          </span>
                        )}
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
          /* Clean Minimalist Cards Grid (No White Borders, No Neon Pills) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {filteredMembers.map((member) => (
              <motion.div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="group relative flex flex-col justify-between rounded-2xl bg-[#080c14] hover:bg-[#0b101c] p-5 shadow-sm transition-all duration-150 cursor-pointer border border-white/[0.03] hover:border-white/[0.08]"
              >
                <div>
                  {/* Top identity bar */}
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
                            className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#080c14]"
                            title="Öppen för samarbete"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-white text-sm group-hover:text-emerald-400 transition-colors">
                            {member.displayName}
                          </h3>
                          {member.isAssociationMember && (
                            <span className="text-[10px] text-amber-300/90 font-mono">
                              ★
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono">
                          @{member.discordUsername} • {member.location}
                        </p>
                      </div>
                    </div>

                    {member.hasVerifiedBacklink && (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-0.5">
                        <IconCheck size={12} />
                        <span>Sjöduglig</span>
                      </span>
                    )}
                  </div>

                  {/* Headline */}
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-3">
                    {member.headline}
                  </p>

                  {/* Active Vessel in Dock */}
                  {member.activeVessel && (
                    <div className="mb-3.5 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.03]">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-cyan-300">
                        <IconShip size={13} />
                        <span className="truncate">{member.activeVessel.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {member.activeVessel.description}
                      </p>
                    </div>
                  )}

                  {/* Skills (Quiet, borderless tags) */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {member.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-white/[0.03] text-[11px] text-slate-400"
                      >
                        {skill}
                      </span>
                    ))}
                    {member.skills.length > 4 && (
                      <span className="text-[10px] text-slate-600 self-center">
                        +{member.skills.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Footer / Affordance */}
                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs text-slate-500 group-hover:text-slate-300 transition-colors">
                  <span className="text-[11px]">
                    {member.isOpenForCollaboration ? "🟢 Söker samarbete" : "⚪ Bygger i docka"}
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
        /* Empty State */
        <div className="rounded-2xl border border-white/[0.05] bg-[#080c14] p-12 text-center my-8">
          <IconAnchor size={36} className="text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">Inga byggare matchade sökningen</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Testa att rensa sökordet eller bocka ur &quot;Endast tillgängliga&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedSkills([]);
              setOnlyOpenForCollab(false);
              setActiveCategory("all");
            }}
            className="mt-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors"
          >
            Återställ filter
          </button>
        </div>
      )}

      {/* Discrete Discord Bridge Terminal Footer (No clunky dashed cards) */}
      <div className="rounded-2xl bg-[#060a10] border border-white/[0.04] p-6 flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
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
          className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-white border border-white/[0.08] px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap"
        >
          <IconBrandDiscord size={15} />
          <span>Gå med i Discord</span>
          <IconArrowUpRight size={13} className="text-slate-500" />
        </a>
      </div>

      {/* Slide-over Inspector Drawer (KokonutUI / 21st.dev style) */}
      <BuilderDrawer
        member={selectedMember}
        isOpen={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
      />
    </div>
  );
}
