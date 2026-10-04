"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Anchor,
  Compass,
  Ship,
  Sparkles,
  Save,
  CheckCircle2,
  AlertTriangle,
  Download,
  Trash2,
  Globe,
  Radio,
  RefreshCw,
  ShieldCheck,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS } from "@/lib/data/community-data";
import { CollaborationIntent, ProfileVisibility, VesselType } from "@/types/member";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";
import { SonarRadar } from "@/components/vessel/sonar-radar";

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

  // Local form state
  const [displayName, setDisplayName] = useState(currentMember?.displayName || "");
  const [headline, setHeadline] = useState(currentMember?.headline || "");
  const [bio, setBio] = useState(currentMember?.bio || "");
  const [location, setLocation] = useState(currentMember?.location || "");
  const [skills, setSkills] = useState<string[]>(currentMember?.skills || []);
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

  // Notification / Modal states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!currentMember) {
    return (
      <div className="py-20 text-center">
        <p className="text-slate-400">Ingen aktiv medlemsprofil laddad.</p>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateMemberProfile(currentMember.id, {
      displayName,
      headline,
      bio,
      location,
      skills,
      seeking,
      githubUsername,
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

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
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
      setBacklinkResult({ success: false, message: "Ange din webbplatsadress först." });
      return;
    }
    setIsVerifyingBacklink(true);
    setBacklinkResult(null);
    const res = await verifyBacklink(currentMember.id, websiteUrl);
    setBacklinkResult(res);
    setIsVerifyingBacklink(false);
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
  };

  const handlePermanentDelete = () => {
    deleteMemberProfile(currentMember.id);
    setShowDeleteModal(false);
    router.push("/medlemmar");
  };

  // Completion metrics (Zeigarnik Effect & Goal-Gradient Effect)
  const completionItems = [
    {
      id: "discord",
      label: "Discord-konto anslutet",
      targetId: "sektion-identitet",
      isComplete: Boolean(currentMember.discordUserId),
      points: 20,
    },
    {
      id: "bio",
      label: "Rubrik & biografi ifylld",
      targetId: "sektion-identitet",
      isComplete: Boolean(headline.trim() && bio.trim()),
      points: 20,
    },
    {
      id: "skills",
      label: "Minst 3 tekniker valda",
      targetId: "sektion-fardigheter",
      isComplete: skills.length >= 3,
      points: 20,
    },
    {
      id: "vessel",
      label: "Skepp/Projekt i docka",
      targetId: "sektion-skepp",
      isComplete: Boolean(vesselName.trim() && vesselDescription.trim()),
      points: 20,
    },
    {
      id: "backlink",
      label: "Sjöduglig-backlänk verifierad",
      targetId: "sektion-radar",
      isComplete: Boolean(currentMember.hasVerifiedBacklink),
      points: 20,
    },
  ];

  const seaworthinessScore = completionItems.reduce(
    (acc, item) => (item.isComplete ? acc + item.points : acc),
    0
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative min-h-screen py-10 pb-36 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Studio Header */}
      <div className="mb-6 pb-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-2">
            <Anchor className="h-3.5 w-3.5" />
            <span>Båtbyggarstudion & Profilhantering</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Profilinställningar</h1>
          <p className="text-sm text-slate-400 mt-1">
            Hantera din synlighet i Discord och på opensverige.se, anpassa ditt skepp och kontrollera dina personuppgifter.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSaveProfile}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition-all btn-tactile"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saveSuccess ? "Sparad!" : "Spara ändringar"}</span>
          </button>

          <Link
            href={`/u/${currentMember.discordUsername}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-xl transition-colors"
          >
            <span>Visa min publika profil</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-70" />
          </Link>
        </div>
      </div>

      {/* Seaworthiness Meter Card (Zeigarnik Effect & Goal Gradient) */}
      <div className="mb-6 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 via-[#0c121e] to-emerald-950/20 p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-cyan-400 font-bold">
                  Sjöduglighetsmätare
                </span>
                <span className="rounded-full bg-cyan-500/20 border border-cyan-500/40 px-2 py-0.5 text-xs font-mono font-bold text-cyan-300">
                  {seaworthinessScore}% Sjöduglig
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {seaworthinessScore === 100
                  ? "Skeppet är fullt riggat och redo för vilken ocean som helst!"
                  : seaworthinessScore >= 80
                  ? "Sjösättningsklar! Nästan alla moduler är besiktade."
                  : "Under konstruktion i torrdockan — slutför stegen nedan för bästa matchning."}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar Track */}
        <div className="h-2 w-full rounded-full bg-slate-800/80 overflow-hidden mb-3">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${seaworthinessScore}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 shadow-[0_0_12px_rgba(45,212,191,0.5)]"
          />
        </div>

        {/* Milestone Checklist Chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {completionItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.targetId)}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer",
                item.isComplete
                  ? "bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-950/60"
                  : "bg-slate-900/60 border border-slate-700/60 text-slate-400 hover:border-slate-500 hover:text-slate-200"
              )}
            >
              {item.isComplete ? (
                <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-slate-600 shrink-0" />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sticky Section Navigation Rail (Jakob's & Fitts's Law) */}
      <div className="sticky top-16 z-20 -mx-4 sm:mx-0 px-4 sm:px-0 py-2 bg-[#070b14]/90 backdrop-blur-md border-b border-white/[0.06] mb-6 overflow-x-auto flex items-center gap-2 no-scrollbar">
        <button
          type="button"
          onClick={() => scrollToSection("sektion-identitet")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          1. Identitet
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("sektion-fardigheter")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          2. Färdigheter
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("sektion-skepp")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          3. Skepp i Docka
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("sektion-radar")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          4. Sjöduglig-Radar
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("sektion-synlighet")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          5. Synlighet
        </button>
        <button
          type="button"
          onClick={() => scrollToSection("sektion-gdpr")}
          className="rounded-lg bg-slate-800/60 hover:bg-slate-700/80 px-2.5 py-1 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          6. GDPR Integritet
        </button>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Section 1: Discord Identity & Collaboration Toggle */}
        <div id="sektion-identitet" className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm scroll-mt-28">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
            <div className="flex items-center gap-4">
              <img
                src={currentMember.discordAvatar}
                alt={currentMember.displayName}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-700"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-white">
                    {currentMember.displayName}
                  </h2>
                  {currentMember.isAssociationMember && (
                    <span className="text-xs rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 px-2 py-0.5">
                      🌟 Föreningsmedlem
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Discord ID: {currentMember.discordUserId} • @{currentMember.discordUsername}
                </p>
              </div>
            </div>

            {/* Tactical Status Switch */}
            <div className="flex flex-col sm:items-end gap-1">
              <span className="text-xs font-semibold text-slate-400">Samarbetsstatus i Discord:</span>
              <button
                type="button"
                onClick={() => toggleCollaboration(currentMember.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all border shadow-sm",
                  currentMember.isOpenForCollaboration
                    ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800"
                )}
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    currentMember.isOpenForCollaboration ? "bg-emerald-400 animate-pulse" : "bg-slate-600"
                  )}
                />
                <span>
                  {currentMember.isOpenForCollaboration
                    ? "Öppen för samarbete (🟢 Roll aktiv)"
                    : "Upptagen / Bygger (Ingen roll)"}
                </span>
                {isRoleSyncing && <RefreshCw className="h-3 w-3 animate-spin text-cyan-400" />}
              </button>
            </div>
          </div>

          {/* Form Fields: Display Name, Headline, Bio, Location */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Visningsnamn
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Plats / Region
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="t.ex. Stockholm, Göteborg, Malmö, Distans"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Kort rubrik (Headline)
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="t.ex. Rust-utvecklare med fokus på distribuerad AI och micro-SaaS"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Biografi & Bakgrund
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Berätta lite om vad du bygger, vad du brinner för och hur du gillar att samarbeta..."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Skills & Competencies */}
        <div id="sektion-fardigheter" className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm scroll-mt-28">
          <h2 className="text-base font-bold text-white mb-1">
            Kompetenser & Teknikområden
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Dessa tekniker avgör vilka sökningar i Discord (`/hitta &lt;teknik&gt;`) du visas på och vilka roller som tilldelas.
          </p>

          {/* Active Skills Pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-slate-400 hover:text-rose-400"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          {/* Add skill input + Quick recommendations */}
          <div className="flex gap-2 mb-4">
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
              className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none flex-1"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              Lägg till
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800/60">
            <span className="text-[11px] text-slate-500 mr-2">Snabbval:</span>
            {CANONICAL_SKILLS.slice(0, 8).map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => {
                  if (!skills.includes(s.displayName)) {
                    setSkills([...skills, s.displayName]);
                  }
                }}
                className="inline-block text-[11px] text-emerald-400 hover:underline mr-2.5"
              >
                + {s.displayName}
              </button>
            ))}
          </div>
        </div>

        {/* Section 3: Collaboration Intent ("Vad söker du?") */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm">
          <h2 className="text-base font-bold text-white mb-1">
            Samarbetsavsikter
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Välj vad du är mest intresserad av att hitta i communityt just nu.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { id: "team" as CollaborationIntent, title: "Lagkamrater till hackathon / projekt", desc: "Jag vill bygga i team" },
              { id: "mentor" as CollaborationIntent, title: "Söker en erfaren mentor", desc: "Vill ha råd och teknisk vägledning" },
              { id: "mentee" as CollaborationIntent, title: "Erbjuder mentorskap", desc: "Hjälper gärna juniora byggare att växa" },
              { id: "project" as CollaborationIntent, title: "Söker ett öppet projekt att bidra till", desc: "Har tid och vill skriva kod" },
              { id: "co_founder" as CollaborationIntent, title: "Söker en medgrundare", desc: "Validerar idé och letar partner" },
            ].map((item) => {
              const active = seeking.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSeekingIntent(item.id)}
                  className={cn(
                    "flex flex-col text-left p-3.5 rounded-xl border transition-all",
                    active
                      ? "border-emerald-500/50 bg-emerald-950/20 text-white"
                      : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700"
                  )}
                >
                  <span className="font-semibold text-emerald-300 flex items-center justify-between">
                    <span>{item.title}</span>
                    {active && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">{item.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 4: The Vessel Builder (A Boat is a Project!) */}
        <div id="sektion-skepp" className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-[#0c121e] to-[#070b12] p-6 shadow-sm scroll-mt-28">
          <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-base">
              <Ship className="h-5 w-5 text-cyan-400" />
              <span>Ditt Skepp i Varvet (Projekt)</span>
            </div>
            {currentMember.activeVessel?.status === "building" && (
              <button
                type="button"
                onClick={() => launchVessel(currentMember.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:opacity-90 transition-opacity shadow-sm"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Sätt segel! (Skeppa projekt)</span>
              </button>
            )}
          </div>
          <p className="text-xs text-slate-400 mb-6">
            Ett skepp representerar ett projekt eller en idé du bygger. När skeppet är färdigbyggt sätter du segel ut på havet.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Skeppets / Projektets namn
              </label>
              <input
                type="text"
                value={vesselName}
                onChange={(e) => setVesselName(e.target.value)}
                placeholder="t.ex. S/Y Polstjärnan (OpenLLM-Sverige)"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Skeppstyp
              </label>
              <select
                value={vesselType}
                onChange={(e) => setVesselType(e.target.value as VesselType)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="sloop">Sloop / Eka (1–2 byggare, snabbt hack)</option>
                <option value="schooner">Skonare (2–4 besättning, ramverk)</option>
                <option value="galleon">Galeon (Full besättning, plattform)</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Kort beskrivning av projektet
              </label>
              <input
                type="text"
                value={vesselDescription}
                onChange={(e) => setVesselDescription(e.target.value)}
                placeholder="t.ex. Ett öppet svenskspråkigt agentramverk optimerat för lokala modeller."
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {/* Live Interactive Blueprint Preview (State-of-the-Art Frontend Craft) */}
            <div className="sm:col-span-3 mt-2 pt-4 border-t border-cyan-900/40">
              <span className="block text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-bold mb-2">
                Realtidsförhandsvisning av Varvsritning:
              </span>
              <VesselBlueprint
                vessel={{
                  id: currentMember.activeVessel?.id || "preview-vessel",
                  name: vesselName.trim() || "Namnlöst Skepp",
                  type: vesselType,
                  description: vesselDescription.trim() || "Ingen projektbeskrivning angiven än.",
                  hullDesignation: currentMember.activeVessel?.hullDesignation || "DOCKA-01",
                  status: currentMember.activeVessel?.status || "building",
                  cargo: skills.length > 0 ? skills : ["Ingen last lastad"],
                  crewStationLead: `${displayName || currentMember.displayName} (Skeppare)`,
                  crewRolesNeeded: currentMember.activeVessel?.crewRolesNeeded || ["Rorsman", "Maskinist"],
                  crewCount: currentMember.activeVessel?.crewCount || 1,
                }}
              />
            </div>
          </div>
        </div>

        {/* Section 5: Links & Backlink Verification */}
        <div id="sektion-radar" className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm scroll-mt-28">
          <h2 className="text-base font-bold text-white mb-1">
            Länkar & &quot;Sjöduglig&quot; Backlink
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            Länka till din GitHub och portfolio. Om du lägger till en backlänk till OpenSverige på din hemsida får du märket &quot;Sjöduglig&quot;.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                GitHub Användarnamn
              </label>
              <div className="relative">
                <GithubIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="t.ex. erikdev"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Egen Webbplats / Portfolio
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://erikdev.se"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
              <div>
                <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <Anchor className="h-4 w-4 text-emerald-400" />
                  <span>Verifiera &quot;Sjöduglig&quot;-backlänk</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Har du lagt till en länk till opensverige.se på din hemsida? Klicka för att kontrollera.
                </p>
              </div>

              <button
                type="button"
                onClick={handleTestBacklink}
                disabled={isVerifyingBacklink}
                className="rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap btn-tactile"
              >
                {isVerifyingBacklink ? "Undersöker sajt..." : "Testa backlänk nu"}
              </button>
            </div>

            {/* Radar Sonar Visualizer (State-of-the-Art Frontend Craft) */}
            {(isVerifyingBacklink || backlinkResult) && (
              <div className="sm:col-span-2 mt-2">
                <SonarRadar
                  isScanning={isVerifyingBacklink}
                  isVerified={backlinkResult?.success}
                  error={backlinkResult && !backlinkResult.success ? backlinkResult.message : null}
                />
              </div>
            )}
          </div>
        </div>

        {/* Section 6: Visibility Settings */}
        <div id="sektion-synlighet" className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm scroll-mt-28">
          <h2 className="text-base font-bold text-white mb-1">
            Synlighetsinställningar
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            Du väljer själv var och hur dina uppgifter ska visas (strikt opt-in).
          </p>

          <div className="space-y-3 text-xs">
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800 bg-slate-900/40 cursor-pointer hover:bg-slate-900/80 transition-colors">
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={visibility === "public"}
                onChange={() => setVisibility("public")}
                className="mt-0.5 text-emerald-500 focus:ring-emerald-500"
              />
              <div>
                <span className="font-semibold text-white">Publik profil</span>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Synlig för alla på webben, indexeras för portfolio- och sökresultat. Kan delas som länk till externa projekt.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800 bg-slate-900/40 cursor-pointer hover:bg-slate-900/80 transition-colors">
              <input
                type="radio"
                name="visibility"
                value="members_only"
                checked={visibility === "members_only"}
                onChange={() => setVisibility("members_only")}
                className="mt-0.5 text-emerald-500 focus:ring-emerald-500"
              />
              <div>
                <span className="font-semibold text-white">Endast inloggade medlemmar & Discord-bot (Rekommenderat)</span>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Endast synlig för Discord-medlemmar som loggar in på opensverige.se samt via `/hitta`-kommandot i Discord.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-800 bg-slate-900/40 cursor-pointer hover:bg-slate-900/80 transition-colors">
              <input
                type="radio"
                name="visibility"
                value="hidden"
                checked={visibility === "hidden"}
                onChange={() => setVisibility("hidden")}
                className="mt-0.5 text-emerald-500 focus:ring-emerald-500"
              />
              <div>
                <span className="font-semibold text-white">Dold profil (Pausad)</span>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Profilen är pausad och visas varken i katalogen eller vid Discord-sökningar.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Section 7: Discord Role Sync Log */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c121e] p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-emerald-400" />
              <span>Discord Rollsynkroniseringslogg</span>
            </h2>
            <span className="text-[11px] font-mono text-emerald-400">Automatisk sync aktiv</span>
          </div>

          <div className="rounded-xl border border-slate-800/80 bg-slate-950 p-3 space-y-2 font-mono text-xs">
            {roleSyncLogs.slice(0, 4).map((log, index) => (
              <div key={index} className="flex items-center justify-between text-slate-400 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600">[{log.timestamp}]</span>
                  <span className={log.action === "added" ? "text-emerald-400" : "text-rose-400"}>
                    {log.action === "added" ? "+" : "-"} Roll: {log.roleName}
                  </span>
                </div>
                <span className="text-slate-600">Status: OK</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 8: GDPR Privacy Center (Data Portability & Erasure) */}
        <div id="sektion-gdpr" className="rounded-2xl border border-rose-900/30 bg-rose-950/10 p-6 shadow-sm scroll-mt-28">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-base mb-1">
            <ShieldCheck className="h-5 w-5" />
            <span>GDPR Integritetscenter & Dina Rättigheter</span>
          </div>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Föreningen OpenSverige följer GDPR strikt. Du har absolut kontroll över din data. 
            Föreningens medlemsregister hålls helt separerat från denna profildatabas.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-rose-900/30">
            <div>
              <p className="text-xs font-semibold text-white">Ladda ned all din data (GDPR Art. 20)</p>
              <p className="text-[11px] text-slate-400">Exportera hela din profilhistorik som en maskinläsbar JSON-fil.</p>
            </div>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap btn-tactile"
            >
              <Download className="h-4 w-4" />
              <span>Ladda ned JSON</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 mt-4 border-t border-rose-900/30">
            <div>
              <p className="text-xs font-semibold text-rose-300">Permanent radering (GDPR Art. 17)</p>
              <p className="text-[11px] text-slate-400">Raderar all profildata från databasen och tar bort alla tilldelade Discord-roller.</p>
            </div>

            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap btn-tactile"
            >
              <Trash2 className="h-4 w-4" />
              <span>Radera min profil permanent</span>
            </button>
          </div>
        </div>

        {/* Floating Save Dock (Fixed Bottom Bar with high-contrast glass pill) */}
        <div className="fixed bottom-6 inset-x-4 max-w-xl mx-auto z-30 flex items-center justify-between gap-4 p-3.5 px-5 rounded-2xl border border-white/10 bg-[#070b14]/92 backdrop-blur-xl shadow-2xl shadow-cyan-950/40">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            {saveSuccess ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5 animate-fadeIn">
                <CheckCircle2 className="h-4 w-4" />
                <span>Profilen har sparats!</span>
              </span>
            ) : (
              <span className="text-slate-400">Glöm inte att spara dina ändringar</span>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition-all btn-tactile"
          >
            <Save className="h-4 w-4" />
            <span>Spara ändringar</span>
          </button>
        </div>
      </form>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="rounded-2xl border border-rose-500/40 bg-[#0c121e] p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-400 font-bold text-lg">
                <AlertTriangle className="h-6 w-6 text-rose-400" />
                <span>Bekräfta permanent radering</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Är du säker på att du vill radera din profil? Alla dina sparade kompetenser, länkar och ditt skepp tas bort permanent. Dina Discord-roller rensas också.
              </p>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Avbryt
                </button>
                <button
                  type="button"
                  onClick={handlePermanentDelete}
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30"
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
