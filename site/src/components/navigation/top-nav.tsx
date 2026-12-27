"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Anchor,
  Compass,
  Users,
  Ship,
  Sparkles,
  Settings,
  ShieldCheck,
  Search,
  Briefcase,
} from "lucide-react";
import { DiscordIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { INITIAL_MEMBERS } from "@/lib/data/community-data";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { CommandPalette } from "@/components/navigation/command-palette";

export function TopNav() {
  const pathname = usePathname();
  const hydrated = useHasHydrated();
  const [commandOpen, setCommandOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [skipperMenuOpen, setSkipperMenuOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const skipperRef = useRef<HTMLDivElement>(null);

  const storeMembers = useCommunityStore((state) => state.members);
  const storeMember = useCommunityStore((state) => state.getCurrentMember());
  const membersCount = hydrated
    ? storeMembers.filter((m) => m.visibility !== "hidden").length
    : INITIAL_MEMBERS.length;
  const currentMember = hydrated ? storeMember : INITIAL_MEMBERS[0];
  const toggleCollaboration = useCommunityStore((state) => state.toggleCollaboration);
  const isRoleSyncing = useCommunityStore((state) => state.isRoleSyncing);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
      if (skipperRef.current && !skipperRef.current.contains(e.target as Node)) {
        setSkipperMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setToolsOpen(false);
        setSkipperMenuOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navLinks = [
    { href: "/home", label: "Skärgården" },
    { href: "/uppdrag", label: "Uppdrag" },
    { href: "/medlemmar", label: "Besättning" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#f6f4ed]/[0.94] backdrop-blur-md border-b border-[#d7d5ca]">
      <div className="mx-auto flex h-[58px] max-w-[1360px] items-center gap-2 sm:gap-3.5 px-[var(--gut,20px)]">
        {/* Skeppsvarvet Anchor & Baltic Navy Brand Mark */}
        <Link
          href="/home"
          className="group mr-auto flex items-center gap-2.5 min-h-[44px] min-w-0"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] bg-[#0f2331] text-white transition-transform duration-150 ease-[cubic-bezier(.4,0,.2,1)] group-hover:-rotate-9 group-hover:scale-110">
            <Anchor className="h-4 w-4 text-white" strokeWidth={2.2} />
          </span>
          <span className="font-sans text-[17px] sm:text-[19px] font-bold tracking-[-0.04em] text-[#0f2331] whitespace-nowrap">
            skeppsvarvet
            <span className="hidden sm:inline font-normal text-[#6c7982]"> · skärgården</span>
          </span>
        </Link>

        {/* Tools / Mobile Unified Menu */}
        <div className="relative" ref={toolsRef}>
          <button
            type="button"
            onClick={() => setToolsOpen((p) => !p)}
            aria-expanded={toolsOpen}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[14px] transition-colors cursor-pointer",
              toolsOpen ? "text-[#0f2331] font-medium" : "text-[#4d5c66] hover:text-[#0f2331]"
            )}
          >
            <span className="hidden md:inline">Sjökort &amp; Verktyg</span>
            <span className="md:hidden font-medium text-[#0f2331]">Meny</span>
            <span
              className={cn(
                "inline-block h-[5px] w-[5px] border-r-[1.5px] border-b-[1.5px] border-current transition-transform duration-200",
                toolsOpen ? "translate-y-[1px] -rotate-135" : "-translate-y-[2px] rotate-45"
              )}
            />
          </button>

          {toolsOpen && (
            <div className="absolute right-0 top-[calc(100%+10px)] w-[310px] sm:w-[340px] rounded-[8px] border border-[#d7d5ca] bg-[#ffffff] p-1.5 shadow-[0_18px_40px_-16px_rgba(15,35,49,0.28)] z-[80]">
              <Link
                href="/home#matchning"
                onClick={() => setToolsOpen(false)}
                className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 rounded-[6px] p-2.5 hover:bg-[#eeebe2] transition-colors"
              >
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] bg-[#f7e5df] text-[#b3381c]">
                  <Compass className="h-4 w-4" />
                </span>
                <span>
                  <b className="block text-[14px] text-[#0f2331] font-semibold">Partnermatcharen</b>
                  <small className="block text-[12.5px] leading-[1.35] text-[#4d5c66]">
                    Para ihop kunskap, LLM-stack &amp; medgrundare.
                  </small>
                </span>
                <i className="not-italic font-mono text-[13px] text-[#6c7982]">→</i>
              </Link>

              <Link
                href="/profil/installningar"
                onClick={() => setToolsOpen(false)}
                className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 rounded-[6px] p-2.5 hover:bg-[#eeebe2] transition-colors"
              >
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] bg-[#eadcc0] text-[#0f2331]">
                  <Ship className="h-4 w-4" />
                </span>
                <span>
                  <b className="block text-[14px] text-[#0f2331] font-semibold">Båtbyggarstudion</b>
                  <small className="block text-[12.5px] leading-[1.35] text-[#4d5c66]">
                    Rigga ditt skepp, backlänk &amp; utbytesämnen.
                  </small>
                </span>
                <i className="not-italic font-mono text-[13px] text-[#6c7982]">→</i>
              </Link>

              <Link
                href="/om-integritet"
                onClick={() => setToolsOpen(false)}
                className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 rounded-[6px] p-2.5 hover:bg-[#eeebe2] transition-colors"
              >
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] bg-[#dcefe2] text-[#1f6b53]">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span>
                  <b className="block text-[14px] text-[#0f2331] font-semibold">GDPR &amp; Brandvägg</b>
                  <small className="block text-[12.5px] leading-[1.35] text-[#4d5c66]">
                    Strikt opt-in, export &amp; full datakontroll.
                  </small>
                </span>
                <i className="not-italic font-mono text-[13px] text-[#6c7982]">→</i>
              </Link>

              <a
                href="https://opensverige.se"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setToolsOpen(false)}
                className="grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 rounded-[6px] p-2.5 hover:bg-[#eeebe2] transition-colors"
              >
                <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[6px] bg-[#0f2331] text-[#f6f4ed] font-mono text-[13px] font-bold">
                  os
                </span>
                <span>
                  <b className="block text-[14px] text-[#0f2331] font-semibold">opensverige.se</b>
                  <small className="block text-[12.5px] leading-[1.35] text-[#4d5c66]">
                    Nätverket, Discord-kanaler &amp; community.
                  </small>
                </span>
                <i className="not-italic font-mono text-[13px] text-[#6c7982]">↗</i>
              </a>

              {/* Mobile Navigation Rows inside Meny */}
              <div className="md:hidden border-t border-[#d7d5ca] mt-1.5 pt-1.5 space-y-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setToolsOpen(false)}
                    className="flex items-center justify-between min-h-[42px] px-2.5 rounded-[6px] text-[15px] font-semibold text-[#0f2331] hover:bg-[#eeebe2]"
                  >
                    <span>{link.label}</span>
                    <i className="not-italic font-mono text-[#6c7982]">→</i>
                  </Link>
                ))}
                <Link
                  href="/sign-in"
                  onClick={() => setToolsOpen(false)}
                  className="flex items-center justify-between min-h-[42px] px-2.5 rounded-[6px] text-[15px] font-semibold text-[#b3381c] hover:bg-[#eeebe2]"
                >
                  <span>Skapa byggprofil</span>
                  <i className="not-italic font-mono">→</i>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-0.5">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href || (link.href === "/home" && pathname === "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-2.5 py-1.5 text-[14px] transition-colors",
                  isActive
                    ? "text-[#0f2331] font-semibold underline decoration-[#b3381c] decoration-2 underline-offset-[6px]"
                    : "text-[#4d5c66] hover:text-[#0f2331]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Search Command Trigger */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="inline-flex items-center gap-1.5 h-[38px] px-3 rounded-full border border-[#d7d5ca] bg-[#ffffff] hover:border-[#0f2331] text-[13px] text-[#4d5c66] hover:text-[#0f2331] transition-colors cursor-pointer shrink-0"
          title="Sök i hela varvet (⌘K eller /)"
        >
          <Search className="h-3.5 w-3.5 text-[#b3381c]" />
          <span className="hidden sm:inline font-sans">Sök</span>
          <kbd className="hidden sm:inline-block font-mono text-[10px] text-[#6c7982]">
            ⌘K
          </kbd>
        </button>

        {/* Outline Pill CTA / Active Builder Switch */}
        {currentMember ? (
          <div className="relative shrink-0" ref={skipperRef}>
            <button
              type="button"
              onClick={() => setSkipperMenuOpen((p) => !p)}
              className="hidden sm:inline-flex items-center gap-2 h-[38px] px-3.5 rounded-full border border-[#0f2331] text-[#0f2331] hover:bg-[#0f2331] hover:text-white text-[13.5px] font-bold transition-all cursor-pointer"
              title="Skepparkonto & profilinställningar"
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  currentMember.isOpenForCollaboration ? "bg-[#1f6b53]" : "bg-[#6c7982]"
                )}
              />
              <span className="max-w-[115px] truncate">{currentMember.displayName}</span>
            </button>

            {skipperMenuOpen && (
              <div className="absolute right-0 mt-2.5 w-64 rounded-[8px] border border-[#d7d5ca] bg-[#ffffff] p-2 shadow-[0_18px_40px_-16px_rgba(15,35,49,0.28)] z-[80]">
                <div className="px-2.5 py-2 border-b border-[#d7d5ca] mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={currentMember.discordAvatar}
                      alt={currentMember.displayName}
                      className="h-9 w-9 rounded-[4px] border border-[#d7d5ca] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#0f2331] truncate">
                        {currentMember.displayName}
                      </p>
                      <p className="font-mono text-[11px] text-[#6c7982] truncate">
                        @{currentMember.discordUsername}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCollaboration(currentMember.id)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-[5px] text-xs font-medium bg-[#f6f4ed] hover:bg-[#eeebe2] border border-[#d7d5ca] mb-1.5 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-[#0f2331]">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        currentMember.isOpenForCollaboration ? "bg-[#1f6b53]" : "bg-[#6c7982]"
                      )}
                    />
                    <span>
                      {currentMember.isOpenForCollaboration
                        ? "Öppen för besättning"
                        : "Bygger solo"}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] uppercase text-[#b3381c]">
                    {isRoleSyncing ? "..." : "Växla"}
                  </span>
                </button>

                <div className="space-y-0.5 text-[13px]">
                  <Link
                    href={`/u/${currentMember.discordUsername}`}
                    onClick={() => setSkipperMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-[#23333f] hover:bg-[#eeebe2] hover:text-[#0f2331]"
                  >
                    <Users className="h-3.5 w-3.5 text-[#b3381c]" />
                    <span>Min byggprofil</span>
                  </Link>
                  <Link
                    href="/sign-in"
                    onClick={() => setSkipperMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-[#23333f] hover:bg-[#eeebe2] hover:text-[#0f2331]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#b3381c]" />
                    <span>Skapa / byt byggprofil</span>
                  </Link>
                  <Link
                    href="/profil/installningar"
                    onClick={() => setSkipperMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-[#23333f] hover:bg-[#eeebe2] hover:text-[#0f2331]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#4d5c66]" />
                    <span>Båtbyggarstudion</span>
                  </Link>
                  <Link
                    href="/uppdrag"
                    onClick={() => setSkipperMenuOpen(false)}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-[5px] text-[#23333f] hover:bg-[#eeebe2] hover:text-[#0f2331]"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-[#4d5c66]" />
                    <span>Uppdrag &amp; Efterlysningar</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/sign-in"
            className="hidden sm:inline-flex items-center h-[38px] px-4 rounded-full border border-[#0f2331] text-[#0f2331] hover:bg-[#0f2331] hover:text-white text-[14px] font-bold transition-all"
          >
            Skapa profil
          </Link>
        )}

        {/* Solid Baltic Navy Discord Pill */}
        <a
          href="https://discord.gg/ZbV4qB34um"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-[38px] px-3 sm:px-4 rounded-full bg-[#0f2331] hover:bg-[#173549] text-white text-[14px] font-bold tracking-[-0.01em] transition-colors shrink-0 group"
        >
          <DiscordIcon className="h-[17px] w-[17px] text-white group-hover:text-[#8a93f7] transition-colors" />
          <span className="hidden sm:inline">Discord</span>
          <span className="font-mono text-[11px] font-normal opacity-70 tabular-nums">
            {membersCount}
          </span>
        </a>
      </div>

      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
    </header>
  );
}
