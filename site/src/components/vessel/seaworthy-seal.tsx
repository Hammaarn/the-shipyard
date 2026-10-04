"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Anchor, CheckCircle2, ExternalLink, X, Copy } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SeaworthySealProps {
  memberDisplayName: string;
  websiteUrl?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function SeaworthySeal({
  memberDisplayName,
  websiteUrl,
  className,
  size = "md",
}: SeaworthySealProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyBadge = () => {
    const badgeMarkdown = `[![The Shipyard Sjöduglig](https://opensverige.se/badge/seaworthy.svg)](https://opensverige.se)`;
    navigator.clipboard.writeText(badgeMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sizeClasses = {
    sm: "h-9 px-2.5 text-xs gap-1.5",
    md: "h-11 px-3.5 text-xs gap-2",
    lg: "h-14 px-5 text-sm gap-3",
  }[size];

  return (
    <>
      {/* Interactive Tactile Brass Seal Badge */}
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        title="Klicka för att granska sjöduglighetsintyg"
        className={cn(
          "group relative inline-flex items-center rounded-xl border border-amber-500/40 bg-gradient-to-b from-[#20180d] via-[#141009] to-[#0a0805] text-amber-200 font-mono shadow-lg transition-all duration-150 hover:border-amber-400 hover:shadow-amber-950/40 hover:scale-[1.02] active:scale-[0.98] btn-tactile cursor-pointer",
          sizeClasses,
          className
        )}
      >
        {/* Subtle inner gold rim */}
        <div className="absolute inset-0 rounded-xl border border-amber-300/10 pointer-events-none" />

        {/* Seal Icon / Anchor */}
        <div className="flex items-center justify-center rounded-lg bg-amber-500/20 border border-amber-500/40 p-1 text-amber-300 group-hover:bg-amber-500/30 transition-colors">
          <Anchor className="h-3.5 w-3.5" />
        </div>

        {/* Seal Label */}
        <div className="flex flex-col text-left">
          <span className="font-bold text-amber-100 flex items-center gap-1 leading-tight">
            <span>Sjöduglig</span>
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
          </span>
          <span className="text-[9px] text-amber-400/80 uppercase tracking-wider leading-none mt-0.5">
            Verifierad länk
          </span>
        </div>
      </button>

      {/* Seaworthiness Certificate Modal Dialog */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#18130c] via-[#0d0b07] to-[#060503] p-6 text-amber-100 shadow-2xl"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-4 top-4 rounded-xl border border-amber-500/30 bg-amber-950/40 p-2 text-amber-300 hover:bg-amber-900/60 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Certificate Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-amber-500/10 text-amber-300 shadow-inner">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400/80">
                    OPENSVERIGE MARITIMA VARVSREGISTER
                  </span>
                  <h3 className="text-lg font-bold text-white font-mono">
                    SJÖDUGLIGHETSCERTIFIKAT
                  </h3>
                </div>
              </div>

              {/* Certificate Body (Parchment Brass Style) */}
              <div className="rounded-2xl border border-amber-500/30 bg-[#120e09]/80 p-5 space-y-4 font-mono text-xs">
                <div className="border-b border-amber-900/50 pb-3">
                  <p className="text-[11px] text-amber-300/80 leading-relaxed font-sans">
                    Härmed intygas att medlemmen <strong className="text-white font-semibold">{memberDisplayName}</strong> har verifierat sin identitet och samhörighet med svensk öppen källkod genom en bekräftad dubbelriktad webblänk (backlink).
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">MEDLEM:</span>
                    <span className="font-semibold text-white">{memberDisplayName}</span>
                  </div>
                  {websiteUrl && (
                    <div className="flex justify-between items-center">
                      <span className="text-amber-400/70">VERIFIERAD SAJT:</span>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-300 hover:text-white underline flex items-center gap-1"
                      >
                        <span className="truncate max-w-[200px]">{websiteUrl}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">DESTINATIONSLÄNK:</span>
                    <span className="text-emerald-400 font-semibold">opensverige.se</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">STATUS:</span>
                    <span className="text-emerald-400 font-bold">● GODKÄND & SJÖDUGLIG</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-400/70">GRANSKNINGSMETOD:</span>
                    <span className="text-slate-300">SSRF-härdad HTML Crawler</span>
                  </div>
                </div>

                {/* Reciprocal Backlink Embed Code for Developers */}
                <div className="pt-3 border-t border-amber-900/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-amber-200">
                      GitHub README / Webbplats-badge:
                    </span>
                    {copied ? (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Kopierad!</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCopyBadge}
                        className="text-[10px] text-amber-300 hover:text-white flex items-center gap-1 font-mono transition-colors"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Kopiera kod</span>
                      </button>
                    )}
                  </div>
                  <div className="rounded-lg bg-black/60 p-2 text-[10px] text-amber-300/80 font-mono overflow-x-auto select-all border border-amber-900/40">
                    {`[![The Shipyard Sjöduglig](https://opensverige.se/badge/seaworthy.svg)](https://opensverige.se)`}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="font-mono text-[10px] text-amber-500/70">
                  ID: OS-SEAWORTHY-{(memberDisplayName || "DEV").toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-amber-500 hover:bg-amber-400 px-5 py-2 font-mono text-xs font-bold text-slate-950 transition-colors btn-tactile cursor-pointer"
                >
                  Stäng certifikat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
