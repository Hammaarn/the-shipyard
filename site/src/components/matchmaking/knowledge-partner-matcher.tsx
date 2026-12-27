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

  const members = useMemo(() => (hydrated ? storeMembers : []), [hydrated, storeMembers]);
  const missions = useMemo(() => (hydrated ? storeMissions : []), [hydrated, storeMissions]);
  const currentMember = hydrated ? storeCurrentMember : undefined;
  const matchConnections = useMemo(
    () => (hydrated ? storeConnections : []),
    [hydrated, storeConnections]
  );

  const [guestDraft, setGuestDraft] = useState<{
    skills: string[];
    llms: string[];
    wanted: string[];
    seeking: CollaborationIntent[];
  }>({
    skills: DEFAULT_SKILLS,
    llms: DEFAULT_LLMS,
    wanted: DEFAULT_WANTED_SKILLS,
    seeking: DEFAULT_SEEKING,
  });

  const [matchFilter, setMatchFilter] = useState<"all" | "mutual" | "cofounder" | "sent">("all");
  const [inspectedMember, setInspectedMember] = useState<MemberProfile | null>(null);
  const [proposalTarget, setProposalTarget] = useState<PartnerMatchResult | null>(null);
  const [proposalMode, setProposalMode] = useState<MatchConnectionMode>("knowledge_swap");
  const [proposalNote, setProposalNote] = useState("");

  const activeSkills = useMemo(
    () => currentMember?.skills ?? guestDraft.skills,
    [currentMember, guestDraft.skills]
  );
  const activeLlms = useMemo(
    () => currentMember?.llms ?? guestDraft.llms,
    [currentMember, guestDraft.llms]
  );
  const activeSeeking = useMemo(
    () => currentMember?.seeking ?? guestDraft.seeking,
    [currentMember, guestDraft.seeking]
  );
  const activeWanted = useMemo(
    () => currentMember?.knowledgeWanted ?? guestDraft.wanted,
    [currentMember, guestDraft.wanted]
  );

  const matchProfile = useMemo(
    () =>
      currentMember
        ? buildMatchProfile(currentMember)
        : {
            skills: guestDraft.skills,
            llms: guestDraft.llms,
            seeking: guestDraft.seeking,
            wantedSkills: guestDraft.wanted,
          },
    [currentMember, guestDraft]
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
    const exists = activeSkills.includes(skill);
    const next = exists ? activeSkills.filter((s) => s !== skill) : [...activeSkills, skill];
    if (currentMember) {
      updateMemberProfile(currentMember.id, { skills: next });
    } else {
      setGuestDraft((prev) => ({ ...prev, skills: next }));
    }
  };

  const toggleLlm = (llm: string) => {
    const exists = activeLlms.includes(llm);
    const next = exists ? activeLlms.filter((l) => l !== llm) : [...activeLlms, llm];
    if (currentMember) {
      updateMemberProfile(currentMember.id, { llms: next });
    } else {
      setGuestDraft((prev) => ({ ...prev, llms: next }));
    }
  };

  const toggleWantedSkill = (skill: string) => {
    const exists = activeWanted.includes(skill);
    const next = exists ? activeWanted.filter((s) => s !== skill) : [...activeWanted, skill];
    if (currentMember) {
      updateMemberProfile(currentMember.id, { knowledgeWanted: next });
    } else {
      setGuestDraft((prev) => ({ ...prev, wanted: next }));
    }
  };

  const toggleSeeking = (intent: CollaborationIntent) => {
    const exists = activeSeeking.includes(intent);
    const next = exists ? activeSeeking.filter((i) => i !== intent) : [...activeSeeking, intent];
    if (currentMember) {
      updateMemberProfile(currentMember.id, { seeking: next });
    } else {
      setGuestDraft((prev) => ({ ...prev, seeking: next }));
    }
  };

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    if (currentMember) {
      updateMemberProfile(currentMember.id, {
        skills: preset.skills,
        llms: preset.llms,
        knowledgeWanted: preset.wanted,
        seeking: preset.seeking,
      });
    } else {
      setGuestDraft({
        skills: preset.skills,
        llms: preset.llms,
        wanted: preset.wanted,
        seeking: preset.seeking,
      });
    }
    toast.success(`Kompass riggad: ${preset.label}`);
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
      className="border-b border-[#d7d5ca] bg-[#f6f4ed] px-[var(--gut,20px)] py-12 sm:py-16"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#b3381c] mb-2">
            <IconArrowsExchange size={14} />
            <span>Kompetens- &amp; Partnermatchning</span>
          </div>
          <h2 className="font-sans text-[clamp(30px,5vw,44px)] font-bold tracking-[-0.04em] leading-[1.03] text-[#0f2331]">
            Matcha kunskap och hitta rätt{" "}
            <em className="font-display italic font-normal text-[#b3381c]">
              byggpartner
            </em>
            .
          </h2>
          <p className="text-[16px] sm:text-[17px] text-[#4d5c66] mt-2.5 max-w-[56ch] leading-[1.5]">
            Välj vilka färdigheter och AI-modeller du tar med dig samt vad du vill komplettera med. Motorn parar ihop dig med rätt besättning direkt.
          </p>
        </div>

        <Link
          href="/profil/installningar"
          className="inline-flex items-center gap-2 rounded-full bg-[#ffffff] hover:border-[#0f2331] border border-[#d7d5ca] px-4 py-2 text-[13.5px] font-semibold text-[#0f2331] transition-colors self-start md:self-auto shrink-0"
        >
          <IconAdjustmentsHorizontal size={15} className="text-[#b3381c]" />
          <span>Fullständig profilstudio</span>
        </Link>
      </div>

      {/* Architectural Two-Pane Workbench */}
      <div className="rounded-[7px] border border-[#d7d5ca] bg-[#ffffff] shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Your Knowledge Rig & Compass (5/12) */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#d7d5ca] bg-[#eeebe2] p-5 sm:p-6 space-y-6">
          {/* Active Builder Header */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#d7d5ca]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-[5px] bg-[#0f2331] text-white flex items-center justify-center shrink-0">
                <IconCompass size={20} />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b3381c] block">
                  Din Kompass
                </span>
                <h3 className="font-sans text-base font-bold text-[#0f2331] truncate">
                  {currentMember?.displayName || "Din kompass"}
                </h3>
              </div>
            </div>

            <span className="font-mono text-[11px] px-2.5 py-1 rounded-[3px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] tabular-nums shrink-0">
              {activeSkills.length} kunskaper · {activeLlms.length} LLM
            </span>
          </div>

          {/* 1-Click Scenario Presets */}
          <div className="space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-[#6c7982] block">
              Snabbtesta en rollkombination:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-2.5 py-1 rounded-[3px] bg-[#ffffff] hover:bg-[#0f2331] hover:text-white border border-[#d7d5ca] hover:border-[#0f2331] text-[12px] font-medium text-[#23333f] transition-colors cursor-pointer btn-tactile"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* What You Bring (Skills) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0f2331] font-medium">
                1. Kunskap du tar med dig
              </span>
              <span className="font-mono text-[10px] text-[#6c7982]">Dina styrkor</span>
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
                      "px-2.5 py-1 rounded-[3px] font-mono text-[11.5px] transition-colors border cursor-pointer btn-tactile",
                      selected
                        ? "bg-[#0f2331] border-[#0f2331] text-white font-medium"
                        : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0f2331] font-medium flex items-center gap-1.5">
                <IconCpu size={13} className="text-[#b3381c]" />
                <span>2. Dina LLM- &amp; AI-modeller</span>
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
                      "px-2.5 py-1 rounded-[3px] font-mono text-[11.5px] transition-colors border cursor-pointer btn-tactile",
                      selected
                        ? "bg-[#5865F2] border-[#5865F2] text-white font-medium"
                        : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                    )}
                  >
                    {llm}
                  </button>
                );
              })}
            </div>
          </div>

          {/* What Partner Knowledge You Seek */}
          <div className="space-y-2.5 pt-3 border-t border-[#d7d5ca]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#b3381c] font-medium">
                3. Kunskap du söker hos partner
              </span>
              <span className="font-mono text-[10px] text-[#6c7982]">Kompletterar dig</span>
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
                      "px-2.5 py-1 rounded-[3px] font-mono text-[11.5px] transition-colors border cursor-pointer btn-tactile",
                      selected
                        ? "bg-[#f7e5df] border-[#b3381c]/50 text-[#b3381c] font-medium"
                        : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#b3381c] hover:text-[#b3381c]"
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
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0f2331] font-medium block">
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
                      "px-3 py-1 rounded-full text-xs font-semibold transition-colors border cursor-pointer btn-tactile",
                      selected
                        ? "bg-[#0f2331] border-[#0f2331] text-white"
                        : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-5 bg-[#ffffff]">
          <div className="space-y-4">
            {/* Filter Segment Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#d7d5ca]">
              <div className="flex items-center gap-2">
                <IconUsers size={17} className="text-[#b3381c]" />
                <h3 className="font-sans text-base sm:text-lg font-bold text-[#0f2331] tracking-[-0.02em]">
                  Rankade partnermatchningar ({filteredPartners.length})
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#eeebe2] border border-[#d7d5ca]">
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
                      "px-3 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer whitespace-nowrap",
                      matchFilter === tab.id
                        ? "bg-[#0f2331] text-white font-medium"
                        : "text-[#4d5c66] hover:text-[#0f2331]"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ranked Match Cards */}
            {filteredPartners.length === 0 ? (
              <div className="rounded-[5px] border border-[#d7d5ca] bg-[#f6f4ed] p-10 text-center space-y-3">
                <IconCompass size={28} className="mx-auto text-[#b3381c]" />
                <p className="text-sm font-semibold text-[#0f2331]">
                  {members.length === 0
                    ? "Varvet är redo för sina första riktiga byggare"
                    : matchFilter === "sent"
                    ? "Du har inte skickat några matchningsförfrågningar ännu"
                    : "Inga partners matchade det aktiva filtret"}
                </p>
                <p className="text-xs text-[#4d5c66] max-w-md mx-auto">
                  {members.length === 0
                    ? "All mockdata är borttagen. När du skapar din profil med färdigheter till vänster blir du direkt sök- och matchbar för alla andra i varvet."
                    : matchFilter === "sent"
                    ? "Välj 'Alla' och klicka på Föreslå matchning hos en byggare som kompletterar dig."
                    : "Byt flik eller välj fler färdigheter i din kompass till vänster."}
                </p>
                {members.length === 0 && (
                  <Link
                    href="/sign-in"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white px-5 py-2 text-xs font-bold transition-colors btn-tactile"
                  >
                    <span>Skapa byggprofil på 30 sek →</span>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPartners.slice(0, 4).map((match) => {
                  const alreadySent = matchConnections.some(
                    (c) => c.targetMemberId === match.member.id
                  );
                  const scoreTone =
                    match.score >= 78
                      ? "bg-[#0f2331] text-white border-[#0f2331]"
                      : match.score >= 55
                      ? "bg-[#dcefe2] text-[#1f6b53] border-[#1f6b53]/30"
                      : "bg-[#eeebe2] text-[#4d5c66] border-[#d7d5ca]";

                  return (
                    <motion.div
                      key={match.member.id}
                      layout
                      transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                      className="group rounded-[5px] bg-[#f6f4ed]/60 hover:bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] p-4 transition-all hover:shadow-[0_18px_40px_-18px_rgba(20,8,4,0.22)]"
                    >
                      {/* Top Identity & Match Score Row */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={match.member.discordAvatar}
                              alt={match.member.displayName}
                              className="h-11 w-11 rounded-[5px] object-cover border border-[#d7d5ca] bg-[#0f2331]"
                            />
                            {match.member.isOpenForCollaboration && (
                              <span
                                className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[#1f6b53] ring-2 ring-[#ffffff]"
                                title="Öppen för samarbete"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-[15px] text-[#0f2331] group-hover:text-[#b3381c] transition-colors">
                                {match.member.displayName}
                              </h4>
                              <span className="font-mono text-[11px] text-[#6c7982]">
                                @{match.member.discordUsername} · {match.member.location}
                              </span>
                              {match.member.hasVerifiedBacklink && (
                                <span
                                  className="inline-flex items-center gap-1 text-[10px] font-mono text-[#1f6b53]"
                                  title="Sjöduglig verifierad hamn"
                                >
                                  <IconAnchor size={12} />
                                </span>
                              )}
                            </div>
                            <p className="text-[13px] text-[#4d5c66] mt-0.5 line-clamp-1">
                              {match.member.headline}
                            </p>
                          </div>
                        </div>

                        {/* Tabular Match Score Badge */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline font-mono text-[10.5px] text-[#6c7982]">
                            {match.matchLabel}
                          </span>
                          <span
                            className={cn(
                              "font-mono tabular-nums text-[11px] font-medium px-2.5 py-0.5 rounded-[3px] border",
                              scoreTone
                            )}
                          >
                            {match.score}% MATCH
                          </span>
                        </div>
                      </div>

                      {/* Knowledge Exchange Breakdown */}
                      <div className="mt-3 pt-3 border-t border-[#d7d5ca] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                        <div className="rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#1f6b53] block mb-1.5">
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
                                className="font-mono px-1.5 py-0.5 rounded-[2px] bg-[#dcefe2] text-[#1f6b53]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#b3381c] block mb-1.5">
                            Partnern tillför dig
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {(match.theyBring.length > 0
                              ? match.theyBring
                              : match.member.skills.slice(0, 3)
                            ).map((item) => (
                              <span
                                key={item}
                                className="font-mono px-1.5 py-0.5 rounded-[2px] bg-[#f7e5df] text-[#b3381c]"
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
                            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#0f2331] bg-[#eeebe2] border border-[#d7d5ca] px-2 py-0.5 rounded-[2px]">
                              <IconClock size={11} className="text-[#4d5c66]" />
                              <span>{match.commitment}</span>
                            </span>
                          )}
                          {match.exchangeTopics[0] && (
                            <span className="inline-flex items-center gap-1 text-[11.5px] text-[#23333f] bg-[#ffffff] border border-[#d7d5ca] px-2.5 py-0.5 rounded-[2px] truncate max-w-full">
                              <IconArrowsExchange size={12} className="text-[#b3381c] shrink-0" />
                              <span className="truncate">{match.exchangeTopics[0]}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Vessel + LLMs + Actions Footer */}
                      <div className="mt-3 pt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          {match.member.activeVessel && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#0f2331] bg-[#eeebe2] px-2 py-0.5 rounded-[2px]">
                              <IconShip size={11} className="text-[#4d5c66]" />
                              <span>{match.member.activeVessel.name}</span>
                            </span>
                          )}
                          {match.member.llms?.slice(0, 2).map((llm) => (
                            <span
                              key={llm}
                              className="font-mono text-[10.5px] text-[#4d5c66] bg-[#ffffff] border border-[#d7d5ca] px-2 py-0.5 rounded-[2px]"
                            >
                              {llm}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-auto">
                          <button
                            type="button"
                            onClick={() => setInspectedMember(match.member)}
                            className="px-3.5 py-1.5 rounded-full bg-[#ffffff] hover:border-[#0f2331] border border-[#d7d5ca] text-xs font-semibold text-[#0f2331] transition-colors cursor-pointer btn-tactile"
                          >
                            Inspektera
                          </button>
                          <button
                            type="button"
                            onClick={() => openProposalModal(match)}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer btn-tactile",
                              alreadySent
                                ? "bg-[#dcefe2] border border-[#1f6b53]/40 text-[#1f6b53]"
                                : "bg-[#0f2331] hover:bg-[#b3381c] text-white"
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
          <div className="pt-4 border-t border-[#d7d5ca] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6c7982] flex items-center gap-1.5">
                <IconBriefcase size={13} className="text-[#b3381c]" />
                <span>Uppdrag som matchar din stack</span>
              </span>
              <div className="flex items-center gap-4">
                <Link
                  href="/medlemmar?sort=match"
                  className="font-mono text-[11px] text-[#4d5c66] hover:text-[#0f2331] inline-flex items-center gap-1"
                >
                  <span>Alla {rankedPartners.length} byggare</span>
                  <IconArrowUpRight size={12} />
                </Link>
                <Link
                  href="/uppdrag"
                  className="font-mono text-[11px] font-medium text-[#b3381c] hover:underline inline-flex items-center gap-1"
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
                  className="group rounded-[4px] bg-[#f6f4ed] hover:bg-[#eeebe2] border border-[#d7d5ca] hover:border-[#0f2331] p-3 transition-colors flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono">
                    <span className="text-[#b3381c] font-medium tabular-nums">
                      {score}% STACK-MATCH
                    </span>
                    <span className="text-[#6c7982] truncate">
                      {mission.authorName}
                    </span>
                  </div>
                  <p className="text-[13px] font-bold text-[#0f2331] group-hover:text-[#b3381c] transition-colors line-clamp-1">
                    {mission.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Match Proposal Modal */}
      <AnimatePresence>
        {proposalTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2331]/55 backdrop-blur-sm"
            onClick={() => setProposalTarget(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 sm:p-7 shadow-[0_24px_56px_-18px_rgba(20,8,4,0.35)] space-y-5 text-[#0f2331]"
            >
              <button
                type="button"
                onClick={() => setProposalTarget(null)}
                className="absolute top-5 right-5 p-1.5 rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331] cursor-pointer"
                aria-label="Stäng"
              >
                <IconX size={16} />
              </button>

              <div className="space-y-1">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#b3381c]">
                  Kunskaps- &amp; Partnermatchning · {proposalTarget.score}%
                </span>
                <h3 className="font-sans text-xl font-bold text-[#0f2331]">
                  Föreslå samarbete med {proposalTarget.member.displayName}
                </h3>
                <p className="text-xs text-[#4d5c66]">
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
                      "px-3 py-2 rounded-[4px] text-xs font-semibold border text-left transition-colors cursor-pointer",
                      proposalMode === m.id
                        ? "bg-[#0f2331] border-[#0f2331] text-white"
                        : "bg-[#ffffff] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Direct Discord Contact Strip */}
              <div className="p-3.5 rounded-[5px] bg-[#0f2331] text-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <IconBrandDiscord size={20} className="text-[#5865F2] shrink-0" />
                  <div>
                    <span className="text-xs font-semibold text-white block">
                      Direkt på OpenSverige Discord
                    </span>
                    <span className="font-mono text-xs text-[#a09a92]">
                      @{proposalTarget.member.discordUsername}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyDiscord(proposalTarget.member.discordUsername)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-mono text-white cursor-pointer"
                >
                  <IconCopy size={13} />
                  <span>Kopiera</span>
                </button>
              </div>

              <form onSubmit={handleProposalSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0f2331] mb-1.5">
                    Förslag på introduktion (kan kopieras till Discord):
                  </label>
                  <textarea
                    rows={4}
                    value={proposalNote}
                    onChange={(e) => setProposalNote(e.target.value)}
                    className="w-full rounded-[4px] bg-[#ffffff] border border-[#d7d5ca] p-3 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(proposalNote);
                      toast.success("Introduktionsmeddelandet kopierat!");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] text-xs font-semibold text-[#0f2331] cursor-pointer"
                  >
                    <IconCopy size={13} />
                    <span>Kopiera text</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs cursor-pointer btn-tactile"
                  >
                    <IconSend size={13} />
                    <span>Skicka förfrågan</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Builder Inspection Drawer */}
      <BuilderDrawer
        member={inspectedMember}
        isOpen={Boolean(inspectedMember)}
        onClose={() => setInspectedMember(null)}
      />
    </section>
  );
}
