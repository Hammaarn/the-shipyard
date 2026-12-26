"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Anchor, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { DiscordIcon } from "@/components/ui/icons";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_LLMS, CANONICAL_SKILLS } from "@/lib/data/community-data";
import { cn } from "@/lib/utils/cn";
import { toast } from "sonner";

const COMMITMENT_PRESETS = [
  "5–10 tim/v • Kvällar & helger",
  "10–15 tim/v • Sidoprojekt",
  "Medgrundare / Heltid på rätt projekt",
  "1–3 tim/v • Kunskapsutbyte & sparring",
];

export default function SignInPage() {
  const router = useRouter();
  const members = useCommunityStore((state) => state.members);
  const upsertBuilderProfile = useCommunityStore((state) => state.upsertBuilderProfile);

  const [displayName, setDisplayName] = useState("");
  const [headline, setHeadline] = useState("");
  const [discordUsername, setDiscordUsername] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [location, setLocation] = useState("Stockholm / Distans");
  const [commitment, setCommitment] = useState(COMMITMENT_PRESETS[0]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["TypeScript", "Next.js", "Python"]);
  const [wantedSkills, setWantedSkills] = useState<string[]>(["Rust", "UI/UX Design"]);
  const [selectedLlms, setSelectedLlms] = useState<string[]>(["Claude Sonnet 5.6", "DeepSeek-V4.1"]);
  const [exchangeTopic, setExchangeTopic] = useState("");
  const [gdprConsent, setGdprConsent] = useState(true);
  const [showDemoSwitch, setShowDemoSwitch] = useState(false);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gdprConsent) return;
    if (!displayName.trim() || !discordUsername.trim()) {
      toast.error("Fyll i ditt namn och Discord-användarnamn för att fortsätta.");
      return;
    }

    const created = upsertBuilderProfile({
      displayName,
      headline: headline || "Fullstack- & AI-byggare",
      discordUsername,
      githubUsername,
      location,
      commitment,
      skills: selectedSkills,
      knowledgeWanted: wantedSkills,
      llms: selectedLlms,
      exchangeTopics: exchangeTopic.trim() ? [exchangeTopic.trim()] : [],
      gdprConsentGiven: gdprConsent,
    });

    toast.success(`Välkommen ombord, ${created.displayName}!`, {
      description: `Din byggprofil (/u/${created.discordUsername}) är nu aktiv i matchningsmotorn.`,
    });
    router.push("/home#matchning");
  };

  return (
    <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2 border-b border-white/[0.06] pb-5">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Anchor className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Gå med i Skeppsvarvet
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Registrera din byggprofil, dina utbytesämnen och din AI-stack för att matcha direkt med svenska byggare.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreateProfile} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Namn *
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="t.ex. Karin Lindström"
                className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Discord-användarnamn *
              </label>
              <input
                type="text"
                value={discordUsername}
                onChange={(e) => setDiscordUsername(e.target.value)}
                placeholder="t.ex. karin_builds"
                className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 font-mono"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Roll & Profilrubrik
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="t.ex. Systemarkitekt & Rust-utvecklare | Bygger lokala agenter"
                className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                GitHub (valfritt)
              </label>
              <input
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="t.ex. karinlindstrom"
                className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Tillgänglighet / Tempo
              </label>
              <select
                value={commitment}
                onChange={(e) => setCommitment(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/50"
              >
                {COMMITMENT_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Skills offered */}
          <div>
            <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Kompetenser du bidrar med
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s) => {
                const active = selectedSkills.includes(s.displayName);
                return (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => toggleItem(selectedSkills, setSelectedSkills, s.displayName)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                      active
                        ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                        : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                    )}
                  >
                    {s.displayName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills wanted */}
          <div>
            <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Kunskap du söker hos en partner
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s) => {
                const active = wantedSkills.includes(s.displayName);
                return (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => toggleItem(wantedSkills, setWantedSkills, s.displayName)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                      active
                        ? "bg-amber-500/20 border-amber-400/60 text-amber-200"
                        : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                    )}
                  >
                    + {s.displayName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Stack */}
          <div>
            <span className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              AI-modeller i din arbetsflödesstack
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CANONICAL_LLMS.map((llm) => {
                const active = selectedLlms.includes(llm);
                return (
                  <button
                    key={llm}
                    type="button"
                    onClick={() => toggleItem(selectedLlms, setSelectedLlms, llm)}
                    className={cn(
                      "rounded-lg px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer",
                      active
                        ? "bg-indigo-500/20 border-indigo-400/60 text-indigo-200"
                        : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-white"
                    )}
                  >
                    {llm}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Konkret kunskapsutbyte (valfritt)
            </label>
            <input
              type="text"
              value={exchangeTopic}
              onChange={(e) => setExchangeTopic(e.target.value)}
              placeholder="t.ex. Next.js-arkitektur ↔ Lokal Rust-inferens & eval"
              className="w-full rounded-xl border border-white/10 bg-[#070b14] px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* GDPR Consent Checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-slate-400 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={gdprConsent}
              onChange={(e) => setGdprConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
            />
            <span className="text-[11px] leading-relaxed">
              Jag samtycker till att OpenSverige sparar min lokalt publicerade byggprofil enligt mina valda synlighetsinställningar. Föreningens medlemsregister samkörs inte utan uttryckligt godkännande.
            </span>
          </label>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="submit"
              disabled={!gdprConsent}
              className="flex-1 btn-tactile inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <DiscordIcon className="h-4 w-4" />
              <span>Skapa byggprofil &amp; matcha</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <Link
              href="/profil/installningar"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-4 py-3 text-xs font-semibold text-slate-200 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>Redigera nuvarande profil</span>
            </Link>
          </div>
        </form>

        {/* Secondary collapsed profile preview switcher */}
        <div className="pt-3 border-t border-white/[0.06] space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>GDPR Art. 6(1)(a) Samtycke • <Link href="/om-integritet" className="text-emerald-400 hover:underline">Integritetspolicy</Link></span>
            </span>

            <button
              type="button"
              onClick={() => setShowDemoSwitch((s) => !s)}
              className="text-slate-400 hover:text-slate-200 underline cursor-pointer"
            >
              {showDemoSwitch ? "Dölj profilväljare" : "Byt aktiv profil"}
            </button>
          </div>

          {showDemoSwitch && (
            <div className="flex items-center gap-2 pt-1">
              <select
                value={members[0]?.id || "m-current"}
                onChange={(e) => {
                  useCommunityStore.setState({ currentMemberId: e.target.value });
                  toast.success("Aktiv byggprofil uppdaterad");
                  router.push("/profil/installningar");
                }}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.displayName} (@{m.discordUsername}) — {m.skills.slice(0, 2).join(", ")}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
    </div>
  );
}
