"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Anchor, ShieldCheck, ArrowRight, Sparkles, MapPin } from "lucide-react";
import { DiscordIcon } from "@/components/ui/icons";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_LLMS, CANONICAL_SKILLS } from "@/lib/data/community-data";
import { SAILOR_PORT_PRESETS } from "@/lib/data/archipelago-harbors";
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
  const oauthConfigured = useCommunityStore((state) => state.oauthConfigured);
  const syncFromServer = useCommunityStore((state) => state.syncFromServer);

  const [displayName, setDisplayName] = useState("");
  const [headline, setHeadline] = useState("");
  const [discordUsername, setDiscordUsername] = useState("");
  const [githubUsername, setGithubUsername] = useState("");
  const [location, setLocation] = useState("Smögen");
  const [commitment, setCommitment] = useState(COMMITMENT_PRESETS[0]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["TypeScript", "Next.js", "Python"]);
  const [wantedSkills, setWantedSkills] = useState<string[]>(["Rust", "UI/UX Design"]);
  const [selectedLlms, setSelectedLlms] = useState<string[]>(["Claude Sonnet 5.6", "DeepSeek-V4.1"]);
  const [exchangeTopic, setExchangeTopic] = useState("");
  const [gdprConsent, setGdprConsent] = useState(true);
  const [showDemoSwitch, setShowDemoSwitch] = useState(false);

  useEffect(() => {
    void syncFromServer();
    if (typeof window !== "undefined") {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get("oauth") === "unconfigured") {
        toast.info("Discord OAuth kräver DISCORD_CLIENT_ID — fyll i snabbprofilen nedan.");
      } else if (qs.get("oauth") === "failed" || qs.get("oauth") === "error") {
        toast.error("Discord-inloggningen avbröts. Försök igen eller skapa profil lokalt.");
      }
    }
  }, [syncFromServer]);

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
    <div className="space-y-6 text-[#0f2331]">
      {/* Header */}
      <div className="space-y-2 border-b border-[#d7d5ca] pb-5">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-[5px] bg-[#0f2331] text-white shrink-0">
            <Anchor className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2331] tracking-[-0.03em]">
              Gå med i Skeppsvarvet
            </h1>
            <p className="text-xs sm:text-sm text-[#4d5c66] mt-0.5">
              Välj skärgårdshamn, registrera din byggprofil och AI-stack — eller anslut via Discord OAuth.
            </p>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
          <a
            href="/api/auth/discord/login"
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#5865F2] hover:bg-[#4752c4] px-4 py-2 text-xs font-bold text-white transition-colors btn-tactile"
          >
            <DiscordIcon className="h-4 w-4 text-white" />
            <span>
              {oauthConfigured ? "Logga in med Discord OAuth →" : "Logga in med Discord (kräver OAuth-env)"}
            </span>
          </a>
          <span className="font-mono text-[10.5px] text-[#6c7982]">
            Eller mönstra på direkt nedan på 30 sek
          </span>
        </div>
      </div>

      <form onSubmit={handleCreateProfile} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              Namn *
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="t.ex. Karin Lindström"
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
              required
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              Discord-användarnamn *
            </label>
            <input
              type="text"
              value={discordUsername}
              onChange={(e) => setDiscordUsername(e.target.value)}
              placeholder="t.ex. karin_builds"
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] font-mono"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              Roll &amp; Profilrubrik
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="t.ex. Systemarkitekt & Rust-utvecklare | Bygger lokala agenter"
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              GitHub (valfritt)
            </label>
            <input
              type="text"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="t.ex. karinlindstrom"
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331] font-mono"
            />
          </div>

          <div>
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              Tillgänglighet / Tempo
            </label>
            <select
              value={commitment}
              onChange={(e) => setCommitment(e.target.value)}
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
            >
              {COMMITMENT_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
              Skärgårdshamn / Stad
            </label>
            <div className="space-y-2">
              <div className="relative">
                <MapPin className="h-3.5 w-3.5 text-[#b3381c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="t.ex. Smögen, Sandhamn eller Göteborg"
                  className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] pl-8 pr-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAILOR_PORT_PRESETS.map((port) => (
                  <button
                    key={port}
                    type="button"
                    onClick={() => setLocation(port)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10.5px] font-mono border transition-colors cursor-pointer",
                      location === port
                        ? "bg-[#b3381c] border-[#b3381c] text-white"
                        : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                    )}
                  >
                    {port}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Skills offered */}
        <div>
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-2">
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
                      ? "bg-[#0f2331] border-[#0f2331] text-white font-medium"
                      : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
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
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#b3381c] mb-2">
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
                      ? "bg-[#f7e5df] border-[#b3381c]/50 text-[#b3381c] font-medium"
                      : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#b3381c] hover:text-[#b3381c]"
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
          <span className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-2">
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
                      : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66] hover:border-[#0f2331] hover:text-[#0f2331]"
                  )}
                >
                  {llm}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4d5c66] mb-1.5">
            Konkret kunskapsutbyte (valfritt)
          </label>
          <input
            type="text"
            value={exchangeTopic}
            onChange={(e) => setExchangeTopic(e.target.value)}
            placeholder="t.ex. Next.js-arkitektur ↔ Lokal Rust-inferens & eval"
            className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3.5 py-2.5 text-xs text-[#0f2331] placeholder-[#6c7982] focus:outline-none focus:border-[#0f2331]"
          />
        </div>

        {/* GDPR Consent Checkbox */}
        <label className="flex items-start gap-2.5 text-xs text-[#4d5c66] cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={gdprConsent}
            onChange={(e) => setGdprConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-[#d7d5ca] accent-[#b3381c]"
          />
          <span className="text-[11.5px] leading-relaxed">
            Jag samtycker till att OpenSverige sparar min lokalt publicerade byggprofil enligt mina valda synlighetsinställningar. Föreningens medlemsregister samkörs inte utan uttryckligt godkännande.
          </span>
        </label>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={!gdprConsent}
            className="flex-1 btn-tactile inline-flex items-center justify-center gap-2 rounded-[4px] bg-[#0f2331] hover:bg-[#b3381c] disabled:opacity-50 px-5 py-3 text-sm font-bold text-white cursor-pointer"
          >
            <DiscordIcon className="h-4 w-4 text-white" />
            <span>Skapa byggprofil &amp; matcha</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            href="/profil/installningar"
            className="inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] px-4 py-3 text-xs font-bold text-[#0f2331] transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#b3381c]" />
            <span>Redigera nuvarande profil</span>
          </Link>
        </div>
      </form>

      {/* Secondary collapsed profile preview switcher */}
      <div className="pt-3 border-t border-[#d7d5ca] space-y-2">
        {/* Empty state or profile preview switcher */}
        <div className="flex items-center justify-between text-[11px] text-[#6c7982]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1f6b53]" />
            <span>
              GDPR Art. 6(1)(a) Samtycke ·{" "}
              <Link href="/om-integritet" className="text-[#b3381c] hover:underline">
                Integritetspolicy
              </Link>
            </span>
          </span>

          {members.length > 0 && (
            <button
              type="button"
              onClick={() => setShowDemoSwitch((s) => !s)}
              className="text-[#4d5c66] hover:text-[#0f2331] underline cursor-pointer"
            >
              {showDemoSwitch ? "Dölj profilväljare" : "Byt aktiv profil"}
            </button>
          )}
        </div>

        {showDemoSwitch && members.length > 0 && (
          <div className="flex items-center gap-2 pt-1">
            <select
              value={members[0]?.id || ""}
              onChange={(e) => {
                useCommunityStore.setState({ currentMemberId: e.target.value });
                toast.success("Aktiv byggprofil uppdaterad");
                router.push("/profil/installningar");
              }}
              className="w-full rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] px-3 py-2 text-xs text-[#0f2331] focus:outline-none focus:border-[#0f2331]"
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
