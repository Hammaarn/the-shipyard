"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Users,
  ShieldCheck,
  Anchor,
  Ship,
  Sparkles,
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

    if (!q || "öppen samarbete status".includes(q)) {
      results.push({
        id: "act-collab",
        category: "Snabbåtgärder",
        title: currentMember?.isOpenForCollaboration
          ? "Växla status: Sätt till 'Bygger solo'"
          : "Växla status: Sätt till 'Öppen för samarbete'",
        subtitle: "Ändrar din lokala profil",
        icon: Anchor,
        action: () => {
          if (currentMember) toggleCollaboration(currentMember.id);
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

    if (!q || "redigera profil studio inställningar".includes(q)) {
      results.push({
        id: "act-studio",
        category: "Snabbåtgärder",
        title: "Öppna Båtbyggarstudion",
        subtitle: "Hantera tekniker, skepp, utbytesämnen och backlänk",
        icon: Sparkles,
        action: () => {
          router.push("/profil/installningar");
          onClose();
        },
      });
    }

    const pages = [
      { path: "/home", title: "Varvets Startsida", subtitle: "Översikt, 3D-flotta och matchningsmotor", icon: Ship },
      { path: "/home#matchning", title: "Kunskaps- & Partnermatcharen", subtitle: "Para ihop kompetens och modeller med byggpartners", icon: Sparkles },
      { path: "/bygg", title: "Bygg ditt skepp", subtitle: "Namnge, måla och sjösätt ett projekt", icon: Ship },
      { path: "/uppdrag", title: "Uppdrag & Efterlysningar", subtitle: "Kunskapsutbyte, medgrundare och samarbeten", icon: Briefcase },
      { path: "/medlemmar", title: "Varvskatalogen", subtitle: "Sök och hitta verifierade byggare", icon: Users },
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

    const matchingSkills = CANONICAL_SKILLS.filter(
      (s) => !q || s.displayName.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    ).slice(0, 4);

    matchingSkills.forEach((s) => {
      results.push({
        id: `skill-${s.slug}`,
        category: "Tekniker & Sök",
        title: `Sök byggare inom ${s.displayName}`,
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
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#0f2331]/55 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="w-full max-w-2xl rounded-[7px] border border-[#d7d5ca] bg-[#ffffff] shadow-[0_24px_56px_-18px_rgba(15,35,49,0.38)] overflow-hidden flex flex-col max-h-[80vh]"
            onKeyDown={handleKeyDownList}
          >
            {/* Input Bar */}
            <div className="relative flex items-center px-4 py-3.5 border-b border-[#d7d5ca] bg-[#f6f4ed]">
              <Search className="h-4 w-4 text-[#b3381c] mr-3 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder="Sök skärgårdshamn, byggare, teknik eller skepp..."
                className="w-full bg-transparent text-sm sm:text-base text-[#0f2331] placeholder-[#6c7982] focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => handleQueryChange("")}
                  className="p-1 rounded text-[#6c7982] hover:text-[#0f2331] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block rounded-[3px] bg-[#eeebe2] border border-[#d7d5ca] px-1.5 py-0.5 text-[10px] font-mono text-[#4d5c66]">
                  ESC
                </kbd>
              )}
            </div>

            {/* Results List */}
            <div className="overflow-y-auto p-2 divide-y divide-[#d7d5ca]/60">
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
                      className={`w-full text-left flex items-center justify-between p-3 rounded-[4px] transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#eeebe2] text-[#0f2331]"
                          : "text-[#23333f] hover:bg-[#f6f4ed]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`h-8 w-8 rounded-[4px] flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? "bg-[#0f2331] border-[#0f2331] text-white"
                              : "bg-[#f6f4ed] border-[#d7d5ca] text-[#4d5c66]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-semibold truncate text-[#0f2331]">
                            {item.title}
                          </p>
                          {item.subtitle && (
                            <p className="text-[12px] text-[#4d5c66] truncate">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-2 shrink-0">
                        <span className="text-[10px] uppercase font-mono tracking-[0.11em] text-[#6c7982] hidden sm:inline">
                          {item.category}
                        </span>
                        {isSelected && (
                          <CornerDownLeft className="h-3.5 w-3.5 text-[#b3381c]" />
                        )}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-10 text-center text-xs text-[#4d5c66]">
                  Inga resultat matchade &quot;{query}&quot;. Testa att söka på &quot;rust&quot;, &quot;next.js&quot; eller &quot;astrid&quot;.
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div className="px-4 py-2.5 border-t border-[#d7d5ca] bg-[#f6f4ed] flex items-center justify-between text-[11px] text-[#6c7982] font-mono">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-white px-1 py-0.5 text-[9px] border border-[#d7d5ca]">↑</kbd>
                  <kbd className="rounded bg-white px-1 py-0.5 text-[9px] border border-[#d7d5ca]">↓</kbd>
                  <span>Navigera</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded bg-white px-1 py-0.5 text-[9px] border border-[#d7d5ca]">↵</kbd>
                  <span>Välj</span>
                </span>
              </div>
              <span>skeppsvarvet • farled &amp; sök</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
