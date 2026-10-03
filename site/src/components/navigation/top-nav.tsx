"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, Anchor, ChevronDown, LogOut, User, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useShipyardStore } from "@/lib/store";

function NavLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  const [active, setActive] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClick = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setActive(true);
    timeoutRef.current = setTimeout(() => setActive(false), 100);
    onClick?.();
  }, [onClick]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <a
      href={href}
      onClick={handleClick}
      className={cn(
        "group relative text-sm font-medium",
        "text-[var(--text-secondary)]",
        "transition-colors duration-150 ease-out",
        "hover:text-[var(--text-primary)]",
        "focus-visible:outline-none focus-visible:rounded-[var(--radius-sm)]",
        "focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
      )}
    >
      {label}

      <span
        className={cn(
          "absolute bottom-[-4px] left-0 h-px w-full",
          "origin-left bg-[var(--gold)]",
          "transition-[transform,opacity]",
          "duration-200",
          "ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          "scale-x-0 opacity-0",
          "group-hover:scale-x-100 group-hover:opacity-100",
          active && "scale-x-100 opacity-60"
        )}
        aria-hidden="true"
      />
    </a>
  );
}

export function TopNav() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const shouldReduce = useReducedMotion();

  const user = useShipyardStore((state) => state.user);
  const switchRole = useShipyardStore((state) => state.switchRole);
  const signOut = useShipyardStore((state) => state.signOut);

  useEffect(() => {
    useShipyardStore.persist.rehydrate();
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 100);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = () => {
    signOut();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  const handleSwitchRole = () => {
    switchRole();
    setDropdownOpen(false);
    setMobileOpen(false);
    
    const updatedUser = useShipyardStore.getState().user;
    if (updatedUser) {
      router.push(updatedUser.currentRole === "builder" ? "/builder-dashboard" : "/client-dashboard");
    }
  };

  const toggleMobile = useCallback(() => setMobileOpen((prev) => !prev), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const getNavLinks = () => {
    if (!mounted || !user) {
      return [
        { href: "/jobs", label: "Jobs" },
        { href: "/builders", label: "Builders" },
        { href: "/scans", label: "Scans" },
        { href: "#how-it-works", label: "How It Works" },
      ];
    }

    if (user.currentRole === "client") {
      return [
        { href: "/client-dashboard", label: "Captain's Deck" },
        { href: "/post-job", label: "Chart a Course" },
        { href: "/builders", label: "Discover Builders" },
        { href: "/scans", label: "Scans Overview" },
      ];
    } else {
      return [
        { href: "/builder-dashboard", label: "Workshop" },
        { href: "/jobs", label: "Discover Voyages" },
        { href: "/builder-dashboard#applications", label: "My Applications" },
        { href: "/builder-dashboard#earnings", label: "Earnings" },
      ];
    }
  };

  const links = getNavLinks();

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50",
        "backdrop-blur-md",
        "border-b border-[var(--border-subtle)]",
        "transition-[background-color,box-shadow] duration-300 ease-out",
        scrolled
          ? "bg-[var(--surface-overlay)] shadow-[var(--shadow-md)]"
          : "bg-[rgba(240,246,255,0.82)] shadow-none"
      )}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"
        aria-label="Main navigation"
      >
        <a
          href="/"
          className={cn(
            "group flex items-center gap-2 no-underline",
            "text-[var(--text-primary)]",
            "rounded-[var(--radius-sm)]",
            "transition-opacity duration-150 ease-out",
            "hover:opacity-90",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
          )}
          aria-label="The Shipyard — Home"
        >
          <span
            className={cn(
              "flex items-center",
              "transition-transform duration-[250ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
              "group-hover:rotate-[15deg]",
              "group-active:rotate-0 group-active:duration-[80ms] group-active:ease-out"
            )}
          >
            <Anchor
              className="h-6 w-6 text-[var(--gold)]"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </span>
          <span className="font-heading text-lg font-bold tracking-tight">
            The Shipyard
          </span>
        </a>

        <ul className="hidden items-center gap-8 md:flex" role="list">
          {links.map((link) => (
            <li key={link.href}>
              <NavLink href={link.href} label={link.label} />
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          {mounted && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all border border-[var(--border-subtle)] cursor-pointer",
                  "bg-[var(--surface)] hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                )}
                aria-expanded={dropdownOpen}
              >
                <div className="w-5 h-5 rounded-full bg-[var(--gold-muted)] flex items-center justify-center text-[10px]">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <span>{user.name}</span>
                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", dropdownOpen && "rotate-180")} />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={shouldReduce ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-1.5 shadow-xl"
                  >
                    <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                      <p className="text-xs text-[var(--text-tertiary)] uppercase font-semibold">Role</p>
                      <p className="text-sm font-bold mt-0.5">
                        {user.currentRole === "client" ? "Captain" : "Builder"}
                      </p>
                    </div>

                    <button
                      onClick={handleSwitchRole}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover)] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Switch to {user.currentRole === "client" ? "Builder" : "Client"}</span>
                    </button>

                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--text-secondary)] hover:text-red-600 hover:bg-[var(--hover)] transition-colors cursor-pointer border-t border-[var(--border-subtle)] mt-1"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <a
                href="/sign-in"
                className={cn(
                  "rounded-[var(--radius-md)] px-4 py-2 text-sm font-medium",
                  "text-[var(--text-secondary)]",
                  "transition-colors duration-150 ease-out",
                  "hover:text-[var(--text-primary)]",
                  "active:opacity-70",
                  "focus-visible:outline-none focus-visible:ring-2",
                  "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
                )}
              >
                Sign In
              </a>
              <a
                href="/sign-up"
                className={cn(
                  "rounded-[var(--radius-md)] px-5 py-2.5 text-sm font-semibold",
                  "bg-[var(--gold)] text-[var(--text-on-gold)]",
                  "shadow-[0_4px_20px_rgba(200,149,46,0.15)]",
                  "transition-all duration-[140ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  "hover:bg-[var(--gold-muted)]",
                  "hover:shadow-[0_8px_40px_rgba(200,149,46,0.28)]",
                  "hover:-translate-y-px",
                  "active:scale-[0.98] active:translate-y-0",
                  "active:shadow-[0_2px_8px_rgba(200,149,46,0.12)]",
                  "focus-visible:outline-none focus-visible:ring-2",
                  "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
                )}
              >
                Get Started
              </a>
            </>
          )}
        </div>

        <button
          className={cn(
            "flex items-center justify-center rounded-[var(--radius-md)] p-2",
            "text-[var(--text-secondary)] md:hidden",
            "transition-colors duration-150 ease-out",
            "hover:text-[var(--text-primary)]",
            "active:scale-95 active:duration-[80ms] active:ease-out",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
          )}
          onClick={toggleMobile}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      <AnimatePresence mode="wait">
        {mobileOpen && (
          <motion.div
            initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{
              duration: shouldReduce ? 0.01 : 0.15,
              ease: [0, 0, 0.2, 1],
            }}
            className={cn(
              "border-b border-[var(--border-subtle)]",
              "bg-[var(--surface)] px-6 pb-6 md:hidden"
            )}
          >
            <ul className="flex flex-col gap-1 pt-2" role="list">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={cn(
                      "block rounded-[var(--radius-md)] px-3 py-3",
                      "text-base font-medium text-[var(--text-secondary)]",
                      "transition-colors duration-150 ease-out",
                      "hover:bg-[var(--hover)] hover:text-[var(--text-primary)]",
                      "active:bg-[var(--active)] active:scale-[0.99]",
                      "focus-visible:outline-none focus-visible:ring-2",
                      "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
                    )}
                    onClick={closeMobile}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
              {mounted && user ? (
                <>
                   <button
                    onClick={handleSwitchRole}
                    className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold border border-[var(--border-subtle)]"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Switch to {user.currentRole === "client" ? "Builder" : "Client"}
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold bg-[var(--hover)]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="/sign-in"
                    className={cn(
                      "rounded-[var(--radius-md)] px-4 py-3 text-center text-sm font-medium",
                      "text-[var(--text-secondary)]",
                      "transition-colors duration-150 ease-out",
                      "hover:text-[var(--text-primary)]",
                      "active:opacity-70"
                    )}
                    onClick={closeMobile}
                  >
                    Sign In
                  </a>
                  <a
                    href="/sign-up"
                    className={cn(
                      "rounded-[var(--radius-md)] px-5 py-3 text-center text-sm font-semibold",
                      "bg-[var(--gold)] text-[var(--text-on-gold)]",
                      "shadow-[0_4px_20px_rgba(200,149,46,0.15)]",
                      "transition-all duration-[140ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                      "hover:bg-[var(--gold-muted)]",
                      "active:scale-[0.98]"
                    )}
                    onClick={closeMobile}
                  >
                    Get Started
                  </a>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
