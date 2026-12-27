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
  IconX,
  IconArrowUpRight,
  IconBrandDiscord,
  IconBrandGithub,
  IconCompass,
  IconCpu,
  IconShare,
  IconClock,
  IconArrowsExchange,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS, CANONICAL_LLMS } from "@/lib/data/community-data";
import { ARCHIPELAGO_HARBORS } from "@/lib/data/archipelago-harbors";
import {
  getStageMeta,
  VESSEL_PAINT_LIST,
  VESSEL_STAGE_ORDER,
  VESSEL_STAGES,
} from "@/lib/data/ship-stages";
import {
  CollaborationIntent,
  ProfileVisibility,
  VesselPaintId,
  VesselStatus,
  VesselType,
} from "@/types/member";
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
  const advanceVesselStage = useCommunityStore((state) => state.advanceVesselStage);
  const verifyBacklink = useCommunityStore((state) => state.verifyBacklink);
  const isRoleSyncing = useCommunityStore((state) => state.isRoleSyncing);

  const [activeTab, setActiveTab] = useState<"identity" | "skills" | "vessel" | "seaworthy" | "gdpr">("identity");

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

  const [vesselName, setVesselName] = useState(currentMember?.activeVessel?.name || "");
  const [vesselType, setVesselType] = useState<VesselType>(
    currentMember?.activeVessel?.type || "schooner"
  );
  const [vesselStatus, setVesselStatus] = useState<VesselStatus>(
    currentMember?.activeVessel?.status || "building"
  );
  const [vesselPaint, setVesselPaint] = useState<VesselPaintId>(
    currentMember?.activeVessel?.paintColor || "falu"
  );
  const [vesselHarbor, setVesselHarbor] = useState<string>(
    currentMember?.activeVessel?.harbor || "Smögen"
  );
  const [vesselDescription, setVesselDescription] = useState(
    currentMember?.activeVessel?.description || ""
  );

  const [isVerifyingBacklink, setIsVerifyingBacklink] = useState(false);
  const [backlinkResult, setBacklinkResult] = useState<{ success: boolean; message: string } | null>(
    null
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!currentMember) {
    return (
      <div className="py-20 px-4 text-center space-y-4 text-[#0f2331]">
        <IconAnchor size={40} className="mx-auto text-[#b3381c]" />
        <h2 className="text-xl font-bold">Ingen byggprofil aktiv ännu</h2>
        <p className="text-sm text-[#4d5c66] max-w-md mx-auto">
          Skapa din profil på 30 sekunder för att hantera din båt, hamn och evolutionsstadier.
        </p>
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white px-5 py-2.5 text-xs font-bold transition-colors"
        >
          <span>Skapa byggprofil →</span>
        </Link>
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
        status: vesselStatus,
        paintColor: vesselPaint,
        harbor: vesselHarbor,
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
        description: "Ditt sigill och certifikat är nu aktivt.",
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
    { id: "skills" as const, label: "Kunskap & AI-stack" },
    { id: "vessel" as const, label: "Skepp i Torrdocka" },
    { id: "seaworthy" as const, label: "Sjöduglig & Radar" },
    { id: "gdpr" as const, label: "Synlighet & GDPR" },
  ];

  return (
    <div className="py-10 pb-24 px-[var(--gut,20px)] max-w-5xl mx-auto text-[#0f2331]">
      {/* Studio Header */}
      <div className="mb-8 pb-6 border-b border-[#d7d5ca] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#b3381c] mb-2">
            <IconAnchor size={14} />
            <span>Båtbyggarstudion</span>
          </div>
          <h1 className="font-sans text-[clamp(28px,5vw,42px)] font-bold tracking-[-0.04em] leading-[1.04] text-[#0f2331]">
            Profil &amp; Skeppsinställningar
          </h1>
          <p className="text-[15px] text-[#4d5c66] mt-1.5">
            Hantera din synlighet i Discord, konfigurera ditt skepp och styr dina personuppgifter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveProfile()}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white font-bold text-xs px-5 py-2.5 transition-colors cursor-pointer btn-tactile"
          >
            <IconDeviceFloppy size={16} />
            <span>Spara ändringar</span>
          </button>

          <Link
            href={`/u/${currentMember.discordUsername}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2331] bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] px-4 py-2.5 rounded-full transition-colors"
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2331] bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] px-4 py-2.5 rounded-full transition-colors cursor-pointer"
          >
            <IconShare size={13} />
            <span className="hidden sm:inline">Dela</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-1 p-1 rounded-full bg-[#eeebe2] border border-[#d7d5ca] mb-8 overflow-x-auto scrollbar-none">
        {settingsTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer",
              activeTab === tab.id
                ? "bg-[#0f2331] text-white"
                : "text-[#4d5c66] hover:text-[#0f2331]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-8">
        {/* Tab 1: Identity & Discord */}
        {activeTab === "identity" && (
          <div className="rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#d7d5ca]">
              <div className="flex items-center gap-4">
                <img
                  src={currentMember.discordAvatar}
                  alt={currentMember.displayName}
                  className="h-16 w-16 rounded-[5px] object-cover border border-[#d7d5ca] bg-[#0f2331]"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#0f2331]">
                      {currentMember.displayName}
                    </h3>
                    {currentMember.isAssociationMember && (
                      <span className="text-[10px] bg-[#f7e5df] text-[#b3381c] px-2 py-0.5 rounded-[2px] font-mono uppercase">
                        Föreningsmedlem
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6c7982] font-mono mt-0.5">
                    Discord ID: {currentMember.discordUserId} · @{currentMember.discordUsername}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:items-end gap-1.5">
                <span className="text-xs font-medium text-[#4d5c66]">Samarbetsstatus i Discord:</span>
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
                    "flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer border",
                    currentMember.isOpenForCollaboration
                      ? "bg-[#dcefe2] border-[#1f6b53]/30 text-[#1f6b53]"
                      : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:text-[#0f2331]"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      currentMember.isOpenForCollaboration ? "bg-[#1f6b53]" : "bg-[#6c7982]"
                    )}
                  />
                  <span>
                    {currentMember.isOpenForCollaboration
                      ? "Öppen för samarbete (Aktiv)"
                      : "Upptagen / Bygger solo"}
                  </span>
                  {isRoleSyncing && <IconRefresh size={13} className="animate-spin" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Visningsnamn
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Plats / Stad
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="t.ex. Stockholm, Göteborg, Distans"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5 flex items-center gap-1.5">
                  <IconBrandDiscord size={13} className="text-[#5865F2]" />
                  <span>Ditt Discord-användarnamn</span>
                </label>
                <input
                  type="text"
                  value={discordUsername}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  placeholder="t.ex. mitt_discord_konto"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5 flex items-center gap-1.5">
                  <IconBrandGithub size={13} className="text-[#0f2331]" />
                  <span>Ditt GitHub-användarnamn</span>
                </label>
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="t.ex. ditt_github_konto"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Kort rubrik (Headline)
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="t.ex. Rust-utvecklare med fokus på distribuerad AI"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Biografi &amp; Bakgrund
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Berätta vad du bygger och hur du föredrar att samarbeta..."
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] leading-relaxed"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Skills & Collaboration */}
        {activeTab === "skills" && (
          <div className="rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#0f2331]">Kompetenser &amp; Teknikområden</h3>
              <p className="text-xs text-[#4d5c66] mt-0.5">
                Dessa tekniker avgör vilka sökningar i Discord (<code className="text-[#b3381c] font-mono">/hitta &lt;teknik&gt;</code>) du matchas med.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-[3px] bg-[#0f2331] px-3 py-1.5 text-xs font-mono text-white"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-white/70 hover:text-white cursor-pointer"
                  >
                    <IconX size={13} />
                  </button>
                </span>
              ))}
            </div>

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
                className="rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] flex-1"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="rounded-full bg-[#0f2331] hover:bg-[#b3381c] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                Lägg till
              </button>
            </div>

            <div className="pt-1">
              <span className="text-[11px] text-[#6c7982] mr-2 font-mono">Snabbval:</span>
              {CANONICAL_SKILLS.slice(0, 8).map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => {
                    if (!skills.includes(s.displayName)) {
                      setSkills([...skills, s.displayName]);
                    }
                  }}
                  className="inline-block text-[11px] text-[#b3381c] hover:underline mr-2.5 cursor-pointer font-mono"
                >
                  + {s.displayName}
                </button>
              ))}
            </div>

            <div className="pt-5 border-t border-[#d7d5ca] space-y-3">
              <div className="flex items-center gap-2">
                <IconCpu size={18} className="text-[#b3381c]" />
                <div>
                  <h4 className="text-sm font-bold text-[#0f2331]">Vilka LLM- och AI-modeller använder du?</h4>
                  <p className="text-xs text-[#4d5c66]">
                    Välj de modeller du aktivt bygger med i dina projekt.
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
                        "font-mono text-xs px-3 py-1.5 rounded-[3px] transition-colors border cursor-pointer flex items-center gap-1.5",
                        isSelected
                          ? "bg-[#5865F2] border-[#5865F2] text-white font-medium"
                          : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                      )}
                    >
                      <span>{llmOption}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-[#d7d5ca] space-y-3">
              <div>
                <h4 className="text-sm font-bold text-[#0f2331]">Kompetenser du söker hos en byggpartner</h4>
                <p className="text-xs text-[#4d5c66]">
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
                        "font-mono text-xs px-3 py-1.5 rounded-[3px] transition-colors border cursor-pointer",
                        active
                          ? "bg-[#f7e5df] border-[#b3381c]/50 text-[#b3381c] font-medium"
                          : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#b3381c] hover:text-[#b3381c]"
                      )}
                    >
                      {active ? "+ " : ""}
                      {s.displayName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 border-t border-[#d7d5ca] grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5 flex items-center gap-1.5">
                  <IconClock size={14} className="text-[#0f2331]" />
                  <span>Tillgänglighet &amp; Samarbetsformat</span>
                </label>
                <input
                  type="text"
                  value={commitment}
                  onChange={(e) => setCommitment(e.target.value)}
                  placeholder="t.ex. 5–10 tim/v • Kvällar & helger"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#b3381c] mb-1.5 flex items-center gap-1.5">
                  <IconArrowsExchange size={14} />
                  <span>Konkreta utbytesämnen (ett per rad)</span>
                </label>
                <textarea
                  rows={2}
                  value={exchangeTopicsInput}
                  onChange={(e) => setExchangeTopicsInput(e.target.value)}
                  placeholder="t.ex. Next.js 16 & Designsystem ↔ Rust-inferens"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#d7d5ca]">
              <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-3">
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
                        "flex flex-col text-left p-3.5 rounded-[4px] transition-colors cursor-pointer border",
                        active
                          ? "bg-[#dcefe2]/45 border-[#1f6b53]/40 text-[#0f2331]"
                          : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331]"
                      )}
                    >
                      <span className="font-bold text-[#0f2331] flex items-center justify-between">
                        <span>{item.title}</span>
                        {active && <IconCheck size={14} className="text-[#1f6b53]" />}
                      </span>
                      <span className="text-[11px] text-[#4d5c66] mt-1">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Vessel in Drydock -> Stages */}
        {activeTab === "vessel" && (
          <div className="rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0f2331] flex items-center gap-2">
                  <IconShip size={18} className="text-[#b3381c]" />
                  <span>Ditt Skepp &amp; Evolutionsstadier</span>
                </h3>
                <p className="text-xs text-[#4d5c66] mt-0.5">
                  Börja bygga i din hamn, lägg på färg &amp; detaljer, och skippa ut på öppet hav när projektet är färdigt.
                </p>
              </div>

              {getStageMeta(vesselStatus).nextStage && (
                <button
                  type="button"
                  onClick={() => {
                    const nextSt = getStageMeta(vesselStatus).nextStage!;
                    setVesselStatus(nextSt);
                    if (currentMember.activeVessel) {
                      advanceVesselStage(currentMember.activeVessel.id, nextSt, {
                        paintColor: vesselPaint,
                        harbor: vesselHarbor,
                      });
                    } else {
                      updateVessel(currentMember.id, {
                        name: vesselName.trim() || "Mitt Projekt",
                        type: vesselType,
                        status: nextSt,
                        paintColor: vesselPaint,
                        harbor: vesselHarbor,
                        description: vesselDescription,
                      });
                    }
                    toast.success(`${vesselName || "Skeppet"} → ${getStageMeta(nextSt).shortLabel}!`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#b3381c] hover:bg-[#992d14] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  <IconCompass size={14} />
                  <span>{getStageMeta(vesselStatus).nextActionLabel}</span>
                </button>
              )}
            </div>

            {/* 3 Evolution Stages Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {VESSEL_STAGE_ORDER.map((st) => {
                const meta = VESSEL_STAGES[st];
                const selected = vesselStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setVesselStatus(st)}
                    className={cn(
                      "p-3.5 rounded-[5px] border text-left transition-colors cursor-pointer",
                      selected
                        ? "bg-[#0f2331] border-[#0f2331] text-white"
                        : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                    )}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] block opacity-80">
                      STADIUM {meta.step}/3
                    </span>
                    <span className="font-bold text-xs block mt-0.5">{meta.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Projektets / Skeppets namn
                </label>
                <input
                  type="text"
                  value={vesselName}
                  onChange={(e) => setVesselName(e.target.value)}
                  placeholder="t.ex. S/Y Nordlys"
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Skeppstyp
                </label>
                <select
                  value={vesselType}
                  onChange={(e) => setVesselType(e.target.value as VesselType)}
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                >
                  <option value="sloop">Slup (Solo)</option>
                  <option value="schooner">Skonare (Team)</option>
                  <option value="galleon">Galeon (Plattform)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Hemmahamn
                </label>
                <select
                  value={vesselHarbor}
                  onChange={(e) => setVesselHarbor(e.target.value)}
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
                >
                  {ARCHIPELAGO_HARBORS.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <span className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Skrovets målarfärg (Stadium 2 &amp; 3)
                </span>
                <div className="flex flex-wrap gap-2">
                  {VESSEL_PAINT_LIST.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setVesselPaint(p.id)}
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-colors cursor-pointer",
                        vesselPaint === p.id
                          ? "border-[#0f2331] bg-[#0f2331] text-white font-bold"
                          : "border-[#d7d5ca] bg-[#f6f4ed] text-[#4d5c66] hover:border-[#0f2331]"
                      )}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/40"
                        style={{ backgroundColor: p.hex }}
                      />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Beskrivning av projektet
                </label>
                <input
                  type="text"
                  value={vesselDescription}
                  onChange={(e) => setVesselDescription(e.target.value)}
                  placeholder="t.ex. Öppet svenskspråkigt agentramverk byggt från grunden."
                  className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] px-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#6c7982] block mb-2">
                Ritningsförhandsvisning:
              </span>
              <VesselBlueprint
                vessel={{
                  id: currentMember.activeVessel?.id || "preview-vessel",
                  name: vesselName.trim() || "Namnlöst Skepp",
                  type: vesselType,
                  status: vesselStatus,
                  paintColor: vesselPaint,
                  harbor: vesselHarbor,
                  description: vesselDescription.trim() || "Ingen projektbeskrivning angiven än.",
                  hullDesignation: currentMember.activeVessel?.hullDesignation || "VARV-01",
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
          <div className="rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#0f2331]">Länkar &amp; Sjöduglig-Backlänk</h3>
              <p className="text-xs text-[#4d5c66] mt-0.5">
                Länka till ditt GitHub och din portfolio. Lägg till en backlänk till opensverige.se för att erhålla märket &quot;Sjöduglig&quot;.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  GitHub Användarnamn
                </label>
                <div className="relative">
                  <IconBrandGithub size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6c7982]" />
                  <input
                    type="text"
                    value={githubUsername}
                    onChange={(e) => setGithubUsername(e.target.value)}
                    placeholder="t.ex. dittnamn"
                    className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] pl-9 pr-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
                  Egen Webbplats / Portfolio
                </label>
                <div className="relative">
                  <IconWorld size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6c7982]" />
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://dindoman.se"
                    className="w-full rounded-[4px] bg-[#f6f4ed] border border-[#d7d5ca] pl-9 pr-3.5 py-2 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-[5px] bg-[#eeebe2] border border-[#d7d5ca] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#0f2331] block">
                  Verifiera Sjöduglig-backlänk på din sajt
                </span>
                <span className="text-[11px] text-[#4d5c66]">
                  Söker efter en aktiv länk till opensverige.se på din angivna hemsida.
                </span>
              </div>

              <button
                type="button"
                onClick={handleTestBacklink}
                disabled={isVerifyingBacklink}
                className="rounded-full bg-[#0f2331] hover:bg-[#b3381c] text-white px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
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
          <div className="rounded-[7px] bg-[#ffffff] border border-[#d7d5ca] p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#0f2331]">Synlighet &amp; GDPR Integritetscenter</h3>
              <p className="text-xs text-[#4d5c66] mt-0.5">
                Strikt opt-in. Föreningens medlemsregister hålls helt separerat från denna profildatabas.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              {[
                {
                  id: "public" as ProfileVisibility,
                  title: "Publik profil",
                  desc: "Synlig för alla på webben och i matcharen för externa samarbetsförfrågningar.",
                },
                {
                  id: "members_only" as ProfileVisibility,
                  title: "Endast medlemmar & Discord-bot (Standard)",
                  desc: "Endast synlig inom varvet samt via /hitta-kommandot.",
                },
                {
                  id: "hidden" as ProfileVisibility,
                  title: "Dold profil (Pausad)",
                  desc: "Profilen är pausad och syns varken i katalogen eller vid sökningar.",
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-start gap-3 p-3.5 rounded-[4px] bg-[#f6f4ed] hover:bg-[#eeebe2] border border-[#d7d5ca] cursor-pointer transition-colors"
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={opt.id}
                    checked={visibility === opt.id}
                    onChange={() => setVisibility(opt.id)}
                    className="mt-0.5 accent-[#b3381c]"
                  />
                  <div>
                    <span className="font-bold text-[#0f2331]">{opt.title}</span>
                    <p className="text-[#4d5c66] text-[11.5px] mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <div className="pt-4 border-t border-[#d7d5ca] space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-[#0f2331] block">Exportera all data (GDPR Art. 20)</span>
                  <span className="text-[11px] text-[#4d5c66]">Ladda ned din profilhistorik som en maskinläsbar JSON-fil.</span>
                </div>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] px-4 py-2 text-xs font-semibold text-[#0f2331] transition-colors cursor-pointer"
                >
                  <IconDownload size={14} />
                  <span>Exportera JSON</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <div>
                  <span className="text-xs font-bold text-[#b3381c] block">Permanent radering (GDPR Art. 17)</span>
                  <span className="text-[11px] text-[#4d5c66]">Raderar all data och rensar dina tilldelade roller.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f7e5df] hover:bg-[#b3381c] text-[#b3381c] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f2331]/55 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="rounded-[7px] bg-[#f6f4ed] border border-[#d7d5ca] p-6 max-w-md w-full shadow-[0_24px_56px_-18px_rgba(20,8,4,0.35)] space-y-4 text-[#0f2331]"
            >
              <div className="flex items-center gap-2.5 text-[#b3381c] font-bold text-base">
                <IconAlertTriangle size={20} />
                <span>Bekräfta permanent radering</span>
              </div>
              <p className="text-xs text-[#23333f] leading-relaxed">
                Är du säker på att du vill radera din profil? Alla sparade kompetenser, länkar och ditt skepp tas bort omedelbart.
              </p>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-full border border-[#d7d5ca] bg-[#ffffff] hover:border-[#0f2331] px-4 py-2 text-xs font-semibold text-[#0f2331] cursor-pointer"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handlePermanentDelete}
                  className="rounded-full bg-[#b3381c] hover:bg-[#0f2331] px-4 py-2 text-xs font-bold text-white cursor-pointer"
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
