"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Users,
  Compass,
  Anchor,
  Ship,
  Sparkles,
  ExternalLink,
  Globe,
  CheckCircle2,
  Filter,
  MessageSquare,
  SlidersHorizontal,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS } from "@/lib/data/community-data";
import { CollaborationIntent } from "@/types/member";
import { SeaworthySeal } from "@/components/vessel/seaworthy-seal";

export default function MedlemmarDirectoryPage() {
  const members = useCommunityStore((state) => state.members);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [onlyOpenForCollab, setOnlyOpenForCollab] = useState(true);
  const [selectedIntent, setSelectedIntent] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");

  const topSkills = useMemo(
    () => CANONICAL_SKILLS.filter((s) => s.isTopLevel).map((s) => s.displayName),
    []
  );

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      // Exclude hidden profiles from directory
      if (member.visibility === "hidden") return false;

      // Filter: Open for collaboration toggle
      if (onlyOpenForCollab && !member.isOpenForCollaboration) return false;

      // Filter: Intent
      if (selectedIntent !== "all") {
        if (!member.seeking.includes(selectedIntent as CollaborationIntent)) {
          return false;
        }
      }

      // Filter: Location
      if (selectedLocation !== "all") {
        if (!member.location.toLowerCase().includes(selectedLocation.toLowerCase())) {
          return false;
        }
      }

      // Filter: Selected Skills (all must match)
      if (selectedSkills.length > 0) {
        const hasAllSkills = selectedSkills.every((s) =>
          member.skills.some((ms) => ms.toLowerCase() === s.toLowerCase())
        );
        if (!hasAllSkills) return false;
      }

      // Free text search (Name, Headline, Bio, Discord Username, Skills)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = member.displayName.toLowerCase().includes(query);
        const matchesUsername = member.discordUsername.toLowerCase().includes(query);
        const matchesHeadline = member.headline.toLowerCase().includes(query);
        const matchesBio = member.bio.toLowerCase().includes(query);
        const matchesSkills = member.skills.some((s) => s.toLowerCase().includes(query));

        if (!matchesName && !matchesUsername && !matchesHeadline && !matchesBio && !matchesSkills) {
          return false;
        }
      }

      return true;
    });
  }, [members, onlyOpenForCollab, selectedIntent, selectedLocation, selectedSkills, searchQuery]);

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative mb-10 pb-8 border-b border-slate-800">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-3">
              <Anchor className="h-3.5 w-3.5" />
              <span>Varvskatalogen • {members.length} anslutna byggare</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Hitta medlemmar & mönstra på
            </h1>
            <p className="mt-2 text-slate-400 text-sm sm:text-base max-w-2xl">
              I Discord ser vi bara smeknamn. Här ser du vem som bygger vad, vilka tekniker 
              de behärskar och vem som är redo för nya projekt och hackathons.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/profil/installningar"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-500 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span>Redigera min profil</span>
            </Link>
          </div>
        </div>

        {/* Search Bar & Primary Filters */}
        <div className="mt-8 space-y-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sök på teknik, namn eller inriktning (t.ex. 'rust figma', 'erik', 'ai agent')..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 pl-11 pr-4 py-3 text-sm text-white placeholder-slate-500 shadow-inner focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Quick Skill Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
              <Filter className="h-3 w-3" />
              <span>Populära tekniker:</span>
            </span>
            {topSkills.map((skill) => {
              const active = selectedSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium transition-all border",
                    active
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-sm"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  )}
                >
                  {skill}
                </button>
              );
            })}

            {selectedSkills.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSkills([])}
                className="text-xs text-rose-400 hover:text-rose-300 underline ml-2"
              >
                Rensa tekniker
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Toolbar & Results Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/60 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {/* Toggle: Open for collaboration */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyOpenForCollab}
              onChange={(e) => setOnlyOpenForCollab(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-950"
            />
            <span className="font-medium text-slate-300 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Endast öppen för samarbete</span>
            </span>
          </label>

          {/* Intent Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Söker:</span>
            <select
              value={selectedIntent}
              onChange={(e) => setSelectedIntent(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Alla avsikter</option>
              <option value="team">Söker lag / besättning</option>
              <option value="project">Söker projekt att bygga</option>
              <option value="mentor">Söker mentor</option>
              <option value="mentee">Erbjuder mentorskap</option>
            </select>
          </div>

          {/* Location Selector */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Plats:</span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 focus:border-emerald-500 focus:outline-none"
            >
              <option value="all">Hela Sverige / Distans</option>
              <option value="stockholm">Stockholm</option>
              <option value="göteborg">Göteborg</option>
              <option value="malmö">Malmö</option>
              <option value="umeå">Umeå</option>
            </select>
          </div>
        </div>

        <div className="text-slate-400 font-mono">
          Visar {filteredMembers.length} {filteredMembers.length === 1 ? "byggare" : "byggare"}
        </div>
      </div>

      {/* Directory Grid */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0c121e] p-5 shadow-lg hover:border-cyan-500/40 hover:shadow-cyan-950/20 transition-all duration-150"
            >
              <div>
                {/* Member Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={member.discordAvatar}
                        alt={member.displayName}
                        className="h-12 w-12 rounded-xl object-cover ring-1 ring-slate-700"
                      />
                      {member.isOpenForCollaboration && (
                        <span
                          className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-[#0c121e]"
                          title="Öppen för samarbete"
                        />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/u/${member.discordUsername}`}
                          className="font-bold text-white text-base hover:text-emerald-400 transition-colors"
                        >
                          {member.displayName}
                        </Link>
                        {member.isAssociationMember && (
                          <span
                            className="text-[10px] rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 px-1.5 py-0.2"
                            title="Verifierad Föreningsmedlem"
                          >
                            🌟 Föreningsmedlem
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-mono">
                        @{member.discordUsername} • {member.location}
                      </p>
                    </div>
                  </div>

                  {member.hasVerifiedBacklink && (
                    <SeaworthySeal
                      memberDisplayName={member.displayName}
                      websiteUrl={member.websiteUrl}
                      size="sm"
                    />
                  )}
                </div>

                {/* Headline */}
                <p className="text-xs font-medium text-slate-200 line-clamp-2 leading-relaxed mb-3">
                  {member.headline}
                </p>

                {/* Active Vessel / Project Badge */}
                {member.activeVessel && (
                  <div className="mb-4 rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-2.5 text-xs text-cyan-200">
                    <div className="flex items-center gap-1.5 font-semibold text-[11px] text-cyan-300 uppercase tracking-wider mb-1">
                      <Ship className="h-3.5 w-3.5" />
                      <span>
                        {member.activeVessel.status === "shipped"
                          ? "Skeppat projekt (Satt segel)"
                          : "Bygger i varvet"}
                      </span>
                    </div>
                    <p className="font-medium text-white truncate">
                      {member.activeVessel.name}
                    </p>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {member.activeVessel.description}
                    </p>
                  </div>
                )}

                {/* Skills Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {member.skills.slice(0, 5).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 border border-slate-700/50"
                    >
                      {skill}
                    </span>
                  ))}
                  {member.skills.length > 5 && (
                    <span className="text-[10px] text-slate-500 self-center">
                      +{member.skills.length - 5}
                    </span>
                  )}
                </div>

                {/* Seeking Intent Chips */}
                {member.seeking.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-4">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                      Söker:
                    </span>
                    {member.seeking.map((intent) => {
                      const labels: Record<string, string> = {
                        team: "Lagkamrater",
                        mentor: "Mentor",
                        mentee: "Adept",
                        project: "Projekt",
                        co_founder: "Medgrundare",
                      };
                      return (
                        <span
                          key={intent}
                          className="rounded-full bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 text-[10px] text-emerald-300"
                        >
                          {labels[intent] || intent}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  {member.githubUsername && (
                    <a
                      href={`https://github.com/${member.githubUsername}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-white transition-colors"
                      title="GitHub Profil"
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  )}

                  {member.websiteUrl && (
                    <a
                      href={member.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-slate-400 hover:text-emerald-400 transition-colors"
                      title={
                        member.hasVerifiedBacklink
                          ? "Sjöduglig: Verifierad länk till OpenSverige"
                          : "Egen sajt"
                      }
                    >
                      <Globe className="h-4 w-4" />
                      {member.hasVerifiedBacklink && (
                        <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Sjöduglig</span>
                        </span>
                      )}
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/u/${member.discordUsername}`}
                    className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 font-medium text-slate-200 transition-colors text-xs btn-tactile"
                  >
                    Se profil
                  </Link>

                  <a
                    href={`https://discord.com/users/${member.discordUserId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 font-semibold transition-colors text-xs btn-tactile"
                    title="Skicka meddelande i Discord"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Mönstra</span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Invitation Berth 1: Join the Shipyard */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-dashed border-emerald-500/30 bg-gradient-to-b from-emerald-950/15 via-[#0a121e]/40 to-[#070b12] p-6 shadow-sm hover:border-emerald-500/50 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Anchor className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  Ledig docka
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-1.5">
                Plats reserverad för din båt
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Är du med i OpenSverige? Koppla ditt konto via Discord på 15 sekunder. Välj dina tekniker och gör dig sökbar för hackathons och samarbete.
              </p>

              <div className="space-y-1.5 text-xs text-slate-300 mb-6">
                <div className="flex items-center gap-2 text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Strikt opt-in & GDPR-brandvägg</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Automatiska Discord-roller</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Sökbar med /hitta i chatten</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Gratis för alla medlemmar</span>
              <Link
                href="/profil/installningar"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-1.5 font-bold text-slate-950 text-xs shadow-md shadow-emerald-500/20 transition-all btn-tactile"
              >
                <span>Mönstra på</span>
                <Sparkles className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Invitation Berth 2: Discord Bot /hitta Info */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-dashed border-cyan-500/30 bg-gradient-to-b from-cyan-950/15 via-[#0a121e]/40 to-[#070b12] p-6 shadow-sm hover:border-cyan-500/50 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Compass className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-950/60 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                  Discord Bot
                </span>
              </div>

              <h3 className="text-base font-bold text-white mb-1.5">
                Sök direkt i Discord-servern
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Du behöver inte alltid besöka webbplatsen. Använd botens snabbkommando för att hitta lagkamrater i realtid.
              </p>

              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-3 font-mono text-xs text-cyan-300 space-y-1.5 mb-6">
                <p className="text-slate-500 text-[10px]">{"// Exempel i valfri kanal:"}</p>
                <p className="text-emerald-400 font-semibold">/hitta rust figma</p>
                <p className="text-slate-400 text-[11px]">&gt; Matchade 2 byggare i Varvet</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Kommando: /hitta</span>
              <a
                href="https://discord.gg/opensverige"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3.5 py-1.5 font-semibold text-white text-xs transition-colors btn-tactile"
              >
                <span>Öppna Discord</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center my-8">
          <Compass className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">
            Inga byggare matchade sökningen
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Testa att bocka ur &quot;Endast öppen för samarbete&quot; eller rensa valda tekniker.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedSkills([]);
              setOnlyOpenForCollab(false);
              setSelectedIntent("all");
              setSelectedLocation("all");
            }}
            className="mt-4 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Återställ filter
          </button>
        </div>
      )}
    </div>
  );
}
