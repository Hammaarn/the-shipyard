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
  Briefcase,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useCommunityStore } from "@/lib/store";
import { INITIAL_MEMBERS } from "@/lib/data/community-data";
import { useHasHydrated } from "@/lib/utils/use-has-hydrated";
import { CommandPalette } from "@/components/navigation/command-palette";

export function TopNav() {
  const pathname = usePathname();
  const hydrated = useHasHydrated();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [skipperMenuOpen, setSkipperMenuOpen] = useState(false);
  const skipperRef = useRef<HTMLDivElement>(null);

  const storeMember = useCommunityStore((state) => state.getCurrentMember());
  const currentMember = hydrated ? storeMember : INITIAL_MEMBERS[0];
  const toggleCollaboration = useCommunityStore((state) => state.toggleCollaboration);
  const isRoleSyncing = useCommunityStore((state) => state.isRoleSyncing);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close skipper menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (skipperRef.current && !skipperRef.current.contains(e.target as Node)) {
        setSkipperMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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

  // Hick-Hyman Law & Less-is-More: 3 Core Maritime Journeys
  const navLinks = [
    { href: "/home", label: "Torrdockan", icon: Ship },
    { href: "/uppdrag", label: "Uppdrag & Marknad", icon: Briefcase },
    { href: "/medlemmar", label: "Besättning", icon: Users },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200 border-b",
        scrolled
          ? "bg-[#04070e]/95 backdrop-blur-md border-white/[0.08] shadow-2xl shadow-black/60"
          : "bg-[#04070e]/80 backdrop-blur-md border-white/[0.04]"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Brand / Logo (Architectural Anchor) */}
        <Link
          href="/"
          className="group flex items-center gap-2 sm:gap-3 min-w-0 shrink transition-opacity hover:opacity-95"
        >
          <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 shadow-inner group-hover:border-emerald-500/30 transition-colors">
            <Anchor className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-emerald-400 transition-transform duration-300 group-hover:rotate-12" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#04070e]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 font-heading font-bold tracking-tight text-white text-sm sm:text-[15px] truncate">
              <span className="truncate">The Shipyard</span>
              <span className="hidden sm:inline-block rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-mono tracking-wider font-semibold text-emerald-400 border border-emerald-500/20">
                VARVET
              </span>
            </div>
            <p className="hidden sm:block text-[10px] text-slate-400 tracking-wider font-mono uppercase">
              59°19′N • OPENSVERIGE
            </p>
          </div>
        </Link>

        {/* Desktop Navigation (Hick's Law: 3 focused pillars) */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.02] border border-white/[0.05]">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href === "/home" && pathname === "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-150",
                  isActive
                    ? "bg-white/[0.09] text-white shadow-sm font-semibold border border-white/10"
                    : "text-slate-300 hover:bg-white/[0.04] hover:text-white border border-transparent"
                )}
              >
                <Icon className={cn("h-3.5 w-3.5", isActive ? "text-emerald-400" : "text-slate-400")} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Control Strip: Search + Skipper Capsule */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Quick Command Palette Trigger (Fitts's Law) */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-white/10 px-2.5 sm:px-3 py-1.5 text-xs text-slate-300 hover:text-white transition-all cursor-pointer shadow-sm shrink-0"
            title="Sök i hela varvet (⌘K eller /)"
          >
            <Search className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline font-sans text-xs">Sök</span>
            <kbd className="hidden sm:inline-block font-mono text-[10px] bg-white/[0.06] border border-white/10 px-1.5 py-0.5 rounded text-slate-400">
              ⌘K
            </kbd>
          </button>

          {/* Unified Skipper Capsule (Law of Common Region) */}
          {currentMember ? (
            <div className="relative shrink-0" ref={skipperRef}>
              <button
                type="button"
                onClick={() => setSkipperMenuOpen((prev) => !prev)}
                className={cn(
                  "group flex items-center gap-2.5 rounded-xl p-1 sm:pr-2.5 bg-white/[0.03] hover:bg-white/[0.07] border transition-all cursor-pointer shrink-0",
                  skipperMenuOpen
                    ? "border-emerald-500/40 ring-1 ring-emerald-500/30 bg-white/[0.07]"
                    : "border-white/[0.08] hover:border-white/15"
                )}
                title="Skepparens kommandocentral"
              >
                <div className="relative shrink-0">
                  <img
                    src={currentMember.discordAvatar}
                    alt={currentMember.displayName}
                    className="h-7 w-7 rounded-lg object-cover ring-1 ring-white/10 shrink-0"
                  />
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-[#04070e]",
                      currentMember.isOpenForCollaboration
                        ? "bg-emerald-400 animate-pulse"
                        : "bg-slate-500"
                    )}
                  />
                </div>
                <div className="text-left hidden sm:block">
                  <span className="block text-xs font-semibold text-white leading-tight">
                    {currentMember.displayName}
                  </span>
                  <span className="block text-[9px] font-mono text-slate-400 leading-tight">
                    {currentMember.isOpenForCollaboration ? "Klar att segla" : "I dockan"}
                  </span>
                </div>
              </button>

              {/* Tactical Dropdown Popover */}
              <AnimatePresence>
                {skipperMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-72 rounded-2xl bg-[#070c18] border border-white/10 p-2 shadow-2xl shadow-black/80 z-50 backdrop-blur-2xl"
                  >
                    {/* Header Info */}
                    <div className="p-3 border-b border-white/[0.06] mb-1">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={currentMember.discordAvatar}
                          alt={currentMember.displayName}
                          className="h-9 w-9 rounded-xl object-cover ring-1 ring-white/10"
                        />
                        <div className="overflow-hidden">
                          <p className="text-xs font-bold text-white truncate">
                            {currentMember.displayName}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400 truncate">
                            @{currentMember.discordUsername}
                          </p>
                        </div>
                      </div>
                      {currentMember.activeVessel && (
                        <div className="mt-2.5 px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.05] flex items-center justify-between text-[10px] font-mono">
                          <span className="text-slate-400">Skepp:</span>
                          <span className="text-emerald-300 font-semibold truncate max-w-[150px]">
                            {currentMember.activeVessel.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Collaboration Beacon Toggle Action */}
                    <div className="p-1 mb-1">
                      <button
                        type="button"
                        onClick={() => toggleCollaboration(currentMember.id)}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border",
                          currentMember.isOpenForCollaboration
                            ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/50"
                            : "bg-white/[0.03] border-white/[0.06] text-slate-400 hover:bg-white/[0.06] hover:text-white"
                        )}
                      >
                        <div className="flex items-center gap-2">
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
                              ? "Öppen för besättning"
                              : "I torrdockan (Upptagen)"}
                          </span>
                        </div>
                        {isRoleSyncing ? (
                          <span className="text-[10px] text-cyan-400 font-mono animate-spin">
                            ⟳
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono text-slate-400 uppercase">
                            Växla
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Navigation Items */}
                    <div className="space-y-0.5 border-t border-white/[0.06] pt-1">
                      <Link
                        href={`/u/${currentMember.discordUsername}`}
                        onClick={() => setSkipperMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <Ship className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Min Skepparprofil</span>
                      </Link>

                      <Link
                        href="/sign-in"
                        onClick={() => setSkipperMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                        <span>Skapa / byt byggprofil</span>
                      </Link>

                      <Link
                        href="/profil/installningar"
                        onClick={() => setSkipperMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <Settings className="h-3.5 w-3.5 text-slate-400" />
                        <span>Båtbyggarstudion & Rigging</span>
                      </Link>

                      <Link
                        href="/om-integritet"
                        onClick={() => setSkipperMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                        <span>GDPR & Brandvägg</span>
                      </Link>

                      <a
                        href="https://discord.gg/opensverige"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setSkipperMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <Radio className="h-3.5 w-3.5 text-indigo-400" />
                          <span>OpenSverige Discord</span>
                        </span>
                        <ExternalLink className="h-3 w-3 text-slate-500" />
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              href="/profil/installningar"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 px-3.5 py-1.5 text-xs font-bold shadow-sm shadow-emerald-500/20 hover:shadow-emerald-500/35 transition-all"
            >
              <Sparkles size={13} />
              <span>Mönstra på</span>
            </Link>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-xl p-2 text-slate-400 hover:text-white hover:bg-white/[0.05] transition-colors"
            aria-label="Öppna navigering"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
            className="md:hidden border-b border-white/10 bg-[#04070e] px-4 pt-2 pb-6 space-y-3"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.05] hover:text-white transition-colors"
                  >
                    <Icon className="h-4 w-4 text-emerald-400" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {currentMember && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <Link
                  href={`/u/${currentMember.discordUsername}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white hover:bg-white/[0.05] transition-colors"
                >
                  <img
                    src={currentMember.discordAvatar}
                    alt={currentMember.displayName}
                    className="h-7 w-7 rounded-lg object-cover ring-1 ring-white/10"
                  />
                  <span>Min profil ({currentMember.displayName})</span>
                </Link>

                <Link
                  href="/profil/installningar"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.05] transition-colors"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Båtbyggarstudion & Rigging</span>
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
