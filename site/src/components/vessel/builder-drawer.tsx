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
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-50 bg-[#0f2331]/60 backdrop-blur-sm"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 260 }}
                className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-xl bg-[#f6f4ed] border-l border-[#d7d5ca] shadow-2xl flex flex-col focus:outline-none text-[#0f2331]"
              >
                {/* Drawer Header */}
                <div className="relative p-6 pb-4 bg-[#ffffff] border-b border-[#d7d5ca]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img
                          src={member.discordAvatar}
                          alt={member.displayName}
                          className="h-16 w-16 rounded-[6px] object-cover border border-[#d7d5ca] bg-[#0f2331]"
                        />
                        {member.isOpenForCollaboration && (
                          <span
                            className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#1f6b53] ring-2 ring-[#ffffff]"
                            title="Öppen för samarbete"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Dialog.Title className="text-xl font-bold text-[#0f2331] tracking-[-0.025em]">
                            {member.displayName}
                          </Dialog.Title>
                          {member.isAssociationMember && (
                            <span className="text-[10px] bg-[#f7e5df] text-[#b3381c] px-2 py-0.5 rounded-[2px] font-mono uppercase tracking-[0.08em]">
                              Föreningsmedlem
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4d5c66] font-mono mt-0.5">
                          <span>@{member.discordUsername}</span>
                          <span>·</span>
                          <span>{member.location}</span>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={handleCopyDiscordId}
                            className="hover:text-[#b3381c] transition-colors cursor-pointer text-[#6c7982]"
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
                        className="rounded-[4px] border border-[#d7d5ca] bg-[#f6f4ed] p-1.5 text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] transition-colors cursor-pointer"
                        aria-label="Stäng"
                      >
                        <IconX size={18} strokeWidth={1.5} />
                      </button>
                    </Dialog.Close>
                  </div>

                  {/* Primary Action Row */}
                  <div className="mt-5 flex items-center gap-2">
                    <a
                      href={`https://discord.com/users/${member.discordUserId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#5865F2] hover:bg-[#4752c4] text-white font-bold text-xs py-2.5 transition-colors cursor-pointer btn-tactile"
                    >
                      <IconBrandDiscord size={16} strokeWidth={2} />
                      <span>Mönstra på (Discord)</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyProfileLink}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] text-xs font-semibold text-[#0f2331] transition-colors cursor-pointer"
                      title="Kopiera delningsbar profillänk"
                    >
                      <IconShare size={15} strokeWidth={1.5} />
                      <span className="hidden sm:inline">Dela</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyUsername}
                      className="p-2 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] text-[#4d5c66] hover:text-[#0f2331] transition-colors cursor-pointer"
                      title="Kopiera användarnamn"
                    >
                      <IconCopy size={16} strokeWidth={1.5} />
                    </button>

                    <Link
                      href={`/u/${member.discordUsername}`}
                      onClick={onClose}
                      className="p-2 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] text-[#4d5c66] hover:text-[#0f2331] transition-colors"
                      title="Öppna fullständig profilsida"
                    >
                      <IconArrowUpRight size={16} strokeWidth={1.5} />
                    </Link>

                    {member.githubUsername && (
                      <a
                        href={`https://github.com/${member.githubUsername}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] text-[#4d5c66] hover:text-[#0f2331] transition-colors"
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
                        className="p-2 rounded-full border border-[#d7d5ca] bg-[#f6f4ed] hover:border-[#0f2331] text-[#4d5c66] hover:text-[#0f2331] transition-colors"
                        title="Egen webbplats"
                      >
                        <IconWorld size={16} strokeWidth={1.5} />
                      </a>
                    )}
                  </div>

                  {/* Tab Navigation Bar */}
                  <div className="mt-5 flex items-center gap-1 p-1 bg-[#eeebe2] border border-[#d7d5ca] rounded-full">
                    <button
                      type="button"
                      onClick={() => setActiveTab("overview")}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                        activeTab === "overview"
                          ? "bg-[#0f2331] text-white"
                          : "text-[#4d5c66] hover:text-[#0f2331]"
                      }`}
                    >
                      Besättningsprofil &amp; Rigg
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("vessel")}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                        activeTab === "vessel"
                          ? "bg-[#0f2331] text-white"
                          : "text-[#4d5c66] hover:text-[#0f2331]"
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
                      <div className="rounded-[5px] border border-[#d7d5ca] bg-[#ffffff] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#6c7982]">
                            Profilrubrik
                          </span>
                          {member.commitment && (
                            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#0f2331] bg-[#eeebe2] border border-[#d7d5ca] px-2.5 py-0.5 rounded-[2px]">
                              <IconClock size={12} />
                              <span>{member.commitment}</span>
                            </span>
                          )}
                        </div>
                        <h4 className="text-[15px] font-bold text-[#0f2331] mt-2 leading-snug">
                          {member.headline}
                        </h4>
                        <p className="text-[13.5px] text-[#4d5c66] mt-2 leading-relaxed">
                          {member.bio}
                        </p>
                      </div>

                      {((member.exchangeTopics && member.exchangeTopics.length > 0) ||
                        (member.knowledgeWanted && member.knowledgeWanted.length > 0)) && (
                        <div className="rounded-[5px] border border-[#d7d5ca] border-l-2 border-l-[#b3381c] bg-[#ffffff] p-4 space-y-3">
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#b3381c] flex items-center gap-1.5">
                            <IconArrowsExchange size={14} />
                            <span>Kunskapsutbyte &amp; Efterfrågad kompetens</span>
                          </span>
                          {member.exchangeTopics && member.exchangeTopics.length > 0 && (
                            <div className="space-y-1.5">
                              {member.exchangeTopics.map((topic) => (
                                <p key={topic} className="text-[13px] text-[#0f2331] font-medium">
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
                                  className="px-2 py-0.5 rounded-[2px] bg-[#f7e5df] text-[11px] font-mono text-[#b3381c]"
                                >
                                  Söker: {wanted}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div>
                        <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#6c7982]">
                          Teknisk Rigg (Kompetenser)
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {member.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-[3px] bg-[#ffffff] border border-[#d7d5ca] text-xs font-mono text-[#0f2331]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {member.llms && member.llms.length > 0 && (
                        <div>
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#b3381c] flex items-center gap-1.5">
                            <IconCpu size={13} />
                            <span>LLM:er &amp; AI-modeller</span>
                          </span>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {member.llms.map((llm) => (
                              <span
                                key={llm}
                                className="px-2.5 py-1 rounded-[3px] bg-[#0f2331] text-xs font-mono text-white"
                              >
                                {llm}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {member.seeking.length > 0 && (
                        <div>
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#6c7982]">
                            Söker i skärgården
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
                                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dcefe2] text-xs font-medium text-[#1f6b53]"
                                >
                                  <IconCircleCheck size={14} />
                                  <span>{labels[intent] || intent}</span>
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {member.hasVerifiedBacklink && (
                        <div className="pt-1">
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#6c7982] block mb-2">
                            Sjöduglighetsintyg
                          </span>
                          <SeaworthySeal
                            memberDisplayName={member.displayName}
                            websiteUrl={member.websiteUrl}
                            size="md"
                          />
                        </div>
                      )}

                      {member.githubUsername && (
                        <div className="pt-1">
                          <span className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#6c7982] block mb-2">
                            Källkod &amp; Repos
                          </span>
                          <a
                            href={`https://github.com/${member.githubUsername}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3.5 rounded-[5px] bg-[#ffffff] border border-[#d7d5ca] hover:border-[#0f2331] transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <IconBrandGithub size={20} className="text-[#4d5c66] group-hover:text-[#0f2331] transition-colors" />
                              <div>
                                <span className="text-xs font-bold text-[#0f2331] group-hover:text-[#b3381c] transition-colors">
                                  github.com/{member.githubUsername}
                                </span>
                                <p className="text-[11px] text-[#6c7982] font-mono">
                                  Se publika repos och bidrag
                                </p>
                              </div>
                            </div>
                            <IconArrowUpRight size={15} className="text-[#6c7982] group-hover:text-[#b3381c] transition-colors" />
                          </a>
                        </div>
                      )}
                    </>
                  )}

                  {activeTab === "vessel" && (
                    <div>
                      {member.activeVessel ? (
                        <VesselBlueprint vessel={member.activeVessel} />
                      ) : (
                        <div className="py-12 text-center text-[#6c7982] text-xs font-mono">
                          <IconShip size={32} className="mx-auto mb-2 opacity-40" />
                          <span>Ingen båt i sjöboden just nu.</span>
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
