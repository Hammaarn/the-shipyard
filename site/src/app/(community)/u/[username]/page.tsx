"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { motion } from "framer-motion";
import {
  Anchor,
  Compass,
  Ship,
  Sparkles,
  ExternalLink,
  Globe,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  ArrowLeft,
  Calendar,
  Layers,
  MapPin,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";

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
        <Anchor className="h-12 w-12 text-slate-600 mb-4 animate-bounce" />
        <h1 className="text-2xl font-bold text-white">Skeppet hittades inte</h1>
        <p className="mt-2 text-slate-400 max-w-sm text-sm">
          Det finns ingen aktiv medlemsprofil med användarnamnet &quot;{username}&quot;, eller så har profilen dolts av medlemmen.
        </p>
        <Link
          href="/medlemmar"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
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
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Tillbaka till alla medlemmar</span>
      </Link>

      {/* Main Profile Showcase Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-b from-[#0c121e] to-[#070b12] shadow-2xl">
        {/* Cover Canvas Area */}
        <div className="relative h-40 sm:h-52 w-full bg-gradient-to-r from-emerald-950/40 via-cyan-950/30 to-slate-900 border-b border-slate-800/80 p-6 flex items-end justify-between">
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

          {member.activeVessel && (
            <div className="relative z-10 hidden sm:flex items-center gap-2 rounded-full bg-[#070b12]/80 backdrop-blur-md border border-cyan-500/30 px-3 py-1 text-xs text-cyan-300">
              <Ship className="h-3.5 w-3.5 text-cyan-400" />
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
              className="relative z-10 inline-flex items-center gap-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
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
                  className="h-28 w-28 sm:h-32 sm:32 rounded-3xl object-cover ring-4 ring-[#070b12] shadow-2xl border border-slate-700/60"
                />
                {member.isOpenForCollaboration && (
                  <span
                    className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-400 ring-4 ring-[#070b12]"
                    title="Öppen för samarbete"
                  />
                )}
              </div>

              <div className="mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                    {member.displayName}
                  </h1>
                  {member.isAssociationMember && (
                    <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      🌟 Föreningsmedlem
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-400 font-mono mt-0.5">
                  @{member.discordUsername} • <span className="text-slate-300">{member.location}</span>
                </p>
              </div>
            </div>

            {/* Direct Connect CTA */}
            <div className="flex items-center gap-2">
              <a
                href={`https://discord.com/users/${member.discordUserId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition-all"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Mönstra på (Kontakta i Discord)</span>
              </a>
            </div>
          </div>

          {/* Status Bar */}
          <div className="flex flex-wrap items-center gap-3 py-3 border-y border-slate-800/80 text-xs text-slate-400 mb-6">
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
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <span>{member.location}</span>
            </span>

            {member.websiteUrl && (
              <>
                <span className="text-slate-700">•</span>
                <a
                  href={member.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>{new URL(member.websiteUrl).hostname}</span>
                  {member.hasVerifiedBacklink && (
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Sjöduglig</span>
                    </span>
                  )}
                </a>
              </>
            )}

            {member.githubUsername && (
              <>
                <span className="text-slate-700">•</span>
                <a
                  href={`https://github.com/${member.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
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
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Om byggaren
                </h2>
                <p className="text-base text-slate-200 leading-relaxed font-normal whitespace-pre-line">
                  {member.bio}
                </p>
              </div>

              {/* Active Vessel / Boat in Dry Dock */}
              {member.activeVessel && (
                <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-slate-900 to-[#070b12] p-5 shadow-inner">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
                      <Ship className="h-4 w-4" />
                      <span>Aktivt skepp i varvet</span>
                    </div>

                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider border",
                        member.activeVessel.status === "shipped"
                          ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                          : "bg-cyan-500/20 border-cyan-500/40 text-cyan-300"
                      )}
                    >
                      {member.activeVessel.status === "shipped"
                        ? "Satt segel (Lanserat)"
                        : "Under konstruktion"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mt-1">
                    {member.activeVessel.name}
                  </h3>
                  <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                    {member.activeVessel.description}
                  </p>

                  {member.activeVessel.crewRolesNeeded &&
                    member.activeVessel.crewRolesNeeded.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-cyan-900/40">
                        <p className="text-xs font-semibold text-cyan-300 mb-2">
                          Söker besättning till detta skepp:
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {member.activeVessel.crewRolesNeeded.map((role) => (
                            <span
                              key={role}
                              className="rounded-lg bg-cyan-900/40 border border-cyan-500/30 px-2.5 py-1 text-xs text-cyan-200"
                            >
                              ⚓ {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* What I am Seeking & Offering */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-2">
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

                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
                    Vad jag kan erbjuda
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {member.offering.length > 0 ? (
                      member.offering.map((off, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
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
              {/* Skills Palette */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-emerald-400" />
                  <span>Kompetenser & Tekniker</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {member.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-slate-800/90 border border-slate-700/60 px-3 py-1 text-xs font-medium text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified Backlink Badge Card */}
              {member.hasVerifiedBacklink && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5 text-xs text-slate-300">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-1">
                    <Anchor className="h-4 w-4" />
                    <span>Sjöduglig • Verifierad Hamn</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed mt-1">
                    Denna medlems egen portfolio länkar tillbaka till OpenSverige. 
                    Tillsammans bygger vi ett starkare svenskt utvecklarnätverk.
                  </p>
                </div>
              )}

              {/* Data Transparency Box */}
              <div className="rounded-2xl border border-slate-800/60 bg-slate-950 p-4 text-[11px] text-slate-500 space-y-1.5">
                <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Opt-in & Dataskydd</span>
                </div>
                <p>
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
