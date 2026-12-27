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
  const [location] = useState("Stockholm / Distans");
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
    <div className="space-y-6 text-[#151515]">
      {/* Header */}
      <div className="space-y-2 border-b border-[#e4e2dc] pb-5">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] bg-[#151515] text-white shrink-0">
            <Anchor className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#151515] tracking-[-0.03em]">
              Gå med i Skeppsvarvet
            </h1>
            <p className="text-xs sm:text-sm text-[#5b5651] mt-0.5">
              Registrera din byggprofil, dina utbytesämnen och din AI-stack för att matcha direkt med svenska byggare.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleCreateProfile} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
              Namn *
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="t.ex. Karin Lindström"
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515]"
              required
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
              Discord-användarnamn *
            </label>
            <input
              type="text"
              value={discordUsername}
              onChange={(e) => setDiscordUsername(e.target.value)}
              placeholder="t.ex. karin_builds"
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515] font-mono"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
              Roll &amp; Profilrubrik
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="t.ex. Systemarkitekt & Rust-utvecklare | Bygger lokala agenter"
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515]"
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
              GitHub (valfritt)
            </label>
            <input
              type="text"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="t.ex. karinlindstrom"
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515] font-mono"
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
              Tillgänglighet / Tempo
            </label>
            <select
              value={commitment}
              onChange={(e) => setCommitment(e.target.value)}
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] focus:outline-none focus:border-[#151515]"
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
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-2">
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
                    "rounded-[3px] px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer",
                    active
                      ? "bg-[#151515] border-[#151515] text-white font-medium"
                      : "bg-[#fbfaf7] border-[#e4e2dc] text-[#5b5651] hover:border-[#151515] hover:text-[#151515]"
                  )}
                >
                  {active ? "✓ " : ""}
                  {s.displayName}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills wanted */}
        <div>
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#b72c07] mb-2">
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
                    "rounded-[3px] px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer",
                    active
                      ? "bg-[#f6e3dc] border-[#b72c07]/50 text-[#b72c07] font-medium"
                      : "bg-[#fbfaf7] border-[#e4e2dc] text-[#5b5651] hover:border-[#b72c07] hover:text-[#b72c07]"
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
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-2">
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
                    "rounded-[3px] px-2.5 py-1.5 text-xs font-mono border transition-colors cursor-pointer",
                    active
                      ? "bg-[#5865F2] border-[#5865F2] text-white font-medium"
                      : "bg-[#fbfaf7] border-[#e4e2dc] text-[#5b5651] hover:border-[#151515] hover:text-[#151515]"
                  )}
                >
                  {llm}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#5b5651] mb-1.5">
            Konkret kunskapsutbyte (valfritt)
          </label>
          <input
            type="text"
            value={exchangeTopic}
            onChange={(e) => setExchangeTopic(e.target.value)}
            placeholder="t.ex. Next.js-arkitektur ↔ Lokal Rust-inferens & eval"
            className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3.5 py-2.5 text-xs text-[#151515] placeholder-[#767169] focus:outline-none focus:border-[#151515]"
          />
        </div>

        {/* GDPR Consent Checkbox */}
        <label className="flex items-start gap-2.5 text-xs text-[#5b5651] cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={gdprConsent}
            onChange={(e) => setGdprConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#e4e2dc] accent-[#b72c07]"
          />
          <span className="text-[11.5px] leading-relaxed">
            Jag samtycker till att OpenSverige sparar min lokalt publicerade byggprofil enligt mina valda synlighetsinställningar. Föreningens medlemsregister samkörs inte utan uttryckligt godkännande.
          </span>
        </label>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={!gdprConsent}
            className="flex-1 btn-tactile inline-flex items-center justify-center gap-2 rounded-[4px] bg-[#151515] hover:bg-[#b72c07] disabled:opacity-50 px-5 py-3 text-sm font-bold text-white cursor-pointer"
          >
            <DiscordIcon className="h-4 w-4 text-white" />
            <span>Skapa byggprofil &amp; matcha</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            href="/profil/installningar"
            className="inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] hover:border-[#151515] px-4 py-3 text-xs font-bold text-[#151515] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#b72c07]" />
            <span>Redigera nuvarande profil</span>
          </Link>
        </div>
      </form>

      {/* Secondary collapsed profile preview switcher */}
      <div className="pt-3 border-t border-[#e4e2dc] space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#767169]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#2a7743]" />
            <span>
              GDPR Art. 6(1)(a) Samtycke ·{" "}
              <Link href="/om-integritet" className="text-[#b72c07] hover:underline">
                Integritetspolicy
              </Link>
            </span>
          </span>

          <button
            type="button"
            onClick={() => setShowDemoSwitch((s) => !s)}
            className="text-[#5b5651] hover:text-[#151515] underline cursor-pointer"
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
              className="w-full rounded-[4px] border border-[#e4e2dc] bg-[#fbfaf7] px-3 py-2 text-xs text-[#151515] focus:outline-none focus:border-[#151515]"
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
