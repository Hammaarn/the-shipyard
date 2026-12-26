"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconBrandDiscord,
  IconBrandGithub,
  IconWorld,
  IconShip,
  IconCircleCheck,
  IconArrowUpRight,
  IconCopy,
  IconCpu,
  IconShare,
  IconClock,
  IconArrowsExchange,
} from "@tabler/icons-react";
import Link from "next/link";
import { MemberProfile } from "@/types/member";
import { toast } from "sonner";
import { SeaworthySeal } from "./seaworthy-seal";
import { VesselBlueprint } from "./vessel-blueprint";

interface BuilderDrawerProps {
  member: MemberProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BuilderDrawer({ member, isOpen, onClose }: BuilderDrawerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "vessel">("overview");

  if (!member) return null;

  const handleCopyDiscordId = () => {
    navigator.clipboard.writeText(member.discordUserId);
    toast.success("Discord-ID kopierat till urklipp", {
      description: member.discordUserId,
    });
  };

  const handleCopyUsername = () => {
    navigator.clipboard.writeText(`@${member.discordUsername}`);
    toast.success("Användarnamn kopierat", {
      description: `@${member.discordUsername}`,
    });
  };

  const handleCopyProfileLink = () => {
    const shareUrl = `${window.location.origin}/u/${member.discordUsername}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Profillänk kopierad till urklipp", {
      description: shareUrl,
    });
  };


  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            {/* Backdrop */}
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
              />
            </Dialog.Overlay>

            {/* Slide-over Content Drawer */}
            <Dialog.Content asChild>
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-xl bg-[#080c14] shadow-2xl shadow-black/80 flex flex-col focus:outline-none"
              >
                {/* Drawer Header */}
                <div className="relative p-6 pb-4 bg-[#05080e]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-16 w-16 rounded-2xl object-cover ring-1 ring-white/10"
                        />
                        {member.isOpenForCollaboration && (
                          <span
                            className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-400 ring-2 ring-[#080c14]"
                            title="Öppen för samarbete"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <Dialog.Title className="text-xl font-bold text-white tracking-tight">
                            {member.displayName}
                          </Dialog.Title>
                          {member.isAssociationMember && (
                            <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md font-mono">
                              Föreningsmedlem
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
                          <span>@{member.discordUsername}</span>
                          <span>•</span>
                          <span>{member.location}</span>
                          <span>•</span>
                          <button
                            type="button"
                            onClick={handleCopyDiscordId}
                            className="hover:text-emerald-400 transition-colors cursor-pointer text-slate-500 hover:text-slate-300"
                            title="Kopiera Discord-ID"
                          >
                            ID: {member.discordUserId.slice(0, 6)}...
                          </button>
                        </div>
                      </div>
                    </div>

                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                        aria-label="Stäng"
                      >
                        <IconX size={18} strokeWidth={1.5} />
                      </button>
                    </Dialog.Close>
                  </div>

                  {/* Primary Action Row */}
                  <div className="mt-5 flex items-center gap-2.5">
                    <a
                      href={`https://discord.com/users/${member.discordUserId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs py-2.5 shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
                    >
                      <IconBrandDiscord size={16} strokeWidth={2} />
                      <span>Mönstra på (Kontakta i Discord)</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyProfileLink}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Kopiera delningsbar profillänk"
                    >
                      <IconShare size={15} strokeWidth={1.5} />
                      <span className="hidden sm:inline">Dela</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyUsername}
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Kopiera användarnamn"
                    >
                      <IconCopy size={16} strokeWidth={1.5} />
                    </button>

                    <Link
                      href={`/u/${member.discordUsername}`}
                      onClick={onClose}
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors"
                      title="Öppna fullständig profilsida"
                    >
                      <IconArrowUpRight size={16} strokeWidth={1.5} />
                    </Link>

                    {member.githubUsername && (
                      <a
                        href={`https://github.com/${member.githubUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors"
                        title="GitHub profil"
                      >
                        <IconBrandGithub size={16} strokeWidth={1.5} />
                      </a>
                    )}

                    {member.websiteUrl && (
                      <a
                        href={member.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white transition-colors"
                        title="Egen webbplats"
                      >
                        <IconWorld size={16} strokeWidth={1.5} />
                      </a>
                    )}
                  </div>

                  {/* Tab Navigation Bar (Less is More) */}
                  <div className="mt-5 flex items-center gap-1 p-1 bg-[#090d16] rounded-xl">
                    <button
                      type="button"
                      onClick={() => setActiveTab("overview")}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                        activeTab === "overview"
                          ? "bg-white/[0.08] text-white shadow-sm"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Besättningsprofil & Rigg
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("vessel")}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                        activeTab === "vessel"
                          ? "bg-white/[0.08] text-white shadow-sm"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Skepp i Varvet
                    </button>
                  </div>
                </div>

                {/* Drawer Body (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {activeTab === "overview" && (
                    <>
                      {/* Headline, Commitment & Bio */}
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                            Profilrubrik
                          </span>
                          {member.commitment && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-md">
                              <IconClock size={12} />
                              <span>{member.commitment}</span>
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-semibold text-slate-100 mt-1.5 leading-snug">
                          {member.headline}
                        </h4>
                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                          {member.bio}
                        </p>
                      </div>

                      {/* Mutual Knowledge Exchange Topics & Wanted Skills */}
                      {((member.exchangeTopics && member.exchangeTopics.length > 0) ||
                        (member.knowledgeWanted && member.knowledgeWanted.length > 0)) && (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4 space-y-3">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                            <IconArrowsExchange size={14} />
                            <span>Kunskapsutbyte & Efterfrågad kompetens</span>
                          </span>
                          {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                            <div className="space-y-1.5">
                              {member.exchangeTopics.map((topic) => (
                                <p key={topic} className="text-xs text-slate-200 font-medium">
                                  • {topic}
                                </p>
                              ))}
                            </div>
                          )}
                          {member.knowledgeWanted && member.knowledgeWanted.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {member.knowledgeWanted.map((wanted) => (
                                <span
                                  key={wanted}
                                  className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono text-amber-200"
                                >
                                  Söker: {wanted}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Technical Stack / Skills */}
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                          Teknisk Rigg (Kompetenser)
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {member.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-md bg-white/[0.05] text-xs text-slate-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* LLMs & AI Models */}
                      {member.llms && member.llms.length > 0 && (
                        <div>
                          <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                            <IconCpu size={13} />
                            <span>LLM:er & AI-modeller</span>
                          </span>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {member.llms.map((llm) => (
                              <span
                                key={llm}
                                className="px-2.5 py-1 rounded-md bg-indigo-500/15 border border-indigo-500/30 text-xs font-mono text-indigo-200"
                              >
                                {llm}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Seeking & Collaboration Intent */}
                      {member.seeking.length > 0 && (
                        <div>
                          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                            Söker i communityt
                          </span>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {member.seeking.map((intent) => {
                              const labels: Record<string, string> = {
                                team: "Team till projekt / hackathon",
                                mentor: "Teknisk mentor",
                                mentee: "Erbjuder mentorskap",
                                project: "Öppet projekt att bidra till",
                                co_founder: "Medgrundare",
                              };
                              return (
                                <span
                                  key={intent}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/40 text-xs text-emerald-300"
                                >
                                  <IconCircleCheck size={14} className="text-emerald-400" />
                                  <span>{labels[intent] || intent}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Seaworthy Certificate Seal */}
                      {member.hasVerifiedBacklink && (
                        <div className="pt-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block mb-2">
                            Sjöduglighetsintyg
                          </span>
                          <SeaworthySeal
                            memberDisplayName={member.displayName}
                            websiteUrl={member.websiteUrl}
                            size="md"
                          />
                        </div>
                      )}
                      {/* Authentic GitHub Link if available */}
                      {member.githubUsername && (
                        <div className="pt-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 block mb-2">
                            Källkod & Repos
                          </span>
                          <a
                            href={`https://github.com/${member.githubUsername}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3.5 rounded-xl bg-[#090e18] hover:bg-[#0c1424] border border-white/[0.06] hover:border-emerald-500/30 transition-all group"
                          >
                            <div className="flex items-center gap-3">
                              <IconBrandGithub size={20} className="text-slate-400 group-hover:text-white transition-colors" />
                              <div>
                                <span className="text-xs font-semibold text-white group-hover:text-emerald-400 transition-colors">
                                  github.com/{member.githubUsername}
                                </span>
                                <p className="text-[11px] text-slate-500 font-mono">
                                  Se publika repos och bidrag
                                </p>
                              </div>
                            </div>
                            <IconArrowUpRight size={15} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                          </a>
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "vessel" && (
                    <div>
                      {member.activeVessel ? (
                        <div className="space-y-4">
                          <VesselBlueprint vessel={member.activeVessel} />
                        </div>
                      ) : (
                        <div className="py-12 text-center text-slate-500 text-xs font-mono">
                          <IconShip size={32} className="mx-auto mb-2 opacity-40" />
                          <span>Ingen båt i torrdocka just nu.</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
