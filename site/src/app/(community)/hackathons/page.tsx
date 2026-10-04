"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  Ship,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ExternalLink,
  PlusCircle,
  CheckCircle2,
  Anchor,
  X,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { VesselType } from "@/types/member";

export default function HackathonsPage() {
  const hackathons = useCommunityStore((state) => state.hackathons);
  const teams = useCommunityStore((state) => state.teams);
  const currentMember = useCommunityStore((state) => state.getCurrentMember());
  const joinTeamRole = useCommunityStore((state) => state.joinTeamRole);
  const createTeam = useCommunityStore((state) => state.createTeam);

  const [selectedHackathonId, setSelectedHackathonId] = useState<string>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New team form state
  const [teamName, setTeamName] = useState("");
  const [vesselName, setVesselName] = useState("");
  const [pitch, setPitch] = useState("");
  const [hackathonId, setHackathonId] = useState(hackathons[0]?.id || "");
  const [roleTitle1, setRoleTitle1] = useState("");
  const [roleSkills1, setRoleSkills1] = useState("");

  const filteredTeams = teams.filter((t) => {
    if (selectedHackathonId === "all") return true;
    return t.hackathonId === selectedHackathonId;
  });

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMember || !teamName.trim()) return;

    createTeam({
      hackathonId,
      teamName,
      vesselName: vesselName.trim() || `S/Y ${teamName}`,
      vesselType: "schooner",
      pitch,
      creatorId: currentMember.id,
      creatorName: currentMember.displayName,
      creatorDiscord: currentMember.discordUsername,
      creatorAvatar: currentMember.discordAvatar,
      members: [
        {
          id: currentMember.id,
          name: currentMember.displayName,
          discordUsername: currentMember.discordUsername,
          role: "Skeppare & Grundare",
          avatar: currentMember.discordAvatar,
        },
      ],
      openRoles: roleTitle1.trim()
        ? [
            {
              id: `role-${Date.now()}`,
              roleTitle: roleTitle1,
              requiredSkills: roleSkills1
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
              status: "open",
            },
          ]
        : [],
    });

    setShowCreateModal(false);
    setTeamName("");
    setVesselName("");
    setPitch("");
    setRoleTitle1("");
    setRoleSkills1("");
  };

  return (
    <div className="relative min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-10 pb-8 border-b border-slate-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 mb-3">
            <Compass className="h-3.5 w-3.5" />
            <span>Kölhalning & Matchmaking för Hackathons</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Hackathons & Besättningsbygge
          </h1>
          <p className="mt-2 text-slate-400 text-sm sm:text-base max-w-2xl">
            Matcha dina kompetenser med öppna team inför kommande svenska hackathons. 
            Mönstra på som designer, utvecklare eller AI-specialist och sätt segel tillsammans.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-500 transition-all self-start md:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Skapa lag & sök besättning</span>
        </button>
      </div>

      {/* Hackathons Calendar Carousel / Cards */}
      <div className="mb-12">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-emerald-400" />
          <span>Kommande Hackathons i Sverige</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hackathons.map((hackathon) => {
            const isSelected = selectedHackathonId === hackathon.id;
            return (
              <div
                key={hackathon.id}
                onClick={() =>
                  setSelectedHackathonId(isSelected ? "all" : hackathon.id)
                }
                className={cn(
                  "cursor-pointer rounded-2xl border p-5 transition-all flex flex-col justify-between",
                  isSelected
                    ? "border-emerald-500/60 bg-emerald-950/20 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/50"
                    : "border-slate-800 bg-[#0c121e]/90 hover:border-slate-700 hover:bg-[#0c121e]"
                )}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="font-semibold text-emerald-400">
                      {hackathon.organizer}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>{hackathon.location}</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2">
                    {hackathon.title}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 mb-4">
                    {hackathon.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">
                    📅 {hackathon.startDate}
                  </span>

                  <span className="text-xs text-emerald-300 font-medium flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    <span>{hackathon.teamsCount} lag aktiva</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Team Matchmaking Board */}
      <div>
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-800/80">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Ship className="h-5 w-5 text-cyan-400" />
              <span>Lag som söker besättning</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Klicka på &quot;Mönstra på&quot; för att ansluta med din profil eller ta kontakt direkt i Discord.
            </p>
          </div>

          {selectedHackathonId !== "all" && (
            <button
              onClick={() => setSelectedHackathonId("all")}
              className="text-xs text-slate-400 hover:text-white underline"
            >
              Visa alla lag
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTeams.map((team) => (
            <div
              key={team.id}
              className="rounded-2xl border border-cyan-500/20 card-glass-nautical p-6 shadow-xl flex flex-col justify-between hover:border-cyan-500/40 transition-all duration-150"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                      {hackathons.find((h) => h.id === team.hackathonId)?.title}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-0.5">
                      {team.teamName}
                    </h3>
                    <p className="text-xs font-mono text-cyan-300">
                      Skepp: {team.vesselName}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <img
                      src={team.creatorAvatar}
                      alt={team.creatorName}
                      className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-700"
                    />
                  </div>
                </div>

                {/* Pitch */}
                <p className="text-xs text-slate-200 leading-relaxed mb-4 bg-slate-900/60 border border-slate-800 p-3 rounded-xl">
                  &quot;{team.pitch}&quot;
                </p>

                {/* Existing Crew Roster */}
                <div className="mb-4">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-2">
                    Nuvarande Besättning ({team.members.length} st):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {team.members.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center gap-2 rounded-lg bg-slate-800/80 border border-slate-700/60 px-2.5 py-1 text-xs text-slate-300"
                      >
                        <img
                          src={m.avatar}
                          alt={m.name}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                        <span className="font-semibold text-white">{m.name}</span>
                        <span className="text-[10px] text-slate-400">({m.role})</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Open Positions Needed */}
                {team.openRoles.length > 0 && (
                  <div className="mb-4">
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-amber-400 mb-2">
                      Lediga Roller vi söker:
                    </p>
                    <div className="space-y-2">
                      {team.openRoles.map((role) => (
                        <div
                          key={role.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs"
                        >
                          <div>
                            <span className="font-bold text-white">
                              ⚓ {role.roleTitle}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {role.requiredSkills.map((s) => (
                                <span
                                  key={s}
                                  className="text-[10px] rounded bg-slate-800 text-slate-300 px-1.5 py-0.2 border border-slate-700"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          {role.status === "open" ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (currentMember) {
                                  joinTeamRole(team.id, role.id, currentMember.id);
                                }
                              }}
                              className="rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 font-semibold text-xs transition-colors whitespace-nowrap btn-tactile"
                            >
                              Mönstra på
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Tillsatt ({role.assignedMemberName})</span>
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono">
                  Kanal: {team.discordChannel || "#hackathon-lag"}
                </span>

                <a
                  href={`https://discord.com/channels/@me`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  <span>Öppna i Discord</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Team Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="rounded-3xl border border-slate-800 bg-[#0c121e] p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Ship className="h-5 w-5 text-emerald-400" />
                  <span>Skapa lag & hitta besättning</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateTeam} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-300 font-semibold uppercase tracking-wider mb-1">
                    Välj Hackathon
                  </label>
                  <select
                    value={hackathonId}
                    onChange={(e) => setHackathonId(e.target.value)}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  >
                    {hackathons.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold uppercase tracking-wider mb-1">
                    Lagets Namn
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="t.ex. Team NordiskAI"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold uppercase tracking-wider mb-1">
                    Projektpitch / Vad bygger ni?
                  </label>
                  <textarea
                    rows={3}
                    value={pitch}
                    onChange={(e) => setPitch(e.target.value)}
                    placeholder="Kort beskrivning av er idé och vad ni siktar på..."
                    className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <p className="text-amber-400 font-semibold mb-2">Ledig roll ni söker:</p>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={roleTitle1}
                      onChange={(e) => setRoleTitle1(e.target.value)}
                      placeholder="Rolltitel (t.ex. 'UI/UX-designer i Figma')"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={roleSkills1}
                      onChange={(e) => setRoleSkills1(e.target.value)}
                      placeholder="Krävda tekniker separerade med komma (t.ex. 'Figma, Tailwind, React')"
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2 font-semibold text-slate-300"
                  >
                    Avbryt
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2 font-bold text-slate-950 shadow-md shadow-emerald-500/20"
                  >
                    Publicera lag & efterlysning
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
