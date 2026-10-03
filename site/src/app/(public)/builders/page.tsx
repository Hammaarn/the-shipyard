"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  Star,
  Shield,
  Clock,
  ChevronDown,
  Zap,
  Award,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

/* ─────────────────────────────────────────────────────────────
   TYPES
───────────────────────────────────────────────────────────── */
interface Builder {
  id: string;
  name: string;
  initials: string;
  headline: string;
  skills: string[];
  rate: number; // per hour USD
  availability: "available" | "limited" | "unavailable";
  rating: number; // 0-5
  reviewCount: number;
  jobsCompleted: number;
  verified: boolean;
  scanBadges: string[];
  joinedDaysAgo: number;
  avatarColor: string; // CSS hue for avatar bg
}

/* ─────────────────────────────────────────────────────────────
   MOCK DATA — 9 builders
───────────────────────────────────────────────────────────── */
const MOCK_BUILDERS: Builder[] = [
  {
    id: "b1",
    name: "Erik Lindström",
    initials: "EL",
    headline: "Full-stack Next.js developer — SaaS & e-commerce",
    skills: ["Next.js", "TypeScript", "Supabase", "Tailwind"],
    rate: 120,
    availability: "available",
    rating: 4.9,
    reviewCount: 47,
    jobsCompleted: 52,
    verified: true,
    scanBadges: ["Clean Code", "Fast Ship"],
    joinedDaysAgo: 180,
    avatarColor: "var(--teal)",
  },
  {
    id: "b2",
    name: "Anna Bergqvist",
    initials: "AB",
    headline: "React Native specialist — iOS & Android apps",
    skills: ["React Native", "Expo", "Firebase", "TypeScript"],
    rate: 95,
    availability: "available",
    rating: 4.8,
    reviewCount: 31,
    jobsCompleted: 38,
    verified: true,
    scanBadges: ["Type Safe", "Mobile Expert"],
    joinedDaysAgo: 245,
    avatarColor: "var(--gold)",
  },
  {
    id: "b3",
    name: "Marcus Söderström",
    initials: "MS",
    headline: "Backend engineer — Node.js, Postgres, microservices",
    skills: ["Node.js", "PostgreSQL", "Docker", "Redis"],
    rate: 110,
    availability: "limited",
    rating: 4.7,
    reviewCount: 24,
    jobsCompleted: 29,
    verified: true,
    scanBadges: ["API Architect"],
    joinedDaysAgo: 310,
    avatarColor: "var(--ocean)",
  },
  {
    id: "b4",
    name: "Lena Karlsson",
    initials: "LK",
    headline: "UI/UX engineer — design systems & accessibility",
    skills: ["React", "Figma", "CSS", "Storybook", "a11y"],
    rate: 85,
    availability: "available",
    rating: 5.0,
    reviewCount: 18,
    jobsCompleted: 21,
    verified: true,
    scanBadges: ["A11y Champion", "Design System"],
    joinedDaysAgo: 90,
    avatarColor: "#9333EA",
  },
  {
    id: "b5",
    name: "Johan Nilsson",
    initials: "JN",
    headline: "DevOps & cloud infrastructure — AWS, Vercel, CI/CD",
    skills: ["AWS", "Terraform", "GitHub Actions", "Vercel"],
    rate: 130,
    availability: "limited",
    rating: 4.6,
    reviewCount: 39,
    jobsCompleted: 44,
    verified: false,
    scanBadges: ["Cloud Pro"],
    joinedDaysAgo: 420,
    avatarColor: "#059669",
  },
  {
    id: "b6",
    name: "Sofia Andersson",
    initials: "SA",
    headline: "Shopify & e-commerce developer — conversion-focused",
    skills: ["Shopify", "Liquid", "React", "Analytics"],
    rate: 75,
    availability: "available",
    rating: 4.8,
    reviewCount: 56,
    jobsCompleted: 63,
    verified: true,
    scanBadges: ["E-Commerce", "Fast Ship"],
    joinedDaysAgo: 550,
    avatarColor: "#DC2626",
  },
  {
    id: "b7",
    name: "Björn Eriksson",
    initials: "BE",
    headline: "AI / ML engineer — LLM integrations & RAG pipelines",
    skills: ["Python", "LangChain", "OpenAI", "FastAPI"],
    rate: 150,
    availability: "unavailable",
    rating: 4.9,
    reviewCount: 12,
    jobsCompleted: 15,
    verified: true,
    scanBadges: ["AI Specialist", "Clean Code"],
    joinedDaysAgo: 60,
    avatarColor: "#7C3AED",
  },
  {
    id: "b8",
    name: "Ingrid Holm",
    initials: "IH",
    headline: "Vue.js & Nuxt specialist — fast, SEO-ready frontends",
    skills: ["Vue.js", "Nuxt", "TypeScript", "Tailwind"],
    rate: 80,
    availability: "available",
    rating: 4.5,
    reviewCount: 20,
    jobsCompleted: 22,
    verified: false,
    scanBadges: ["SEO Ready"],
    joinedDaysAgo: 200,
    avatarColor: "#0891B2",
  },
  {
    id: "b9",
    name: "Oskar Magnusson",
    initials: "OM",
    headline: "Three.js & WebGL developer — interactive 3D web experiences",
    skills: ["Three.js", "WebGL", "React Three Fiber", "GLSL"],
    rate: 140,
    availability: "limited",
    rating: 4.7,
    reviewCount: 8,
    jobsCompleted: 10,
    verified: true,
    scanBadges: ["3D Expert", "Fast Ship"],
    joinedDaysAgo: 30,
    avatarColor: "#D97706",
  },
];

/* ─────────────────────────────────────────────────────────────
   ALL UNIQUE SKILLS (for filter chips)
───────────────────────────────────────────────────────────── */
const ALL_SKILLS = Array.from(
  new Set(MOCK_BUILDERS.flatMap((b) => b.skills))
).sort();

/* ─────────────────────────────────────────────────────────────
   AVAILABILITY CONFIG
───────────────────────────────────────────────────────────── */
const AVAILABILITY_CONFIG = {
  available: { label: "Available", color: "var(--green)", bg: "var(--green-subtle)" },
  limited: { label: "Limited", color: "var(--amber)", bg: "var(--amber-subtle)" },
  unavailable: { label: "Busy", color: "var(--text-tertiary)", bg: "var(--hover)" },
};

/* ─────────────────────────────────────────────────────────────
   SORT OPTIONS
───────────────────────────────────────────────────────────── */
type SortKey = "top-rated" | "most-jobs" | "newest";
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "top-rated", label: "Top Rated" },
  { key: "most-jobs", label: "Most Jobs" },
  { key: "newest", label: "Newest" },
];

/* ─────────────────────────────────────────────────────────────
   BUILDER CARD
───────────────────────────────────────────────────────────── */
function BuilderCard({ builder, index }: { builder: Builder; index: number }) {
  const shouldReduce = useReducedMotion();
  const avail = AVAILABILITY_CONFIG[builder.availability];

  return (
    <motion.article
      initial={shouldReduce ? {} : { opacity: 0, y: 16 }}
      whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{
        duration: shouldReduce ? 0 : 0.32,
        delay: shouldReduce ? 0 : (index % 3) * 0.07,
        ease: [0.4, 0, 0.2, 1],
      }}
      whileHover={
        shouldReduce
          ? {}
          : { y: -4, transition: { duration: 0.18, ease: [0, 0, 0.2, 1] } }
      }
      className={cn(
        "group relative flex flex-col rounded-[var(--radius-xl)]",
        "border border-[var(--border)] bg-[var(--surface)]",
        "p-6 transition-[border-color,box-shadow] duration-200 ease-out",
        "hover:border-[var(--gold)]/40",
        "hover:shadow-[0_8px_32px_rgba(200,149,46,0.10),0_2px_8px_rgba(12,27,51,0.07)]",
        builder.availability === "unavailable" && "opacity-70"
      )}
    >
      {/* ── TOP ROW: avatar + name + verified + availability ── */}
      <div className="mb-4 flex items-start gap-4">
        {/* Avatar — initials on brand-colored disc */}
        <div
          className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-[0_2px_8px_rgba(12,27,51,0.15)]"
          style={{ backgroundColor: builder.avatarColor }}
          aria-hidden="true"
        >
          {builder.initials}
          {/* Verified ring */}
          {builder.verified && (
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[var(--surface)] shadow-sm"
              title="Verified builder"
            >
              <CheckCircle2
                className="h-3.5 w-3.5"
                style={{ color: "var(--green)" }}
                aria-label="Verified"
              />
            </span>
          )}
        </div>

        {/* Name + headline */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--gold)]">
              {builder.name}
            </h3>
            {/* Availability pill */}
            <span
              className="inline-flex items-center gap-1 rounded-[var(--radius-full)] px-2.5 py-0.5 text-[11px] font-semibold leading-tight"
              style={{ color: avail.color, backgroundColor: avail.bg }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: avail.color }}
                aria-hidden="true"
              />
              {avail.label}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)]">
            {builder.headline}
          </p>
        </div>
      </div>

      {/* ── SKILLS ── */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {builder.skills.map((skill) => (
          <span
            key={skill}
            className={cn(
              "rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium",
              "bg-[var(--teal-subtle)] text-[var(--teal)]",
              "transition-colors duration-200 group-hover:bg-[var(--teal-subtle)]"
            )}
          >
            {skill}
          </span>
        ))}
      </div>

      {/* ── SCAN BADGES ── */}
      {builder.scanBadges.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {builder.scanBadges.map((badge) => (
            <span
              key={badge}
              className={cn(
                "inline-flex items-center gap-1 rounded-[var(--radius-sm)]",
                "px-2 py-0.5 text-[11px] font-semibold",
                "bg-[var(--gold-subtle)] text-[var(--gold-muted)]"
              )}
            >
              <Zap className="h-2.5 w-2.5" aria-hidden="true" />
              {badge}
            </span>
          ))}
        </div>
      )}

      {/* ── SPACER to push footer down ── */}
      <div className="flex-1" />

      {/* ── FOOTER: rating + jobs + rate ── */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
        {/* Rating */}
        <div className="flex items-center gap-1 text-sm">
          <Star
            className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]"
            aria-hidden="true"
          />
          <span className="font-semibold text-[var(--text-primary)]">
            {builder.rating.toFixed(1)}
          </span>
          <span className="text-xs text-[var(--text-tertiary)]">
            ({builder.reviewCount})
          </span>
        </div>

        {/* Jobs completed */}
        <div className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{builder.jobsCompleted} jobs</span>
        </div>

        {/* Rate */}
        <div className="text-right">
          <span className="text-base font-bold text-[var(--text-primary)]">
            ${builder.rate}
          </span>
          <span className="text-xs text-[var(--text-tertiary)]">/hr</span>
        </div>
      </div>
    </motion.article>
  );
}

/* ─────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────── */
export default function BuilderBrowsePage() {
  const shouldReduce = useReducedMotion();
  const [query, setQuery] = useState("");
  const [activeSkills, setActiveSkills] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState<SortKey>("top-rated");
  const [sortOpen, setSortOpen] = useState(false);

  const currentSort = SORT_OPTIONS.find((o) => o.key === sortKey)!;

  function toggleSkill(skill: string) {
    setActiveSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  const builders = useMemo(() => {
    let list = [...MOCK_BUILDERS];

    // Search — name or headline
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.headline.toLowerCase().includes(q) ||
          b.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    // Skill filter — must have ALL active skills
    if (activeSkills.length > 0) {
      list = list.filter((b) =>
        activeSkills.every((skill) => b.skills.includes(skill))
      );
    }

    // Sort
    switch (sortKey) {
      case "top-rated":
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "most-jobs":
        list.sort((a, b) => b.jobsCompleted - a.jobsCompleted);
        break;
      case "newest":
        list.sort((a, b) => a.joinedDaysAgo - b.joinedDaysAgo);
        break;
    }

    return list;
  }, [query, activeSkills, sortKey]);

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--background)" }}
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">

        {/* ── PAGE HEADER ── */}
        <motion.div
          initial={shouldReduce ? {} : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="mb-10"
        >
          <h1
            className="mb-2 text-4xl font-bold tracking-tight"
            style={{
              color: "var(--text-primary)",
              fontFamily: "var(--font-heading)",
            }}
          >
            Find Your Crew
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            {MOCK_BUILDERS.length} builders docked and ready to ship.
          </p>
        </motion.div>

        {/* ── SEARCH + SORT ROW ── */}
        <motion.div
          initial={shouldReduce ? {} : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06, ease: [0.4, 0, 0.2, 1] }}
          className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          {/* Search bar */}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: "var(--text-tertiary)" }}
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search by name, headline or skill…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={cn(
                "w-full rounded-[var(--radius-lg)] border border-[var(--border)]",
                "bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm",
                "text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]",
                "outline-none transition-[border-color,box-shadow] duration-200",
                "focus:border-[var(--teal)] focus:shadow-[0_0_0_3px_var(--teal-subtle)]"
              )}
            />
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <button
              onClick={() => setSortOpen((v) => !v)}
              className={cn(
                "flex min-w-[148px] items-center justify-between gap-2",
                "rounded-[var(--radius-lg)] border border-[var(--border)]",
                "bg-[var(--surface)] px-4 py-2.5 text-sm font-medium",
                "text-[var(--text-primary)] transition-[border-color] duration-200",
                "hover:border-[var(--teal)]",
                sortOpen && "border-[var(--teal)]"
              )}
            >
              <span>{currentSort.label}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  sortOpen && "rotate-180"
                )}
                style={{ color: "var(--text-tertiary)" }}
                aria-hidden="true"
              />
            </button>
            {sortOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  "absolute right-0 z-20 mt-1.5 w-full overflow-hidden",
                  "rounded-[var(--radius-lg)] border border-[var(--border)]",
                  "bg-[var(--surface)] shadow-[var(--shadow-md)]"
                )}
              >
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => {
                      setSortKey(opt.key);
                      setSortOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center px-4 py-2.5 text-sm transition-colors duration-100",
                      opt.key === sortKey
                        ? "font-semibold text-[var(--teal)]"
                        : "text-[var(--text-primary)] hover:bg-[var(--hover)]"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* ── SKILL FILTER CHIPS ── */}
        <motion.div
          initial={shouldReduce ? {} : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.12, ease: [0.4, 0, 0.2, 1] }}
          className="mb-8 flex flex-wrap items-center gap-2"
        >
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--text-tertiary)" }}
          >
            <Shield className="mr-1 inline h-3 w-3" aria-hidden="true" />
            Filter:
          </span>
          {ALL_SKILLS.map((skill) => {
            const active = activeSkills.includes(skill);
            return (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={cn(
                  "rounded-[var(--radius-full)] border px-3 py-1 text-xs font-medium",
                  "transition-[background-color,border-color,color] duration-150",
                  active
                    ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--teal)] hover:text-[var(--teal)]"
                )}
              >
                {skill}
              </button>
            );
          })}
          {activeSkills.length > 0 && (
            <button
              onClick={() => setActiveSkills([])}
              className="text-xs text-[var(--text-tertiary)] underline underline-offset-2 hover:text-[var(--red)] transition-colors duration-150"
            >
              Clear
            </button>
          )}
        </motion.div>

        {/* ── RESULT COUNT ── */}
        <div className="mb-4 text-sm" style={{ color: "var(--text-tertiary)" }}>
          <Clock className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
          {builders.length === MOCK_BUILDERS.length
            ? `${builders.length} builders`
            : `${builders.length} of ${MOCK_BUILDERS.length} builders`}
        </div>

        {/* ── GRID ── */}
        {builders.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {builders.map((builder, i) => (
              <BuilderCard key={builder.id} builder={builder} index={i} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "flex flex-col items-center justify-center rounded-[var(--radius-xl)]",
              "border border-dashed border-[var(--border)] py-20 text-center"
            )}
          >
            <Search
              className="mb-3 h-8 w-8"
              style={{ color: "var(--text-tertiary)" }}
              aria-hidden="true"
            />
            <p className="text-base font-medium" style={{ color: "var(--text-secondary)" }}>
              No builders match your search.
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--text-tertiary)" }}>
              Try a different keyword or clear the filters.
            </p>
            {(query || activeSkills.length > 0) && (
              <button
                onClick={() => {
                  setQuery("");
                  setActiveSkills([]);
                }}
                className="mt-4 text-sm font-medium text-[var(--teal)] underline underline-offset-2 hover:text-[var(--teal-muted)]"
              >
                Reset filters
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
