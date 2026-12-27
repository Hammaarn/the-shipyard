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

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://the-shipyard.vercel.app";
  const badgeUrl = `${origin}/api/badge/seaworthy?member=${encodeURIComponent(
    memberDisplayName || "Sjöduglig"
  )}`;
  const badgeMarkdown = `[![Skeppsvarvet Sjöduglig](${badgeUrl})](${origin})`;

  const handleCopyBadge = () => {
    navigator.clipboard.writeText(badgeMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sizeClasses = {
    sm: "h-9 px-3 text-xs gap-1.5",
    md: "h-11 px-3.5 text-xs gap-2",
    lg: "h-14 px-5 text-sm gap-3",
  }[size];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        title="Klicka för att granska sjöduglighetsintyg"
        className={cn(
          "group relative inline-flex items-center rounded-[4px] border border-[#d7d5ca] hover:border-[#0f2331] bg-[#ffffff] text-[#0f2331] font-mono shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 active:scale-[0.98] cursor-pointer",
          sizeClasses,
          className
        )}
      >
        <div className="flex items-center justify-center rounded-[3px] bg-[#0f2331] p-1 text-white group-hover:bg-[#b3381c] transition-colors">
          <Anchor className="h-3.5 w-3.5" />
        </div>

        <div className="flex flex-col text-left">
          <span className="font-bold text-[#0f2331] flex items-center gap-1 leading-tight">
            <span>Sjöduglig</span>
            <CheckCircle2 className="h-3 w-3 text-[#1f6b53]" />
          </span>
          <span className="text-[9px] text-[#6c7982] uppercase tracking-[0.08em] leading-none mt-0.5">
            Verifierad länk
          </span>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2331]/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
              className="relative w-full max-w-lg rounded-[7px] border border-[#d7d5ca] bg-[#f6f4ed] p-6 text-[#0f2331] shadow-[0_24px_56px_-18px_rgba(15,35,49,0.4)]"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-4 top-4 rounded-[4px] border border-[#d7d5ca] bg-[#ffffff] p-1.5 text-[#4d5c66] hover:text-[#0f2331] hover:border-[#0f2331] transition-colors cursor-pointer"
                aria-label="Stäng"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-[5px] bg-[#0f2331] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#b3381c]">
                    SKEPPSVARVETS FARTYGSREGISTER
                  </span>
                  <h3 className="text-lg font-bold text-[#0f2331] font-sans">
                    Sjöduglighetscertifikat
                  </h3>
                </div>
              </div>

              <div className="rounded-[5px] border border-[#d7d5ca] bg-[#ffffff] p-5 space-y-4 font-mono text-xs">
                <div className="border-b border-[#d7d5ca] pb-3">
                  <p className="text-[12px] text-[#4d5c66] leading-relaxed font-sans">
                    Härmed intygas att medlemmen <strong className="text-[#0f2331] font-semibold">{memberDisplayName}</strong> har verifierat sin identitet och samhörighet med Skeppsvarvet genom en bekräftad webblänk.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#6c7982]">MEDLEM:</span>
                    <span className="font-semibold text-[#0f2331]">{memberDisplayName}</span>
                  </div>
                  {websiteUrl && (
                    <div className="flex justify-between items-center">
                      <span className="text-[#6c7982]">VERIFIERAD SAJT:</span>
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#b3381c] hover:underline flex items-center gap-1"
                      >
                        <span className="truncate max-w-[200px]">{websiteUrl}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#6c7982]">DESTINATIONSLÄNK:</span>
                    <span className="text-[#0f2331] font-semibold">skeppsvarvet / opensverige</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6c7982]">STATUS:</span>
                    <span className="text-[#1f6b53] font-bold">GODKÄND &amp; SJÖDUGLIG</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6c7982]">GRANSKNINGSMETOD:</span>
                    <span className="text-[#4d5c66]">SSRF-härdad HTML Crawler</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#d7d5ca] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-sans font-semibold text-[#0f2331]">
                      GitHub README / Webbplats-badge (Live SVG):
                    </span>
                    {copied ? (
                      <span className="text-[10px] text-[#1f6b53] flex items-center gap-1 font-mono">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Kopierad!</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCopyBadge}
                        className="text-[10.5px] text-[#b3381c] hover:underline flex items-center gap-1 font-mono cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        <span>Kopiera kod</span>
                      </button>
                    )}
                  </div>
                  <div className="rounded-[3px] bg-[#f6f4ed] p-2.5 text-[10px] text-[#23333f] font-mono overflow-x-auto select-all border border-[#d7d5ca]">
                    {badgeMarkdown}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#6c7982]">
                  ID: OS-SEAWORTHY-{(memberDisplayName || "DEV").toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-full bg-[#0f2331] hover:bg-[#b3381c] px-5 py-2 font-mono text-xs font-bold text-white transition-colors btn-tactile cursor-pointer"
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
