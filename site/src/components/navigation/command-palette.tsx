"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Users,
  Compass,
  ShieldCheck,
  Anchor,
  Ship,
  Sparkles,
  ExternalLink,
  ArrowRight,
  CornerDownLeft,
  X,
  Code2,
  Briefcase,
} from "lucide-react";
import { useCommunityStore } from "@/lib/store";
import { CANONICAL_SKILLS } from "@/lib/data/community-data";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const members = useCommunityStore((state) => state.members);
  const currentMember = useCommunityStore((state) => state.getCurrentMember());
  const toggleCollaboration = useCommunityStore((state) => state.toggleCollaboration);

  // Close on Escape or click outside
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setSelectedIndex(0);
  };

  // Aggregate searchable items
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const results: Array<{
      id: string;
      category: "Sidor & Navigering" | "Byggare i Varvet" | "Tekniker & Sök" | "Snabbåtgärder";
      title: string;
      subtitle?: string;
      icon: React.ComponentType<{ className?: string }>;
      action: () => void;
    }> = [];

    // Quick Actions
    if (!q || "öppen samarbete status".includes(q)) {
      results.push({
        id: "act-collab",
        category: "Snabbåtgärder",
        title: currentMember?.isOpenForCollaboration
          ? "Växla status: Sätt till 'Upptagen / Bygger'"
          : "Växla status: Sätt till 'Öppen för samarbete'",
        subtitle: "Synkar direkt med dina roller i OpenSverige Discord",
        icon: Anchor,
        action: () => {
          if (currentMember) toggleCollaboration(currentMember.id);
          onClose();
        },
      });
    }

    if (!q || "redigera profil studio inställningar".includes(q)) {
      results.push({
        id: "act-studio",
        category: "Snabbåtgärder",
        title: "Öppna Båtbyggarstudion",
        subtitle: "Hantera dina tekniker, skepp och backlänk",
        icon: Sparkles,
        action: () => {
          router.push("/profil/installningar");
          onClose();
        },
      });
    }

    if (!q || "skapa profil gå med registrera".includes(q)) {
      results.push({
        id: "act-join",
        category: "Snabbåtgärder",
        title: "Skapa / anslut byggprofil",
        subtitle: "Publicera din profil för partner- och kunskapsmatchning",
        icon: Users,
        action: () => {
          router.push("/sign-in");
          onClose();
        },
      });
    }

    // Navigation Pages
    const pages = [
      { path: "/home", title: "Varvets Startsida", subtitle: "Översikt, seglande flotta och skeppsbygge", icon: Ship },
      { path: "/home#matchning", title: "Kunskaps- & Partnermatcharen", subtitle: "Para ihop din kompetens och LLM-stack med byggpartners", icon: Sparkles },
      { path: "/uppdrag", title: "Uppdrag & Efterlysningar", subtitle: "Marknad för utvecklare, medgrundare och AI-byggare", icon: Briefcase },
      { path: "/medlemmar", title: "Varvskatalogen", subtitle: "Sök och hitta alla verifierade byggare", icon: Users },
      { path: "/om-integritet", title: "GDPR & Integritetspolicy", subtitle: "Strikt opt-in, dataportabilitet och radering", icon: ShieldCheck },
    ];

    pages.forEach((p) => {
      if (!q || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)) {
        results.push({
          id: `page-${p.path}`,
          category: "Sidor & Navigering",
          title: p.title,
          subtitle: p.subtitle,
          icon: p.icon,
          action: () => {
            router.push(p.path);
            onClose();
          },
        });
      }
    });

    // Members matching query
    if (q) {
      members.forEach((m) => {
        const matchesName = m.displayName.toLowerCase().includes(q);
        const matchesUser = m.discordUsername.toLowerCase().includes(q);
        const matchesSkills = m.skills.some((s) => s.toLowerCase().includes(q));

        if (matchesName || matchesUser || matchesSkills) {
          results.push({
            id: `member-${m.id}`,
            category: "Byggare i Varvet",
            title: `${m.displayName} (@${m.discordUsername})`,
            subtitle: `${m.headline} • ${m.skills.slice(0, 3).join(", ")}`,
            icon: Users,
            action: () => {
              router.push(`/u/${m.discordUsername}`);
              onClose();
            },
          });
        }
      });
    }

    // Popular Skills Matching
    const matchingSkills = CANONICAL_SKILLS.filter(
      (s) => !q || s.displayName.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    ).slice(0, 4);

    matchingSkills.forEach((s) => {
      results.push({
        id: `skill-${s.slug}`,
        category: "Tekniker & Sök",
        title: `Sök efter byggare inom ${s.displayName}`,
        subtitle: `Kategori: ${s.category}`,
        icon: Code2,
        action: () => {
          router.push(`/medlemmar?q=${encodeURIComponent(s.displayName)}`);
          onClose();
        },
      });
    });

    return results;
  }, [query, members, currentMember, toggleCollaboration, router, onClose]);

  // Keyboard navigation through search results
  const handleKeyDownList = useCallback(
    (e: React.KeyboardEvent) => {
      if (items.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % items.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + items.length) % items.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (items[selectedIndex]) {
          items[selectedIndex].action();
        }
      }
    },
    [items, selectedIndex]
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#090e18] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            onKeyDown={handleKeyDownList}
          >
            {/* Input Bar */}
            <div className="relative flex items-center px-4 py-3.5 border-b border-white/10 bg-[#060a12]">
              <Search className="h-5 w-5 text-emerald-400 mr-3 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Sök byggare, tekniker, hackathons eller snabbåtgärder..."
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => handleQueryChange("")}
                  className="p-1 rounded-md text-slate-500 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block rounded bg-slate-800 border border-slate-700 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                  ESC
                </kbd>
              )}
            </div>

            {/* Results List */}
            <div className="overflow-y-auto p-2 divide-y divide-white/5 space-y-1">
              {items.length > 0 ? (
                items.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.action}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full text-left flex items-center justify-between p-3 rounded-xl transition-all ${
                        isSelected
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-white"
                          : "text-slate-300 hover:bg-slate-800/40 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                              : "bg-slate-900 border-slate-800 text-slate-400"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold truncate text-white">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-[11px] text-slate-400 truncate">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-2 shrink-0">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 hidden sm:inline">
                          {item.category}
                        </span>
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-10 text-center text-xs text-slate-500">
                  Inga resultat matchade &quot;{query}&quot;. Testa att söka på en teknik som &quot;rust&quot;, &quot;next.js&quot; eller &quot;astrid&quot;.
                </div>
              )}
            </div>

            {/* Footer Navigation Hints */}
            <div className="px-4 py-2 border-t border-white/5 bg-[#05080e] flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] border border-slate-700">↑</kbd>
                  <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] border border-slate-700">↓</kbd>
                  <span>Navigera</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-slate-800 px-1 py-0.5 text-[9px] border border-slate-700">↵</kbd>
                  <span>Välj</span>
                </span>
              </div>
              <span>The Shipyard Command Palette</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
