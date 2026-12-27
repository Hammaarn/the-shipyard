"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import {
  IconAnchor,
  IconShip,
  IconSparkles,
  IconWorld,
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
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { getStageMeta } from "@/lib/data/ship-stages";
import { VesselBlueprint } from "@/components/vessel/vessel-blueprint";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";

export default function MemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = use(params);
  const username = decodeURIComponent(resolvedParams.username);

  const hydrated = useHasHydrated();
  const storeMembers = useCommunityStore((state) => state.members);
  const storeCurrentMember = useCommunityStore((state) => state.getCurrentMember());
  const advanceVesselStage = useCommunityStore((state) => state.advanceVesselStage);

  const members = useMemo(() => (hydrated ? storeMembers : []), [hydrated, storeMembers]);
  const currentMember = hydrated ? storeCurrentMember : undefined;

  const member = useMemo(() => {
    const clean = username.toLowerCase().replace("@", "");
    return members.find(
      (m) =>
        m.discordUsername.toLowerCase() === clean ||
        m.displayName.toLowerCase().replace(/\s+/g, "-") === clean
    );
  }, [username, members]);

  if (!member || member.visibility === "hidden") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 text-[#0f2331]">
        <IconAnchor size={44} className="text-[#6c7982] mb-4" />
        <h1 className="text-2xl font-bold text-[#0f2331]">Skeppet hittades inte</h1>
        <p className="mt-2 text-[#4d5c66] max-w-sm text-sm">
          Det finns ingen aktiv medlemsprofil med användarnamnet &quot;{username}&quot;, eller så har profilen dolts av medlemmen.
        </p>
        <Link
          href="/medlemmar"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0f2331] hover:bg-[#b3381c] px-5 py-2.5 text-xs font-bold text-white transition-colors"
        >
          <IconArrowLeft size={16} />
          <span>Tillbaka till Varvskatalogen</span>
        </Link>
      </div>
    );
  }

  const isOwnProfile = currentMember?.id === member.id;

  return (
    <div className="py-10 px-[var(--gut,20px)] max-w-5xl mx-auto text-[#0f2331]">
      <Link
        href="/medlemmar"
        className="inline-flex items-center gap-1.5 text-xs text-[#4d5c66] hover:text-[#b3381c] mb-6 transition-colors font-mono uppercase tracking-[0.08em]"
      >
        <IconArrowLeft size={14} />
        <span>Tillbaka till alla byggare</span>
      </Link>

      {/* Main Profile Showcase Card */}
      <div className="overflow-hidden rounded-[7px] border border-[#d7d5ca] bg-[#ffffff] shadow-[0_18px_40px_-18px_rgba(20,8,4,0.16)]">
        {/* Baltic Navy Nautical Header Band */}
        <div className="relative h-36 sm:h-44 w-full bg-[#0f2331] border-b border-[#d7d5ca] p-5 sm:p-6 flex items-start justify-end gap-2 text-white">
          <div className="absolute inset-0 blueprint-canvas opacity-60 pointer-events-none" />

          {member.activeVessel && (
            <div className="relative z-10 hidden sm:flex items-center gap-2 rounded-full bg-[#0b1b26] border border-[#203a4c] px-3 py-1 text-xs text-[#f6f4ed] font-mono">
              <IconShip size={14} className="text-[#b3381c]" />
              <span>
                {getStageMeta(member.activeVessel.status).shortLabel}: {member.activeVessel.name}
              </span>
            </div>
          )}

          {isOwnProfile && (
            <Link
              href="/profil/installningar"
              className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[#ffffff] text-[#0f2331] hover:bg-[#b3381c] hover:text-white px-4 py-1.5 text-xs font-bold transition-colors"
            >
              <IconSparkles size={14} />
              <span>Redigera min profil</span>
            </Link>
          )}
        </div>

        {/* Profile Content Body */}
        <div className="relative px-6 pb-8 pt-0 sm:px-10">
          <div className="relative -mt-14 sm:-mt-16 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <img
                  src={member.discordAvatar}
                  alt={member.displayName}
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-[7px] object-cover ring-4 ring-[#ffffff] shadow-lg border border-[#d7d5ca] bg-[#0f2331]"
                />
                {member.isOpenForCollaboration && (
                  <span
                    className="absolute -bottom-1 -right-1 h-4.5 w-4.5 rounded-full bg-[#1f6b53] ring-4 ring-[#ffffff]"
                    title="Öppen för samarbete"
                  />
                )}
              </div>

              <div className="mb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2331] tracking-[-0.03em]">
                    {member.displayName}
                  </h1>
                  {member.isAssociationMember && (
                    <span className="rounded-[2px] bg-[#f7e5df] px-2 py-0.5 text-[10.5px] font-mono font-medium uppercase tracking-[0.08em] text-[#b3381c]">
                      Föreningsmedlem
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#4d5c66] font-mono mt-0.5">
                  @{member.discordUsername} · <span className="text-[#0f2331]">{member.location}</span>
                </p>
              </div>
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] px-4 py-2.5 text-xs font-bold text-[#0f2331] transition-colors cursor-pointer"
              >
                <IconShare size={15} />
                <span>Dela profil</span>
              </button>
              <a
                href={`https://discord.com/users/${member.discordUserId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#5865F2] hover:bg-[#4752c4] px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer btn-tactile"
              >
                <IconBrandDiscord size={18} />
                <span>Mönstra på (Discord)</span>
              </a>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center gap-3 py-3 border-y border-[#d7d5ca] text-xs text-[#4d5c66] mb-6">
            <span className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  member.isOpenForCollaboration ? "bg-[#1f6b53]" : "bg-[#6c7982]"
                )}
              />
              <span className="font-semibold text-[#0f2331]">
                {member.isOpenForCollaboration ? "Öppen för samarbete" : "Ej tillgänglig just nu"}
              </span>
            </span>

            <span className="text-[#d7d5ca]">·</span>

            <span className="flex items-center gap-1">
              <IconMapPin size={14} className="text-[#6c7982]" />
              <span>{member.location}</span>
            </span>

            {member.commitment && (
              <>
                <span className="text-[#d7d5ca]">·</span>
                <span className="flex items-center gap-1 font-mono text-[#0f2331]">
                  <IconClock size={14} className="text-[#b3381c]" />
                  <span>{member.commitment}</span>
                </span>
              </>
            )}

            {member.websiteUrl && (
              <>
                <span className="text-[#d7d5ca]">·</span>
                <a
                  href={member.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[#0f2331] hover:text-[#b3381c] transition-colors font-mono"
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
                <span className="text-[#d7d5ca]">·</span>
                <a
                  href={`https://github.com/${member.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[#0f2331] hover:text-[#b3381c] transition-colors font-mono"
                >
                  <IconBrandGithub size={14} />
                  <span>github/{member.githubUsername}</span>
                </a>
              </>
            )}
          </div>

          {/* Grid: Bio, Skills & Vessel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#6c7982] mb-2">
                  Om byggaren
                </h2>
                <p className="text-sm sm:text-base text-[#23333f] leading-relaxed whitespace-pre-line">
                  {member.bio}
                </p>
              </div>

              {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                <div className="rounded-[4px] border border-[#d7d5ca] border-l-2 border-l-[#b3381c] bg-[#f6f4ed] p-4 space-y-2">
                  <h3 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#b3381c] flex items-center gap-1.5">
                    <IconArrowsExchange size={15} />
                    <span>Kunskapsutbyte &amp; Sparring</span>
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#0f2331] font-medium">
                    {member.exchangeTopics.map((topic) => (
                      <li key={topic} className="flex items-center gap-2">
                        <span className="text-[#b3381c]">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {member.activeVessel && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-[#6c7982]">
                      Skepp i Torrdocka / Till Sjöss
                    </h2>
                    <span className="font-mono text-xs text-[#b3381c]">
                      {member.activeVessel.hullDesignation || "VARV-01"}
                    </span>
                  </div>
                  <VesselBlueprint
                    vessel={member.activeVessel}
                    onAdvanceStage={
                      isOwnProfile
                        ? (nextStage) => {
                            advanceVesselStage(member.activeVessel!.id, nextStage);
                            toast.success(
                              `${member.activeVessel!.name} → ${getStageMeta(nextStage).shortLabel}!`
                            );
                          }
                        : undefined
                    }
                    onRoleClick={() => {
                      window.open(`https://discord.com/users/${member.discordUserId}`, "_blank");
                    }}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] p-4">
                  <h3 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#1f6b53] mb-2">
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
                          className="rounded-[2px] bg-[#dcefe2] px-2.5 py-1 text-xs font-medium text-[#1f6b53]"
                        >
                          {labels[intent] || intent}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] p-4">
                  <h3 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#0f2331] mb-2">
                    Vad jag kan erbjuda
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[#4d5c66]">
                    {member.offering.length > 0 ? (
                      member.offering.map((off, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span className="text-[#b3381c]">•</span>
                          <span>{off}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-[#6c7982]">Inga specifika erbjudanden angivna</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Col */}
            <div className="space-y-6">
              {member.llms && member.llms.length > 0 && (
                <div className="rounded-[5px] border border-[#d7d5ca] bg-[#f6f4ed] p-5">
                  <h3 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#b3381c] mb-3 flex items-center gap-1.5">
                    <IconCpu size={15} />
                    <span>LLM- &amp; AI-modeller</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {member.llms.map((llm) => (
                      <span
                        key={llm}
                        className="rounded-[2px] bg-[#0f2331] px-3 py-1 text-xs font-medium text-white font-mono"
                      >
                        {llm}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-[5px] border border-[#d7d5ca] bg-[#f6f4ed] p-5 space-y-4">
                <div>
                  <h3 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#6c7982] mb-3 flex items-center gap-1.5">
                    <IconStack2 size={15} className="text-[#0f2331]" />
                    <span>Kompetenser &amp; Tekniker</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-[2px] bg-[#ffffff] border border-[#d7d5ca] px-3 py-1 text-xs font-medium text-[#0f2331] font-mono"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {member.knowledgeWanted && member.knowledgeWanted.length > 0 && (
                  <div className="pt-3 border-t border-[#d7d5ca]">
                    <h4 className="text-[11px] font-mono font-medium uppercase tracking-[0.13em] text-[#b3381c] mb-2">
                      Söker partner inom
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {member.knowledgeWanted.map((wanted) => (
                        <span
                          key={wanted}
                          className="rounded-[2px] bg-[#f7e5df] px-2.5 py-1 text-xs font-medium text-[#b3381c] font-mono"
                        >
                          + {wanted}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {member.hasVerifiedBacklink && (
                <div className="rounded-[5px] border border-[#1f6b53]/30 bg-[#dcefe2]/40 p-5 text-xs text-[#23333f]">
                  <div className="flex items-center gap-2 text-[#1f6b53] font-bold text-sm mb-1">
                    <IconAnchor size={16} />
                    <span>Sjöduglig · Verifierad Hamn</span>
                  </div>
                  <p className="text-[#4d5c66] leading-relaxed mt-1">
                    Denna medlems egen portfolio länkar tillbaka till OpenSverige.
                    Tillsammans stärker vi det svenska öppna utvecklarnätverket.
                  </p>
                </div>
              )}

              <div className="rounded-[5px] border border-[#d7d5ca] bg-[#eeebe2] p-4 text-[11px] text-[#4d5c66] space-y-1.5">
                <div className="flex items-center gap-1.5 text-[#0f2331] font-semibold font-mono">
                  <IconShieldCheck size={15} className="text-[#1f6b53]" />
                  <span>Opt-in &amp; Dataskydd</span>
                </div>
                <p className="leading-relaxed">
                  Denna profil publiceras med uttryckligt samtycke (GDPR Art. 6.1(a)). Medlemmen kan när som helst ändra synlighet eller radera sina uppgifter med ett klick.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
