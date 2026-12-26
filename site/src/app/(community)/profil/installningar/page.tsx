"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconAnchor,
  IconShip,
  IconDeviceFloppy,
  IconCheck,
  IconAlertTriangle,
  IconDownload,
  IconTrash,
  IconWorld,
  IconRefresh,
  IconShieldCheck,
  IconX,
  IconArrowUpRight,
  IconBrandDiscord,
  IconBrandGithub,
  IconCompass,
  IconPlus,
  IconCpu,
  IconShare,
  IconClock,
  IconArrowsExchange,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS, CANONICAL_LLMS } from "@/lib/data/community-data";
import { CollaborationIntent, ProfileVisibility, VesselType } from "@/types/member";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";
import { SonarRadar } from "@/components/vessel/sonar-radar";
import { toast } from "sonner";

export default function ProfilInstallningarPage() {
  const router = useRouter();
  const currentMember = useCommunityStore((state) => state.getCurrentMember());
  const updateMemberProfile = useCommunityStore((state) => state.updateMemberProfile);
  const toggleCollaboration = useCommunityStore((state) => state.toggleCollaboration);
  const deleteMemberProfile = useCommunityStore((state) => state.deleteMemberProfile);
  const exportMemberDataJson = useCommunityStore((state) => state.exportMemberDataJson);
  const updateVessel = useCommunityStore((state) => state.updateVessel);
  const launchVessel = useCommunityStore((state) => state.launchVessel);
  const verifyBacklink = useCommunityStore((state) => state.verifyBacklink);
  const roleSyncLogs = useCommunityStore((state) => state.roleSyncLogs);
  const isRoleSyncing = useCommunityStore((state) => state.isRoleSyncing);

  const [activeTab, setActiveTab] = useState<"identity" | "skills" | "vessel" | "seaworthy" | "gdpr">("identity");

  // Local form state
  const [displayName, setDisplayName] = useState(currentMember?.displayName || "");
  const [discordUsername, setDiscordUsername] = useState(currentMember?.discordUsername || "");
  const [headline, setHeadline] = useState(currentMember?.headline || "");
  const [bio, setBio] = useState(currentMember?.bio || "");
  const [location, setLocation] = useState(currentMember?.location || "");
  const [skills, setSkills] = useState<string[]>(currentMember?.skills || []);
  const [knowledgeWanted, setKnowledgeWanted] = useState<string[]>(
    currentMember?.knowledgeWanted || ["Rust", "UI/UX Design", "LLM & AI Agents"]
  );
  const [llms, setLlms] = useState<string[]>(currentMember?.llms || ["Claude Sonnet 5.6", "DeepSeek-V4.1"]);
  const [commitment, setCommitment] = useState(
    currentMember?.commitment || "5–10 tim/v • Kvällar & helger"
  );
  const [exchangeTopicsInput, setExchangeTopicsInput] = useState(
    (currentMember?.exchangeTopics || []).join("\n")
  );
  const [newSkillInput, setNewSkillInput] = useState("");
  const [seeking, setSeeking] = useState<CollaborationIntent[]>(currentMember?.seeking || []);
  const [githubUsername, setGithubUsername] = useState(currentMember?.githubUsername || "");
  const [websiteUrl, setWebsiteUrl] = useState(currentMember?.websiteUrl || "");
  const [visibility, setVisibility] = useState<ProfileVisibility>(
    currentMember?.visibility || "members_only"
  );

  // Vessel form state
  const [vesselName, setVesselName] = useState(currentMember?.activeVessel?.name || "");
  const [vesselType, setVesselType] = useState<VesselType>(
    currentMember?.activeVessel?.type || "schooner"
  );
  const [vesselDescription, setVesselDescription] = useState(
    currentMember?.activeVessel?.description || ""
  );

  // Backlink test state
  const [isVerifyingBacklink, setIsVerifyingBacklink] = useState(false);
  const [backlinkResult, setBacklinkResult] = useState<{ success: boolean; message: string } | null>(
    null
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!currentMember) {
    return (
      <div className="py-20 text-center text-slate-400">
        <p>Ingen aktiv medlemsprofil laddad.</p>
      </div>
    );
  }

  const handleSaveProfile = (e?: React.FormEvent) => {
    e?.preventDefault();
    const parsedExchangeTopics = exchangeTopicsInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    updateMemberProfile(currentMember.id, {
      displayName,
      discordUsername: discordUsername.trim(),
      headline,
      bio,
      location,
      skills,
      knowledgeWanted,
      llms,
      commitment: commitment.trim(),
      exchangeTopics: parsedExchangeTopics,
      seeking,
      githubUsername: githubUsername.trim(),
      websiteUrl,
      visibility,
    });

    if (vesselName.trim()) {
      updateVessel(currentMember.id, {
        name: vesselName,
        type: vesselType,
        description: vesselDescription,
      });
    }

    toast.success("Ändringarna har sparats!", {
      description: "Din profil och Discord-status är uppdaterad.",
    });
  };

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !skills.includes(newSkillInput.trim())) {
      setSkills([...skills, newSkillInput.trim()]);
      setNewSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const toggleSeekingIntent = (intent: CollaborationIntent) => {
    setSeeking((prev) =>
      prev.includes(intent) ? prev.filter((i) => i !== intent) : [...prev, intent]
    );
  };

  const handleTestBacklink = async () => {
    if (!websiteUrl.trim()) {
      toast.error("Ange din webbplatsadress först.");
      return;
    }
    setIsVerifyingBacklink(true);
    setBacklinkResult(null);
    const res = await verifyBacklink(currentMember.id, websiteUrl);
    setBacklinkResult(res);
    setIsVerifyingBacklink(false);
    if (res.success) {
      toast.success("Sjöduglig-backlänk godkänd!", {
        description: "Ditt mässingssigill och certifikat är nu aktivt.",
      });
    } else {
      toast.error("Ingen länk hittades", {
        description: res.message,
      });
    }
  };

  const handleExportJson = () => {
    const jsonStr = exportMemberDataJson(currentMember.id);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opensverige-${currentMember.discordUsername}-data.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Datafil exporterad (GDPR Art. 20)");
  };

  const handlePermanentDelete = () => {
    deleteMemberProfile(currentMember.id);
    setShowDeleteModal(false);
    toast.info("Din profil har raderats permanent");
    router.push("/medlemmar");
  };

  const settingsTabs = [
    { id: "identity" as const, label: "Identitet & Discord" },
    { id: "skills" as const, label: "Färdigheter & Samarbete" },
    { id: "vessel" as const, label: "Skepp i Torrdocka" },
    { id: "seaworthy" as const, label: "Sjöduglig & Radar" },
    { id: "gdpr" as const, label: "Synlighet & GDPR" },
  ];

  return (
    <div className="relative min-h-screen py-10 pb-32 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Studio Header */}
      <div className="mb-8 pb-6 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
            <IconAnchor size={15} />
            <span>Båtbyggarstudion</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Profil & Skeppsinställningar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Hantera din synlighet i Discord, konfigurera ditt skepp och styr dina personuppgifter.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSaveProfile()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <IconDeviceFloppy size={16} />
            <span>Spara ändringar</span>
          </button>

          <Link
            href={`/u/${currentMember.discordUsername}`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 rounded-xl transition-colors border border-white/[0.06]"
          >
            <span>Visa profil</span>
            <IconArrowUpRight size={13} />
          </Link>

          <button
            type="button"
            onClick={() => {
              const shareUrl = `${window.location.origin}/u/${currentMember.discordUsername}`;
              navigator.clipboard.writeText(shareUrl);
              toast.success("Profillänk kopierad", { description: shareUrl });
            }}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 rounded-xl transition-colors border border-white/[0.06] cursor-pointer"
          >
            <IconShare size={13} />
            <span className="hidden sm:inline">Dela</span>
          </button>
        </div>
      </div>

      {/* Modern Settings Tab Navigation (Quiet Luxury) */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#080d18] mb-8 overflow-x-auto no-scrollbar">
        {settingsTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-3.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer",
              activeTab === tab.id
                ? "bg-white/[0.08] text-white shadow-sm font-semibold"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-8">
        {/* Tab 1: Identity & Discord */}
        {activeTab === "identity" && (
          <div className="rounded-2xl bg-[#080c14] shadow-xl shadow-black/40 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6">
              <div className="flex items-center gap-4">
                <img
                  src={currentMember.discordAvatar}
                  alt={currentMember.displayName}
                  className="h-16 w-16 rounded-2xl object-cover ring-1 ring-white/10"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white">
                      {currentMember.displayName}
                    </h3>
                    {currentMember.isAssociationMember && (
                      <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md font-mono">
                        Föreningsmedlem
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Discord ID: {currentMember.discordUserId} • @{currentMember.discordUsername}
                  </p>
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex flex-col sm:items-end gap-1">
                <span className="text-xs font-medium text-slate-400">Samarbetsstatus i Discord:</span>
                <button
                  type="button"
                  onClick={() => {
                    toggleCollaboration(currentMember.id);
                    toast.success(
                      currentMember.isOpenForCollaboration
                        ? "Du är nu markerad som upptagen"
                        : "Du är nu öppen för samarbete i Discord!"
                    );
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer",
                    currentMember.isOpenForCollaboration
                      ? "bg-emerald-950/40 text-emerald-300"
                      : "bg-white/[0.04] text-slate-400 hover:text-white"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      currentMember.isOpenForCollaboration ? "bg-emerald-400 animate-pulse" : "bg-slate-600"
                    )}
                  />
                  <span>
                    {currentMember.isOpenForCollaboration
                      ? "Öppen för samarbete (Roll aktiv)"
                      : "Upptagen / Bygger solo"}
                  </span>
                  {isRoleSyncing && <IconRefresh size={13} className="animate-spin text-cyan-400" />}
                </button>
              </div>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Visningsnamn
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Plats / Stad
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="t.ex. Stockholm, Göteborg, Distans"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <IconBrandDiscord size={13} className="text-emerald-400" />
                  <span>Ditt Discord-användarnamn</span>
                </label>
                <input
                  type="text"
                  value={discordUsername}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  placeholder="t.ex. mitt_discord_konto"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <IconBrandGithub size={13} className="text-slate-300" />
                  <span>Ditt GitHub-användarnamn</span>
                </label>
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="t.ex. ditt_github_konto"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Kort rubrik (Headline)
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="t.ex. Rust-utvecklare med fokus på distribuerad AI och micro-SaaS"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Biografi & Bakgrund
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Berätta vad du bygger och hur du föredrar att samarbeta..."
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-colors shadow-inner leading-relaxed"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Skills & Collaboration */}
        {activeTab === "skills" && (
          <div className="rounded-2xl bg-[#080c14] shadow-xl shadow-black/40 p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">Kompetenser & Teknikområden</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Dessa tekniker avgör vilka sökningar i Discord (<code className="text-emerald-400 font-mono">/hitta &lt;teknik&gt;</code>) du visas på.
              </p>
            </div>

            {/* Active Skills */}
            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs text-slate-200"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <IconX size={13} />
                  </button>
                </span>
              ))}
            </div>

            {/* Add skill input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Lägg till kompetens (t.ex. 'Go', 'Kubernetes', 'FastAPI')..."
                className="rounded-xl bg-[#0b101d] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 flex-1 shadow-inner"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Lägg till
              </button>
            </div>

            {/* Quick canonical skills picker */}
            <div className="pt-2">
              <span className="text-[11px] text-slate-500 mr-2 font-mono">Snabbval:</span>
              {CANONICAL_SKILLS.slice(0, 8).map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => {
                    if (!skills.includes(s.displayName)) {
                      setSkills([...skills, s.displayName]);
                    }
                  }}
                  className="inline-block text-[11px] text-emerald-400 hover:underline mr-2.5 cursor-pointer"
                >
                  + {s.displayName}
                </button>
              ))}
            </div>

            {/* LLM & AI-modeller section */}
            <div className="pt-5 border-t border-white/[0.06] space-y-3">
              <div className="flex items-center gap-2">
                <IconCpu size={18} className="text-indigo-400" />
                <div>
                  <h4 className="text-sm font-bold text-white">Vilka LLM- och AI-modeller använder du?</h4>
                  <p className="text-xs text-slate-400">
                    Välj de modeller du har erfarenhet av och aktivt bygger med i dina projekt.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {CANONICAL_LLMS.map((llmOption) => {
                  const isSelected = llms.includes(llmOption);
                  return (
                    <button
                      key={llmOption}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setLlms(llms.filter((l) => l !== llmOption));
                        } else {
                          setLlms([...llms, llmOption]);
                        }
                      }}
                      className={cn(
                        "font-mono text-xs px-3.5 py-2 rounded-xl transition-all border cursor-pointer flex items-center gap-1.5",
                        isSelected
                          ? "bg-indigo-500/25 border-indigo-400 text-indigo-100 font-bold shadow-[0_0_12px_rgba(99,102,241,0.25)]"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-indigo-500/30"
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", isSelected ? "bg-indigo-400" : "bg-slate-600")} />
                      <span>{llmOption}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Knowledge Wanted from Partner */}
            <div className="pt-5 border-t border-white/[0.06] space-y-3">
              <div>
                <h4 className="text-sm font-bold text-white">Kompetenser du söker hos en byggpartner</h4>
                <p className="text-xs text-slate-400">
                  Används av matchningsmotorn för att para ihop dig med kompletterande byggare.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s) => {
                  const active = knowledgeWanted.includes(s.displayName);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() =>
                        setKnowledgeWanted((prev) =>
                          active
                            ? prev.filter((item) => item !== s.displayName)
                            : [...prev, s.displayName]
                        )
                      }
                      className={cn(
                        "font-mono text-xs px-3 py-1.5 rounded-xl transition-all border cursor-pointer",
                        active
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 font-semibold"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                      )}
                    >
                      {active ? "+ " : ""}
                      {s.displayName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Commitment & Knowledge Exchange Topics */}
            <div className="pt-5 border-t border-white/[0.06] grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <IconClock size={14} className="text-cyan-400" />
                  <span>Tillgänglighet &amp; Samarbetsformat</span>
                </label>
                <input
                  type="text"
                  value={commitment}
                  onChange={(e) => setCommitment(e.target.value)}
                  placeholder="t.ex. 5–10 tim/v • Kvällar & helger"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <IconArrowsExchange size={14} className="text-amber-400" />
                  <span>Konkreta utbytesämnen (ett per rad)</span>
                </label>
                <textarea
                  rows={2}
                  value={exchangeTopicsInput}
                  onChange={(e) => setExchangeTopicsInput(e.target.value)}
                  placeholder="t.ex. Next.js 16 & Designsystem ↔ Rust-inferens"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50 shadow-inner"
                />
              </div>
            </div>

            {/* Collaboration Intent */}
            <div className="pt-4 border-t border-white/[0.06]">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                Vad söker du i communityt?
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  { id: "team" as CollaborationIntent, title: "Lagkamrater till projekt / hackathon", desc: "Jag vill bygga i team" },
                  { id: "mentor" as CollaborationIntent, title: "Söker en erfaren mentor", desc: "Vill ha råd och teknisk vägledning" },
                  { id: "mentee" as CollaborationIntent, title: "Erbjuder mentorskap", desc: "Hjälper gärna andra byggare att växa" },
                  { id: "project" as CollaborationIntent, title: "Söker ett öppet projekt att bidra till", desc: "Har tid och vill skriva kod" },
                  { id: "co_founder" as CollaborationIntent, title: "Söker en medgrundare", desc: "Validerar idé och söker teknisk partner" },
                ].map((item) => {
                  const active = seeking.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleSeekingIntent(item.id)}
                      className={cn(
                        "flex flex-col text-left p-3.5 rounded-xl transition-all cursor-pointer shadow-sm",
                        active
                          ? "bg-emerald-950/40 text-white"
                          : "bg-[#0b101d] text-slate-400 hover:text-slate-200"
                      )}
                    >
                      <span className="font-semibold text-emerald-300 flex items-center justify-between">
                        <span>{item.title}</span>
                        {active && <IconCheck size={14} className="text-emerald-400" />}
                      </span>
                      <span className="text-[11px] text-slate-500 mt-1">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Vessel in Drydock */}
        {activeTab === "vessel" && (
          <div className="rounded-2xl bg-[#080c14] shadow-xl shadow-black/40 p-6 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <IconShip size={18} className="text-cyan-400" />
                  <span>Ditt Skepp i Varvet (Projekt)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ett skepp representerar ett projekt eller en idé du bygger.
                </p>
              </div>

              {currentMember.activeVessel?.status === "building" && (
                <button
                  type="button"
                  onClick={() => {
                    launchVessel(currentMember.id);
                    toast.success("Skeppet har satt segel!", {
                      description: "Ditt projekt är nu markerat som sjösatt.",
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-opacity cursor-pointer shadow-md shadow-cyan-500/20"
                >
                  <IconCompass size={14} />
                  <span>Sätt segel! (Skeppa projekt)</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Projektets / Skeppets namn
                </label>
                <input
                  type="text"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  placeholder="t.ex. S/Y Polstjärnan (OpenLLM-Sverige)"
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Skeppstyp (Skala)
                </label>
                <select
                  value={vesselType}
                  onChange={(e) => setVesselType(e.target.value as VesselType)}
                  className="w-full rounded-xl bg-[#0b101d] px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500/50 shadow-inner"
                >
                  <option value="sloop">Slup (1–2 byggare, snabbt hack)</option>
                  <option value="schooner">Skonare (2–4 besättning, ramverk)</option>
                  <option value="galleon">Galeon (Full besättning, plattform)</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Beskrivning av projektet
                </label>
                <input
                  type="text"
                  value={vesselDescription}
                  onChange={(e) => setVesselDescription(e.target.value)}
                  placeholder="t.ex. Öppet svenskspråkigt agentramverk optimerat för lokala modeller."
                  className="w-full rounded-xl bg-[#0b101d] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 shadow-inner"
                />
              </div>
            </div>

            {/* Live Blueprint Preview */}
            <div className="pt-4">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500 block mb-2">
                Ritningsförhandsvisning:
              </span>
              <VesselBlueprint
                vessel={{
                  id: currentMember.activeVessel?.id || "preview-vessel",
                  name: vesselName.trim() || "Namnlöst Skepp",
                  type: vesselType,
                  description: vesselDescription.trim() || "Ingen projektbeskrivning angiven än.",
                  hullDesignation: currentMember.activeVessel?.hullDesignation || "DOCKA-01",
                  status: currentMember.activeVessel?.status || "building",
                  cargo: skills.length > 0 ? skills : ["Ingen last angiven"],
                  crewStationLead: `${displayName || currentMember.displayName} (Skeppare)`,
                  crewRolesNeeded: currentMember.activeVessel?.crewRolesNeeded || ["Frontend", "LLM-ingenjör"],
                  crewCount: currentMember.activeVessel?.crewCount || 1,
                }}
              />
            </div>
          </div>
        )}

        {/* Tab 4: Seaworthy & Radar */}
        {activeTab === "seaworthy" && (
          <div className="rounded-2xl bg-[#080c14] shadow-xl shadow-black/40 p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">Länkar & Sjöduglig-Backlänk</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Länka till ditt GitHub och din portfolio. Lägg till en backlänk till opensverige.se för att erhålla mässingssigillet &quot;Sjöduglig&quot;.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  GitHub Användarnamn
                </label>
                <div className="relative">
                  <IconBrandGithub size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="t.ex. erikdev"
                    className="w-full rounded-xl bg-[#0b101d] pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 shadow-inner"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  Egen Webbplats / Portfolio
                </label>
                <div className="relative">
                  <IconWorld size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://erikdev.se"
                    className="w-full rounded-xl bg-[#0b101d] pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 shadow-inner"
                  />
                </div>
              </div>
            </div>

            {/* Radar scanner */}
            <div className="p-4 rounded-xl bg-[#0b101d] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-white block">
                  Verifiera Sjöduglig-backlänk på din sajt
                </span>
                <span className="text-[11px] text-slate-400">
                  Söker efter en aktiv länk till opensverige.se på din angivna hemsida.
                </span>
              </div>

              <button
                type="button"
                onClick={handleTestBacklink}
                disabled={isVerifyingBacklink}
                className="rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-emerald-400 px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {isVerifyingBacklink ? "Skannar sajt..." : "Skanna backlänk nu"}
              </button>
            </div>

            {(isVerifyingBacklink || backlinkResult) && (
              <SonarRadar
                isScanning={isVerifyingBacklink}
                isVerified={backlinkResult?.success}
                error={backlinkResult && !backlinkResult.success ? backlinkResult.message : null}
              />
            )}
          </div>
        )}

        {/* Tab 5: Visibility & GDPR */}
        {activeTab === "gdpr" && (
          <div className="rounded-2xl bg-[#080c14] shadow-xl shadow-black/40 p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white">Synlighet & GDPR Integritetscenter</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Strikt opt-in. Föreningens medlemsregister hålls helt separerat från denna profildatabas.
              </p>
            </div>

            {/* Visibility Options */}
            <div className="space-y-2 text-xs">
              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0a0f1c] hover:bg-[#0d1424] cursor-pointer transition-colors shadow-sm">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={visibility === "public"}
                  onChange={() => setVisibility("public")}
                  className="mt-0.5 text-emerald-500"
                />
                <div>
                  <span className="font-semibold text-white">Publik profil</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Synlig för alla på webben och indexeras för externa samarbetsförfrågningar.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0a0f1c] hover:bg-[#0d1424] cursor-pointer transition-colors shadow-sm">
                <input
                  type="radio"
                  name="visibility"
                  value="members_only"
                  checked={visibility === "members_only"}
                  onChange={() => setVisibility("members_only")}
                  className="mt-0.5 text-emerald-500"
                />
                <div>
                  <span className="font-semibold text-white">Endast inloggade medlemmar & Discord-bot (Standard)</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Endast synlig för Discord-medlemmar som loggat in samt via /hitta-kommandot.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0a0f1c] hover:bg-[#0d1424] cursor-pointer transition-colors shadow-sm">
                <input
                  type="radio"
                  name="visibility"
                  value="hidden"
                  checked={visibility === "hidden"}
                  onChange={() => setVisibility("hidden")}
                  className="mt-0.5 text-emerald-500"
                />
                <div>
                  <span className="font-semibold text-white">Dold profil (Pausad)</span>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Profilen är pausad och syns varken i katalogen eller vid sökningar.
                  </p>
                </div>
              </label>
            </div>

            {/* GDPR Rights */}
            <div className="pt-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-white block">Exportera all data (GDPR Art. 20)</span>
                  <span className="text-[11px] text-slate-400">Ladda ned din profilhistorik som en maskinläsbar JSON-fil.</span>
                </div>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <IconDownload size={14} />
                  <span>Exportera JSON</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <div>
                  <span className="text-xs font-semibold text-rose-300 block">Permanent radering (GDPR Art. 17)</span>
                  <span className="text-[11px] text-slate-400">Raderar all data och rensar dina tilldelade Discord-roller.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
                >
                  <IconTrash size={14} />
                  <span>Radera profil</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="rounded-2xl bg-[#0c121e] p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-2.5 text-rose-400 font-bold text-base">
                <IconAlertTriangle size={20} />
                <span>Bekräfta permanent radering</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Är du säker på att du vill radera din profil? Alla sparade kompetenser, länkar och ditt skepp tas bort och dina Discord-roller rensas.
              </p>
              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-xl bg-white/[0.05] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handlePermanentDelete}
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 cursor-pointer"
                >
                  Ja, radera allting
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
