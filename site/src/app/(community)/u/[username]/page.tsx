"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import {
  IconAnchor,
  IconCompass,
  IconShip,
  IconSparkles,
  IconExternalLink,
  IconWorld,
  IconCircleCheck,
  IconBrandDiscord,
  IconBrandGithub,
  IconShieldCheck,
  IconArrowLeft,
  IconStack2,
  IconMapPin,
  IconCpu,
  IconShare,
  IconClock,
  IconArrowsExchange,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";

export default function MemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = use(params);
  const username = decodeURIComponent(resolvedParams.username);

  const getMemberByUsername = useCommunityStore((state) => state.getMemberByUsername);
  const currentMember = useCommunityStore((state) => state.getCurrentMember());

  const member = useMemo(() => {
    return getMemberByUsername(username);
  }, [username, getMemberByUsername]);

  if (!member || member.visibility === "hidden") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <IconAnchor size={48} className="text-slate-600 mb-4 animate-bounce" />
        <h1 className="text-2xl font-bold text-white">Skeppet hittades inte</h1>
        <p className="mt-2 text-slate-400 max-w-sm text-sm">
          Det finns ingen aktiv medlemsprofil med användarnamnet &quot;{username}&quot;, eller så har profilen dolts av medlemmen.
        </p>
        <Link
          href="/medlemmar"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] px-4 py-2 text-xs font-semibold text-white transition-colors border border-white/10"
        >
          <IconArrowLeft size={16} />
          <span>Tillbaka till Varvskatalogen</span>
        </Link>
      </div>
    );
  }

  const isOwnProfile = currentMember?.id === member.id;

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Back Button */}
      <Link
        href="/medlemmar"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6 transition-colors font-mono"
      >
        <IconArrowLeft size={15} />
        <span>Tillbaka till alla medlemmar</span>
      </Link>

      {/* Main Profile Showcase Card */}
      <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#070c16] shadow-2xl">
        {/* Cover Canvas Area */}
        <div className="relative h-40 sm:h-52 w-full bg-gradient-to-r from-emerald-950/40 via-cyan-950/30 to-[#070c16] border-b border-white/[0.06] p-6 flex items-end justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

          {member.activeVessel && (
            <div className="relative z-10 hidden sm:flex items-center gap-2 rounded-full bg-[#060a12]/80 backdrop-blur-md border border-cyan-500/30 px-3 py-1 text-xs text-cyan-300 font-mono">
              <IconShip size={14} className="text-cyan-400" />
              <span>
                {member.activeVessel.status === "shipped"
                  ? `Satt segel: ${member.activeVessel.name}`
                  : `Bygger i varvet: ${member.activeVessel.name}`}
              </span>
            </div>
          )}

          {isOwnProfile && (
            <Link
              href="/profil/installningar"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors"
            >
              <IconSparkles size={14} className="text-emerald-400" />
              <span>Redigera min profil</span>
            </Link>
          )}
        </div>

        {/* Profile Content Body */}
        <div className="relative px-6 pb-8 pt-0 sm:px-10">
          {/* Avatar and Quick Identity Header */}
          <div className="relative -mt-16 sm:-mt-20 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={member.discordAvatar}
                  alt={member.displayName}
                  className="h-28 w-28 sm:h-32 sm:32 rounded-3xl object-cover ring-4 ring-[#070c16] shadow-2xl border border-white/10"
                />
                {member.isOpenForCollaboration && (
                  <span
                    className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 ring-4 ring-[#070c16]"
                    title="Öppen för samarbete"
                  />
                )}
              </div>

              <div className="mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {member.displayName}
                  </h1>
                  {member.isAssociationMember && (
                    <span className="rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[11px] font-mono font-semibold text-amber-300">
                      Föreningsmedlem
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-400 font-mono mt-0.5">
                  @{member.discordUsername} • <span className="text-slate-300">{member.location}</span>
                </p>
              </div>

              {/* Exchange Topics Card */}
              {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 space-y-2">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <IconArrowsExchange size={15} />
                    <span>Kunskapsutbyte &amp; Sparring</span>
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-200">
                    {member.exchangeTopics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <span className="text-amber-400">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Direct Connect CTA */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/u/${member.discordUsername}`;
                  navigator.clipboard.writeText(shareUrl);
                  toast.success("Profillänk kopierad", { description: shareUrl });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
              >
                <IconShare size={15} />
                <span>Dela profil</span>
              </button>
              <a
                href={`https://discord.com/users/${member.discordUserId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all cursor-pointer active:scale-[0.98]"
              >
                <IconBrandDiscord size={18} />
                <span>Mönstra på (Kontakta i Discord)</span>
              </a>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center gap-3 py-3 border-y border-white/[0.06] text-xs text-slate-400 mb-6">
            <span className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  member.isOpenForCollaboration ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                )}
              />
              <span className="font-semibold text-white">
                {member.isOpenForCollaboration ? "Öppen för samarbete" : "Ej tillgänglig just nu"}
              </span>
            </span>

            <span className="text-slate-700">•</span>

            <span className="flex items-center gap-1">
              <IconMapPin size={14} className="text-slate-400" />
              <span>{member.location}</span>
            </span>

            {member.commitment && (
              <>
                <span className="text-slate-700">•</span>
                <span className="flex items-center gap-1 font-mono text-cyan-300">
                  <IconClock size={14} />
                  <span>{member.commitment}</span>
                </span>
              </>
            )}

            {member.websiteUrl && (
              <>
                <span className="text-slate-700">•</span>
                <a
                  href={member.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-slate-300 hover:text-emerald-400 transition-colors font-mono"
                >
                  <IconWorld size={14} />
                  <span>{new URL(member.websiteUrl).hostname}</span>
                </a>
                {member.hasVerifiedBacklink && (
                  <SeaworthySeal
                    memberDisplayName={member.displayName}
                    websiteUrl={member.websiteUrl}
                    size="sm"
                  />
                )}
              </>
            )}

            {member.githubUsername && (
              <>
                <span className="text-slate-700">•</span>
                <a
                  href={`https://github.com/${member.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors font-mono"
                >
                  <IconBrandGithub size={14} />
                  <span>github/{member.githubUsername}</span>
                </a>
              </>
            )}
          </div>

          {/* Grid: Bio, Skills & Vessel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Bio & Active Vessel */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bio */}
              <div>
                <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Om byggaren
                </h2>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans whitespace-pre-line">
                  {member.bio}
                </p>
              </div>

              {/* Exchange Topics Card */}
              {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 space-y-2">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <IconArrowsExchange size={15} />
                    <span>Kunskapsutbyte &amp; Sparring</span>
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-200">
                    {member.exchangeTopics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <span className="text-amber-400">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Active Vessel Technical Blueprint */}
              {member.activeVessel && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
                      Skepp i Torrdocka / Till Sjöss
                    </h2>
                    <span className="font-mono text-xs text-cyan-400">
                      {member.activeVessel.hullDesignation || "VARV-01"}
                    </span>
                  </div>
                  <VesselBlueprint
                    vessel={member.activeVessel}
                    onRoleClick={() => {
                      window.open(`https://discord.com/users/${member.discordUserId}`, "_blank");
                    }}
                  />
                </div>
              )}

              {/* What I am Seeking & Offering */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/[0.06] bg-[#05080f] p-4">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-400 mb-2">
                    Vad jag söker
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {member.seeking.map((intent) => {
                      const labels: Record<string, string> = {
                        team: "Lagkamrater till projekt",
                        mentor: "Mentor för vägledning",
                        mentee: "Adept att vägleda",
                        project: "Roliga projekt att koda",
                        co_founder: "Medgrundare",
                      };
                      return (
                        <span
                          key={intent}
                          className="rounded-lg bg-emerald-950/40 border border-emerald-500/30 px-2.5 py-1 text-xs text-emerald-300"
                        >
                          {labels[intent] || intent}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.06] bg-[#05080f] p-4">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-cyan-400 mb-2">
                    Vad jag kan erbjuda
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {member.offering.length > 0 ? (
                      member.offering.map((off, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-emerald-400">•</span>
                          <span>{off}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-500">Inga specifika erbjudanden angivna</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Col: Skills & Verification Metadata */}
            <div className="space-y-6">
              {/* LLM Models Card */}
              {member.llms && member.llms.length > 0 && (
                <div className="rounded-2xl border border-white/[0.06] bg-[#05080f] p-5">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-400 mb-3 flex items-center gap-1.5">
                    <IconCpu size={16} />
                    <span>LLM- & AI-modeller</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {member.llms.map((llm) => (
                      <span
                        key={llm}
                        className="rounded-lg bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 text-xs font-medium text-indigo-200 font-mono"
                      >
                        {llm}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills Palette */}
              <div className="rounded-2xl border border-white/[0.06] bg-[#05080f] p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <IconStack2 size={16} className="text-emerald-400" />
                    <span>Kompetenser &amp; Tekniker</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-white/[0.04] border border-white/[0.06] px-3 py-1 text-xs font-medium text-slate-200 font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {member.knowledgeWanted && member.knowledgeWanted.length > 0 && (
                  <div className="pt-3 border-t border-white/[0.06]">
                    <h4 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-amber-300 mb-2">
                      Söker partner inom
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {member.knowledgeWanted.map((wanted) => (
                        <span
                          key={wanted}
                          className="rounded-lg bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 text-xs font-medium text-amber-200 font-mono"
                        >
                          + {wanted}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Backlink Badge Card */}
              {member.hasVerifiedBacklink && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-xs text-slate-300">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-1">
                    <IconAnchor size={16} />
                    <span>Sjöduglig • Verifierad Hamn</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed mt-1">
                    Denna medlems egen portfolio länkar tillbaka till OpenSverige. 
                    Tillsammans bygger vi ett starkare svenskt utvecklarnätverk.
                  </p>
                </div>
              )}

              {/* Data Transparency Box */}
              <div className="rounded-2xl border border-white/[0.06] bg-[#04070e] p-4 text-[11px] text-slate-500 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 font-semibold font-mono">
                  <IconShieldCheck size={15} className="text-emerald-400" />
                  <span>Opt-in & Dataskydd</span>
                </div>
                <p className="leading-relaxed">
                  Denna profil publiceras med uttryckligt samtycke (GDPR Art. 6.1(a)). Medlemmen kan när som helst ändra synlighet eller radera sina uppgifter med ett klick.
                </p>
              </div>

              {/* Exchange Topics Card */}
              {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 space-y-2">
                  <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <IconArrowsExchange size={15} />
                    <span>Kunskapsutbyte &amp; Sparring</span>
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-200">
                    {member.exchangeTopics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <span className="text-amber-400">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
