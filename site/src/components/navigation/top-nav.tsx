"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Anchor,
  Compass,
  Users,
  Ship,
  Sparkles,
  Menu,
  X,
  Radio,
  Settings,
  ShieldCheck,
  ExternalLink,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { CommandPalette } from "@/components/navigation/command-palette";

export function TopNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const currentMember = useCommunityStore((state) => state.getCurrentMember());
  const toggleCollaboration = useCommunityStore((state) => state.toggleCollaboration);
  const isRoleSyncing = useCommunityStore((state) => state.isRoleSyncing);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === "/" &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navLinks = [
    { href: "/medlemmar", label: "Varvskatalogen", icon: Users },
    { href: "/hackathons", label: "Hackathons & Lag", icon: Compass },
    { href: "/om-integritet", label: "GDPR & Integritet", icon: ShieldCheck },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200",
        scrolled
          ? "border-b border-[#1b253b] bg-[#070b12]/85 backdrop-blur-md shadow-lg shadow-black/40"
          : "border-b border-transparent bg-gradient-to-b from-[#070b12]/90 to-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3 transition-opacity hover:opacity-90"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 via-cyan-500/10 to-transparent border border-emerald-500/30 shadow-inner shadow-emerald-500/10">
            <Anchor className="h-5 w-5 text-emerald-400 transition-transform duration-300 group-hover:rotate-12" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#070b12]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold tracking-tight text-white text-base">
              <span>The Shipyard</span>
              <span className="rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                OpenSverige
              </span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wide">
              Varvet för AI-byggare & samarbete
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-slate-800/60 text-white shadow-sm border border-slate-700/50"
                    : "text-slate-300 hover:bg-slate-800/30 hover:text-white"
                )}
              >
                <Icon className={cn("h-4 w-4", isActive ? "text-emerald-400" : "text-slate-400")} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick Command Palette Trigger (Keyboard / Fitts Law) */}
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          className="hidden lg:flex items-center gap-2 rounded-xl bg-slate-900/80 border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:border-emerald-500/40 transition-all btn-tactile cursor-pointer"
          title="Sök i hela varvet (⌘K eller /)"
        >
          <Search className="h-3.5 w-3.5 text-emerald-400" />
          <span>Snabbkommando...</span>
          <kbd className="font-mono text-[10px] bg-slate-800 border border-slate-700 px-1 py-0.2 rounded text-slate-400">
            ⌘K
          </kbd>
        </button>

        {/* User Identity & Quick Status Controls */}
        <div className="hidden sm:flex items-center gap-3">
          {currentMember && (
            <>
              {/* Quick Status Toggle ("Öppen för samarbete") */}
              <button
                type="button"
                onClick={() => toggleCollaboration(currentMember.id)}
                title="Klicka för att växla samarbetsstatus och synka Discord-roller"
                className={cn(
                  "group flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all border btn-tactile",
                  currentMember.isOpenForCollaboration
                    ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/50 shadow-sm shadow-emerald-500/10"
                    : "bg-slate-900/80 border-slate-800 text-slate-400 hover:bg-slate-800"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    currentMember.isOpenForCollaboration
                      ? "bg-emerald-400 animate-pulse"
                      : "bg-slate-500"
                  )}
                />
                <span>
                  {currentMember.isOpenForCollaboration
                    ? "Öppen för samarbete"
                    : "Upptagen / Bygger"}
                </span>
                {isRoleSyncing && (
                  <span className="text-[10px] text-cyan-400 font-mono animate-spin">
                    ⟳
                  </span>
                )}
              </button>

              {/* Profile Avatar / Studio Link */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <Link
                  href={`/u/${currentMember.discordUsername}`}
                  className="group flex items-center gap-2 rounded-lg p-1 hover:bg-slate-800/40 transition-colors btn-tactile"
                  title="Gå till din profil"
                >
                  <img
                    src={currentMember.discordAvatar}
                    alt={currentMember.displayName}
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-700 group-hover:ring-emerald-400 transition-all"
                  />
                  <div className="hidden lg:block text-left text-xs">
                    <p className="font-semibold text-white leading-tight">
                      {currentMember.displayName}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-tight">
                      @{currentMember.discordUsername}
                    </p>
                  </div>
                </Link>

                <Link
                  href="/profil/installningar"
                  className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors btn-tactile"
                  title="Båtbyggarstudion & Inställningar"
                >
                  <Settings className="h-4 w-4" />
                </Link>
              </div>
            </>
          )}

          {/* Join Discord CTA */}
          <a
            href="https://discord.gg/opensverige"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600/90 hover:bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:shadow-indigo-500/20 btn-tactile"
          >
            <span>Discord</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2">
          {currentMember && (
            <button
              onClick={() => toggleCollaboration(currentMember.id)}
              className={cn(
                "p-1.5 rounded-full border text-xs",
                currentMember.isOpenForCollaboration
                  ? "border-emerald-500/40 text-emerald-400 bg-emerald-950/30"
                  : "border-slate-800 text-slate-400 bg-slate-900"
              )}
            >
              <Radio className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Öppna meny"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-slate-800 bg-[#070b12] px-4 pt-2 pb-6 space-y-3"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <Icon className="h-4 w-4 text-emerald-400" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {currentMember && (
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <Link
                  href={`/u/${currentMember.discordUsername}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white hover:bg-slate-800"
                >
                  <img
                    src={currentMember.discordAvatar}
                    alt={currentMember.displayName}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <span>Min profil ({currentMember.displayName})</span>
                </Link>

                <Link
                  href="/profil/installningar"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Båtbyggarstudion & GDPR</span>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Command Palette (⌘K) */}
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
      />
    </header>
  );
}
