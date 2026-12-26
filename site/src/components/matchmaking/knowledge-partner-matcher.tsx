"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconCompass,
  IconSparkles,
  IconArrowsExchange,
  IconUsers,
  IconCpu,
  IconShip,
  IconAnchor,
  IconCheck,
  IconCopy,
  IconBrandDiscord,
  IconArrowUpRight,
  IconBriefcase,
  IconX,
  IconSend,
  IconAdjustmentsHorizontal,
  IconClock,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import {
  CANONICAL_LLMS,
  CANONICAL_SKILLS,
  INITIAL_MEMBERS,
  INITIAL_MISSIONS,
} from "@/lib/data/community-data";
import {
  buildMatchProfile,
  computeMissionMatch,
  DEFAULT_LLMS,
  DEFAULT_SEEKING,
  DEFAULT_SKILLS,
  DEFAULT_WANTED_SKILLS,
  PartnerMatchResult,
  rankPartnerMatches,
} from "@/lib/matching";
import {
  CollaborationIntent,
  MatchConnectionMode,
  MemberProfile,
} from "@/types/member";
import { BuilderDrawer } from "@/components/vessel/builder-drawer";

const FEATURED_MATCH_SKILLS = CANONICAL_SKILLS.filter((s) => s.isTopLevel).map(
  (s) => s.displayName
);

const INTENT_OPTIONS: {
  id: CollaborationIntent;
  label: string;
}[] = [
  { id: "co_founder", label: "Medgrundare" },
  { id: "team", label: "Projektteam" },
  { id: "project", label: "Kunskapsutbyte" },
  { id: "mentor", label: "Söker mentor" },
  { id: "mentee", label: "Vill mentorera" },
];

const QUICK_PRESETS = [
  {
    id: "frontend-seeking-rust",
    label: "Frontend/AI → söker Rust & System",
    skills: ["TypeScript", "Next.js", "Tailwind CSS"],
    llms: ["Claude Opus 5.6", "GPT-6 Astra"],
    wanted: ["Rust", "PyTorch", "LLM & AI Agents"],
    seeking: ["team", "project", "co_founder"] as CollaborationIntent[],
  },
  {
    id: "ai-seeking-ux",
    label: "AI/Backend → söker Design & UX",
    skills: ["Python", "PyTorch", "Docker", "LLM & AI Agents"],
    llms: ["DeepSeek-V4.1", "Ollama / Lokalt"],
    wanted: ["Figma", "UI/UX Design", "Next.js"],
    seeking: ["team", "co_founder"] as CollaborationIntent[],
  },
  {
    id: "design-seeking-builders",
    label: "Design/UX → söker AI-byggare",
    skills: ["Figma", "UI/UX Design", "Tailwind CSS"],
    llms: ["Claude Sonnet 5.6", "Gemini 4 Neon"],
    wanted: ["Rust", "Python", "Go", "LLM & AI Agents"],
    seeking: ["project", "co_founder"] as CollaborationIntent[],
  },
];

export function KnowledgePartnerMatcher() {
  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeMissions = useCommunityStore((state) => state.missions);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());
  const updateMemberProfile = useCommunityStore((state) => state.updateMemberProfile);
  const storeConnections = useCommunityStore((state) => state.matchConnections ?? []);
  const sendMatchProposal = useCommunityStore((state) => state.sendMatchProposal);

  const members = hydrated ? storeMembers : INITIAL_MEMBERS;
  const missions = hydrated ? storeMissions : INITIAL_MISSIONS;
  const currentMember = hydrated ? storeCurrentMember : INITIAL_MEMBERS[0];
  const matchConnections = useMemo(
    () => (hydrated ? storeConnections : []),
    [hydrated, storeConnections]
  );

  const [matchFilter, setMatchFilter] = useState<"all" | "mutual" | "cofounder" | "sent">("all");
  const [inspectedMember, setInspectedMember] = useState<MemberProfile | null>(null);
  const [proposalTarget, setProposalTarget] = useState<PartnerMatchResult | null>(null);
  const [proposalMode, setProposalMode] = useState<MatchConnectionMode>("knowledge_swap");
  const [proposalNote, setProposalNote] = useState("");

  const activeSkills = useMemo(
    () => currentMember?.skills ?? DEFAULT_SKILLS,
    [currentMember]
  );
  const activeLlms = useMemo(
    () => currentMember?.llms ?? DEFAULT_LLMS,
    [currentMember]
  );
  const activeSeeking = useMemo(
    () => currentMember?.seeking ?? DEFAULT_SEEKING,
    [currentMember]
  );
  const activeWanted = useMemo(
    () => currentMember?.knowledgeWanted ?? DEFAULT_WANTED_SKILLS,
    [currentMember]
  );

  const matchProfile = useMemo(
    () => buildMatchProfile(currentMember),
    [currentMember]
  );

  const rankedPartners = useMemo(
    () => rankPartnerMatches(matchProfile, members, currentMember?.id),
    [matchProfile, members, currentMember?.id]
  );

  const filteredPartners = useMemo(() => {
    if (matchFilter === "mutual") {
      return rankedPartners.filter(
        (r) => r.youBring.length > 0 || r.theyBring.length > 0
      );
    }
    if (matchFilter === "cofounder") {
      return rankedPartners.filter((r) =>
        r.member.seeking.includes("co_founder")
      );
    }
    if (matchFilter === "sent") {
      const sentIds = new Set(matchConnections.map((c) => c.targetMemberId));
      return rankedPartners.filter((r) => sentIds.has(r.member.id));
    }
    return rankedPartners;
  }, [rankedPartners, matchFilter, matchConnections]);

  const topMatchedMissions = useMemo(() => {
    return missions
      .map((mission) => computeMissionMatch(matchProfile, mission))
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
  }, [matchProfile, missions]);

  const toggleSkill = (skill: string) => {
    if (!currentMember) return;
    const exists = activeSkills.includes(skill);
    const next = exists
      ? activeSkills.filter((s) => s !== skill)
      : [...activeSkills, skill];
    updateMemberProfile(currentMember.id, { skills: next });
  };

  const toggleLlm = (llm: string) => {
    if (!currentMember) return;
    const exists = activeLlms.includes(llm);
    const next = exists
      ? activeLlms.filter((l) => l !== llm)
      : [...activeLlms, llm];
    updateMemberProfile(currentMember.id, { llms: next });
  };

  const toggleWantedSkill = (skill: string) => {
    if (!currentMember) return;
    const exists = activeWanted.includes(skill);
    const next = exists
      ? activeWanted.filter((s) => s !== skill)
      : [...activeWanted, skill];
    updateMemberProfile(currentMember.id, { knowledgeWanted: next });
  };

  const toggleSeeking = (intent: CollaborationIntent) => {
    if (!currentMember) return;
    const exists = activeSeeking.includes(intent);
    const next = exists
      ? activeSeeking.filter((i) => i !== intent)
      : [...activeSeeking, intent];
    updateMemberProfile(currentMember.id, { seeking: next });
  };

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    if (!currentMember) return;
    updateMemberProfile(currentMember.id, {
      skills: preset.skills,
      llms: preset.llms,
      knowledgeWanted: preset.wanted,
      seeking: preset.seeking,
    });
    toast.success(`Profil riggad: ${preset.label}`);
  };

  const openProposalModal = (match: PartnerMatchResult) => {
    const firstName = match.member.displayName.split(" ")[0];
    const bringText =
      match.youBring.length > 0
        ? match.youBring.slice(0, 2).join(" & ")
        : activeSkills.slice(0, 2).join(" & ");
    const seekText =
      match.theyBring.length > 0
        ? match.theyBring.slice(0, 2).join(" & ")
        : match.member.skills.slice(0, 2).join(" & ");

    const defaultMode: MatchConnectionMode =
      match.member.seeking.includes("co_founder") && activeSeeking.includes("co_founder")
        ? "co_founder"
        : match.youBring.length > 0 && match.theyBring.length > 0
        ? "knowledge_swap"
        : "crew";

    setProposalMode(defaultMode);
    setProposalNote(
      `Hej ${firstName}! Jag såg att vi matchar (${match.score}%) här på The Shipyard. Jag tar med mig ${bringText} och är nyfiken på att samarbeta eller byta erfarenheter kring ${seekText}. Har du tid att ta ett kort snack på Discord?`
    );
    setProposalTarget(match);
  };

  const handleProposalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalTarget) return;

    sendMatchProposal({
      targetMemberId: proposalTarget.member.id,
      targetMemberName: proposalTarget.member.displayName,
      targetDiscord: proposalTarget.member.discordUsername,
      offeredSkills:
        proposalTarget.youBring.length > 0
          ? proposalTarget.youBring
          : activeSkills.slice(0, 3),
      requestedSkills:
        proposalTarget.theyBring.length > 0
          ? proposalTarget.theyBring
          : proposalTarget.member.skills.slice(0, 3),
      mode: proposalMode,
      note: proposalNote.trim(),
    });

    toast.success(`Matchningsförfrågan skickad till ${proposalTarget.member.displayName}`, {
      description: `Kopiera @${proposalTarget.member.discordUsername} för direktkontakt i OpenSverige Discord.`,
    });

    setProposalTarget(null);
  };

  const copyDiscord = (username: string) => {
    navigator.clipboard.writeText(`@${username}`);
    toast.success(`Kopierade @${username} till urklipp`);
  };

  return (
    <section
      id="matchning"
      className="relative z-10 py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-amber-300/90 mb-1.5">
            <IconArrowsExchange size={14} className="text-amber-400" />
            <span>Kompetens- & Partnermatchning</span>
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Matcha kunskap och hitta rätt byggpartner
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl font-sans leading-relaxed">
            Ställ in vilken kunskap och vilka AI-modeller du tar med dig samt vad du saknar.
            Motorn parar ihop dig med kompletterande partners, medgrundare och skepp.
          </p>
        </div>

        <Link
          href="/profil/installningar"
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 px-3.5 py-2 text-xs font-medium text-slate-200 transition-all self-start md:self-auto shrink-0"
        >
          <IconAdjustmentsHorizontal size={14} className="text-emerald-400" />
          <span>Fullständig profilstudio</span>
        </Link>
      </div>

      {/* Double-Bezel Master-Detail Workbench */}
      <div className="rounded-3xl p-1 bg-gradient-to-b from-white/[0.09] via-white/[0.03] to-transparent ring-1 ring-white/10 shadow-[0_28px_70px_rgba(2,6,16,0.8)]">
        <div className="rounded-[calc(1.5rem-4px)] bg-[#070d19]/95 border border-white/[0.05] backdrop-blur-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT PANE: Your Knowledge Rig & Compass (4/12) */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#060b16] p-5 sm:p-6 space-y-6">
            {/* Active Builder Header */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <IconCompass size={20} />
                </div>
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400 block">
                    Din Kompass
                  </span>
                  <h3 className="font-heading text-base font-bold text-white truncate">
                    {currentMember?.displayName || "Gästskeppare"}
                  </h3>
                </div>
              </div>

              <span className="font-mono text-[10px] px-2 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-slate-300 tabular-nums shrink-0">
                {activeSkills.length} kunskaper • {activeLlms.length} LLM
              </span>
            </div>

            {/* 1-Click Scenario Presets */}
            <div className="space-y-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                Snabbtesta en rollkombination:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-emerald-500/15 border border-white/[0.08] hover:border-emerald-500/35 text-[11px] font-sans text-slate-300 hover:text-emerald-200 transition-all cursor-pointer btn-tactile"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* What You Bring (Skills) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400 font-semibold">
                  1. Kunskap du tar med dig
                </span>
                <span className="font-mono text-[10px] text-slate-500">Välj dina styrkor</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FEATURED_MATCH_SKILLS.map((skill) => {
                  const selected = activeSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all border cursor-pointer btn-tactile",
                        selected
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-semibold shadow-sm"
                          : "bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/15"
                      )}
                    >
                      {selected ? "✓ " : ""}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active LLMs */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-sky-400 font-semibold flex items-center gap-1.5">
                  <IconCpu size={13} />
                  <span>2. Dina LLM- & AI-modeller</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CANONICAL_LLMS.map((llm) => {
                  const selected = activeLlms.includes(llm);
                  return (
                    <button
                      key={llm}
                      type="button"
                      onClick={() => toggleLlm(llm)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all border cursor-pointer btn-tactile",
                        selected
                          ? "bg-sky-500/20 border-sky-400/50 text-sky-200 font-semibold"
                          : "bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/15"
                      )}
                    >
                      {llm}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* What Partner Knowledge You Seek */}
            <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                  3. Kunskap du söker hos partner
                </span>
                <span className="font-mono text-[10px] text-slate-500">Kompletterar dig</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FEATURED_MATCH_SKILLS.map((skill) => {
                  const selected = activeWanted.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleWantedSkill(skill)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all border cursor-pointer btn-tactile",
                        selected
                          ? "bg-amber-500/20 border-amber-400/50 text-amber-200 font-semibold"
                          : "bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/15"
                      )}
                    >
                      {selected ? "+ " : ""}
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collaboration Intent */}
            <div className="space-y-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300 font-semibold block">
                4. Typ av samarbete
              </span>
              <div className="flex flex-wrap gap-1.5">
                {INTENT_OPTIONS.map((opt) => {
                  const selected = activeSeeking.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleSeeking(opt.id)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-medium transition-all border cursor-pointer btn-tactile",
                        selected
                          ? "bg-white/[0.12] border-white/25 text-white"
                          : "bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT PANE: Ranked Partner & Knowledge Matches (7/12) */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-5 bg-[#080f1d]">
            <div className="space-y-4">
              {/* Filter Segment Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <IconUsers size={17} className="text-emerald-400" />
                  <h3 className="font-heading text-base sm:text-lg font-bold text-white tracking-tight">
                    Rankade partnermatchningar ({filteredPartners.length})
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#050912] border border-white/[0.07]">
                  {[
                    { id: "all" as const, label: "Alla" },
                    { id: "mutual" as const, label: "Kunskapsutbyte" },
                    { id: "cofounder" as const, label: "Medgrundare" },
                    {
                      id: "sent" as const,
                      label: `Skickade (${matchConnections.length})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMatchFilter(tab.id)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer whitespace-nowrap",
                        matchFilter === tab.id
                          ? "bg-white/[0.1] text-white font-semibold"
                          : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ranked Match Cards */}
              {filteredPartners.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.06] bg-[#060b15] p-10 text-center space-y-2">
                  <IconCompass size={28} className="mx-auto text-slate-600" />
                  <p className="text-sm font-semibold text-white">
                    {matchFilter === "sent"
                      ? "Du har inte skickat några matchningsförfrågningar ännu"
                      : "Inga partners matchade det aktiva filtret"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {matchFilter === "sent"
                      ? "Välj 'Alla' och klicka på Föreslå matchning hos en byggare som kompletterar dig."
                      : "Byt flik eller välj fler färdigheter i din kompass till vänster."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPartners.slice(0, 4).map((match) => {
                    const alreadySent = matchConnections.some(
                      (c) => c.targetMemberId === match.member.id
                    );
                    const scoreTone =
                      match.score >= 78
                        ? "text-amber-300 border-amber-400/40 bg-amber-500/10"
                        : match.score >= 55
                        ? "text-emerald-300 border-emerald-400/40 bg-emerald-500/10"
                        : "text-slate-300 border-white/15 bg-white/[0.04]";

                    return (
                      <motion.div
                        key={match.member.id}
                        layout
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="group rounded-2xl bg-[#0a1222]/90 hover:bg-[#0d1629] border border-white/[0.07] hover:border-emerald-500/35 p-4 transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      >
                        {/* Top Identity & Match Score Row */}
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="relative shrink-0">
                              <img
                                src={match.member.discordAvatar}
                                alt={match.member.displayName}
                                className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10"
                              />
                              {match.member.isOpenForCollaboration && (
                                <span
                                  className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#0a1222]"
                                  title="Öppen för samarbete"
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-semibold text-sm text-white group-hover:text-emerald-300 transition-colors">
                                  {match.member.displayName}
                                </h4>
                                <span className="font-mono text-[10px] text-slate-400">
                                  @{match.member.discordUsername} • {match.member.location}
                                </span>
                                {match.member.hasVerifiedBacklink && (
                                  <span
                                    className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400"
                                    title="Sjöduglig verifierad hamn"
                                  >
                                    <IconAnchor size={11} />
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                                {match.member.headline}
                              </p>
                            </div>
                          </div>

                          {/* Tabular Match Score Badge */}
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="hidden sm:inline font-mono text-[10px] text-slate-400">
                              {match.matchLabel}
                            </span>
                            <span
                              className={cn(
                                "font-mono tabular-nums text-xs font-bold px-2.5 py-1 rounded-lg border",
                                scoreTone
                              )}
                            >
                              {match.score}% MATCH
                            </span>
                          </div>
                        </div>

                        {/* Knowledge Exchange Breakdown */}
                        <div className="mt-3 pt-3 border-t border-white/[0.05] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                          <div className="rounded-xl bg-[#060b16]/80 border border-white/[0.05] px-3 py-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 block mb-1">
                              Du tillför partnern
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {(match.youBring.length > 0
                                ? match.youBring
                                : match.sharedSkills.length > 0
                                ? match.sharedSkills
                                : activeSkills.slice(0, 2)
                              ).map((item) => (
                                <span
                                  key={item}
                                  className="font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-200 border border-emerald-500/25"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#060b16]/80 border border-white/[0.05] px-3 py-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300 block mb-1">
                              Partnern tillför dig
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {(match.theyBring.length > 0
                                ? match.theyBring
                                : match.member.skills.slice(0, 3)
                              ).map((item) => (
                                <span
                                  key={item}
                                  className="font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-500/25"
                                >
                                  {item}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Exchange Topic & Commitment Strip */}
                        {(match.commitment || match.exchangeTopics.length > 0) && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                            {match.commitment && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                                <IconClock size={11} />
                                <span>{match.commitment}</span>
                              </span>
                            )}
                            {match.exchangeTopics[0] && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-slate-300 bg-white/[0.03] border border-white/[0.06] px-2.5 py-0.5 rounded-md truncate max-w-full">
                                <IconArrowsExchange size={11} className="text-amber-400 shrink-0" />
                                <span className="truncate">{match.exchangeTopics[0]}</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* Vessel + LLMs + Actions Footer */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            {match.member.activeVessel && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                                <IconShip size={11} />
                                <span>{match.member.activeVessel.name}</span>
                              </span>
                            )}
                            {match.member.llms?.slice(0, 2).map((llm) => (
                              <span
                                key={llm}
                                className="font-mono text-[10px] text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md"
                              >
                                {llm}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 ml-auto">
                            <button
                              type="button"
                              onClick={() => setInspectedMember(match.member)}
                              className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white transition-all cursor-pointer btn-tactile"
                            >
                              Inspektera
                            </button>
                            <button
                              type="button"
                              onClick={() => openProposalModal(match)}
                              className={cn(
                                "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer btn-tactile",
                                alreadySent
                                  ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                                  : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20"
                              )}
                            >
                              {alreadySent ? (
                                <>
                                  <IconCheck size={13} />
                                  <span>Förfrågan skickad</span>
                                </>
                              ) : (
                                <>
                                  <IconSparkles size={13} />
                                  <span>Föreslå matchning</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom Strip: Top Matched Missions + Directory Link */}
            <div className="pt-4 border-t border-white/[0.07] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <IconBriefcase size={13} className="text-emerald-400" />
                  <span>Uppdrag som matchar din stack</span>
                </span>
                <div className="flex items-center gap-3">
                  <Link
                    href="/medlemmar?sort=match"
                    className="font-mono text-[11px] text-slate-300 hover:text-white inline-flex items-center gap-1"
                  >
                    <span>Alla {rankedPartners.length} byggare</span>
                    <IconArrowUpRight size={12} />
                  </Link>
                  <Link
                    href="/uppdrag"
                    className="font-mono text-[11px] text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                  >
                    <span>Marknaden</span>
                    <IconArrowUpRight size={12} />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {topMatchedMissions.map(({ mission, score, matchedSkills }) => (
                  <Link
                    key={mission.id}
                    href={`/uppdrag?q=${encodeURIComponent(
                      matchedSkills[0] || mission.requiredSkills[0] || ""
                    )}`}
                    className="group rounded-xl bg-[#060b16] hover:bg-[#0b1324] border border-white/[0.06] hover:border-emerald-500/35 p-3 transition-all flex flex-col justify-between gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="text-emerald-300 font-bold tabular-nums">
                        {score}% STACK-MATCH
                      </span>
                      <span className="text-slate-500 truncate">
                        {mission.authorName}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                      {mission.title}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Match Proposal Modal */}
      <AnimatePresence>
        {proposalTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
            onClick={() => setProposalTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-[#080f1d] border border-emerald-500/30 p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <button
                type="button"
                onClick={() => setProposalTarget(null)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-400">
                  Kunskaps- & Partnermatchning • {proposalTarget.score}%
                </span>
                <h3 className="font-heading text-xl font-bold text-white">
                  Föreslå samarbete med {proposalTarget.member.displayName}
                </h3>
                <p className="text-xs text-slate-400">
                  {proposalTarget.swapSummary}
                </p>
              </div>

              {/* Mode Selector */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "knowledge_swap" as const, label: "Kunskapsutbyte & Sparring" },
                  { id: "co_founder" as const, label: "Medgrundarskap" },
                  { id: "crew" as const, label: "Mönstra på projekt" },
                  { id: "mentor" as const, label: "Mentorskap" },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setProposalMode(m.id)}
                    className={cn(
                      "px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all cursor-pointer",
                      proposalMode === m.id
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200 font-semibold"
                        : "bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-white"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Direct Discord Contact Strip */}
              <div className="p-3.5 rounded-2xl bg-[#050a14] border border-white/[0.08] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <IconBrandDiscord size={20} className="text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      Direkt på OpenSverige Discord
                    </span>
                    <span className="font-mono text-xs text-emerald-300">
                      @{proposalTarget.member.discordUsername}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyDiscord(proposalTarget.member.discordUsername)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-xs font-mono text-white cursor-pointer"
                >
                  <IconCopy size={13} />
                  <span>Kopiera</span>
                </button>
              </div>

              <form onSubmit={handleProposalSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Förslag på introduktion (kan kopieras till Discord):
                  </label>
                  <textarea
                    rows={4}
                    value={proposalNote}
                    onChange={(e) => setProposalNote(e.target.value)}
                    className="w-full rounded-2xl bg-[#050912] border border-white/10 p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/45 leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(proposalNote);
                      toast.success("Introduktionsmeddelandet kopierat!");
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    <IconCopy size={13} />
                    <span>Kopiera text</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 cursor-pointer btn-tactile"
                  >
                    <IconSend size={14} />
                    <span>Spara & Skicka förfrågan</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Builder Inspector Drawer */}
      <BuilderDrawer
        member={inspectedMember}
        isOpen={Boolean(inspectedMember)}
        onClose={() => setInspectedMember(null)}
      />
    </section>
  );
}
