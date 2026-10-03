"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { JobCard } from "@/components/job/job-card";
import { cn } from "@/lib/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

type Category =
  | "Web App"
  | "Mobile App"
  | "Landing Page"
  | "E-commerce"
  | "API/Backend"
  | "AI/ML"
  | "Design to Code"
  | "Bug Fix/Maintenance"
  | "Other";

type SortKey = "newest" | "budget-high" | "deadline-soon";

interface Job {
  id: string;
  title: string;
  category: Category;
  budgetRaw: number; // USD, for sorting
  budget: string;
  skills: string[];
  deadlineRaw: number; // days remaining, for sorting
  deadline: string;
  postedAgo: string;
  postedTimestamp: number; // ms, for sorting
}

// ─── Category metadata ────────────────────────────────────────────────────────

const CATEGORIES: { label: Category; icon: string }[] = [
  { label: "Web App",            icon: "🌐" },
  { label: "Mobile App",         icon: "📱" },
  { label: "Landing Page",       icon: "🚀" },
  { label: "E-commerce",         icon: "🛒" },
  { label: "API/Backend",        icon: "⚙️" },
  { label: "AI/ML",              icon: "🤖" },
  { label: "Design to Code",     icon: "🎨" },
  { label: "Bug Fix/Maintenance",icon: "🔧" },
  { label: "Other",              icon: "📦" },
];

// ─── Mock data — 12 realistic listings ────────────────────────────────────────
// Swedish client names, real-sounding titles, varied budgets and timelines.

const MOCK_JOBS: Job[] = [
  {
    id: "j01",
    title: "B2B SaaS Dashboard for Fleet Management",
    category: "Web App",
    budgetRaw: 4800,
    budget: "$4,800",
    skills: ["React", "TypeScript", "Recharts", "REST API"],
    deadlineRaw: 21,
    deadline: "21 days left",
    postedAgo: "2h ago",
    postedTimestamp: Date.now() - 2 * 60 * 60 * 1000,
  },
  {
    id: "j02",
    title: "iOS + Android Fitness Tracker with AI Coach",
    category: "Mobile App",
    budgetRaw: 9500,
    budget: "$9,500",
    skills: ["React Native", "Expo", "OpenAI", "Supabase"],
    deadlineRaw: 45,
    deadline: "45 days left",
    postedAgo: "5h ago",
    postedTimestamp: Date.now() - 5 * 60 * 60 * 1000,
  },
  {
    id: "j03",
    title: "Product Launch Landing Page — Skincare Brand",
    category: "Landing Page",
    budgetRaw: 1200,
    budget: "$1,200",
    skills: ["Next.js", "Tailwind CSS", "Framer Motion", "Figma"],
    deadlineRaw: 7,
    deadline: "7 days left",
    postedAgo: "1d ago",
    postedTimestamp: Date.now() - 24 * 60 * 60 * 1000,
  },
  {
    id: "j04",
    title: "Headless Shopify Store with Custom Filtering",
    category: "E-commerce",
    budgetRaw: 6200,
    budget: "$6,200",
    skills: ["Next.js", "Shopify API", "Algolia", "Stripe"],
    deadlineRaw: 30,
    deadline: "30 days left",
    postedAgo: "3h ago",
    postedTimestamp: Date.now() - 3 * 60 * 60 * 1000,
  },
  {
    id: "j05",
    title: "Real-time Auction API with WebSocket Bidding",
    category: "API/Backend",
    budgetRaw: 3400,
    budget: "$3,400",
    skills: ["Node.js", "Socket.io", "PostgreSQL", "Redis"],
    deadlineRaw: 14,
    deadline: "14 days left",
    postedAgo: "6h ago",
    postedTimestamp: Date.now() - 6 * 60 * 60 * 1000,
  },
  {
    id: "j06",
    title: "Document Intelligence Platform — PDF Extraction",
    category: "AI/ML",
    budgetRaw: 11000,
    budget: "$11,000",
    skills: ["Python", "LangChain", "FastAPI", "GPT-4o"],
    deadlineRaw: 60,
    deadline: "60 days left",
    postedAgo: "12h ago",
    postedTimestamp: Date.now() - 12 * 60 * 60 * 1000,
  },
  {
    id: "j07",
    title: "Pixel-Perfect Figma to Next.js — Interior Portfolio",
    category: "Design to Code",
    budgetRaw: 2100,
    budget: "$2,100",
    skills: ["Next.js", "Tailwind CSS", "GSAP", "TypeScript"],
    deadlineRaw: 10,
    deadline: "10 days left",
    postedAgo: "2d ago",
    postedTimestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: "j08",
    title: "Fix Safari Payment Form — Stripe Elements Bug",
    category: "Bug Fix/Maintenance",
    budgetRaw: 450,
    budget: "$450",
    skills: ["Stripe", "JavaScript", "Safari", "Debugging"],
    deadlineRaw: 3,
    deadline: "3 days left",
    postedAgo: "4h ago",
    postedTimestamp: Date.now() - 4 * 60 * 60 * 1000,
  },
  {
    id: "j09",
    title: "Multi-vendor Marketplace — Booking & Calendar",
    category: "Web App",
    budgetRaw: 7800,
    budget: "$7,800",
    skills: ["Next.js", "Supabase", "Google Calendar API", "Stripe"],
    deadlineRaw: 35,
    deadline: "35 days left",
    postedAgo: "8h ago",
    postedTimestamp: Date.now() - 8 * 60 * 60 * 1000,
  },
  {
    id: "j10",
    title: "On-Device Recipe Generator — React Native + CoreML",
    category: "Mobile App",
    budgetRaw: 5600,
    budget: "$5,600",
    skills: ["React Native", "CoreML", "ONNX", "Expo"],
    deadlineRaw: 28,
    deadline: "28 days left",
    postedAgo: "1d ago",
    postedTimestamp: Date.now() - 32 * 60 * 60 * 1000,
  },
  {
    id: "j11",
    title: "AI Brand Identity Kit Generator — SaaS MVP",
    category: "AI/ML",
    budgetRaw: 8200,
    budget: "$8,200",
    skills: ["React", "DALL·E", "OpenAI", "Replicate API"],
    deadlineRaw: 40,
    deadline: "40 days left",
    postedAgo: "18h ago",
    postedTimestamp: Date.now() - 18 * 60 * 60 * 1000,
  },
  {
    id: "j12",
    title: "Migrate Legacy PHP Admin to React — 40+ Pages",
    category: "Bug Fix/Maintenance",
    budgetRaw: 3900,
    budget: "$3,900",
    skills: ["React", "TypeScript", "Vite", "PHP REST API"],
    deadlineRaw: 50,
    deadline: "50 days left",
    postedAgo: "3d ago",
    postedTimestamp: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
];

// ─── Sort helpers ─────────────────────────────────────────────────────────────

function sortJobs(jobs: Job[], key: SortKey): Job[] {
  const copy = [...jobs];
  if (key === "newest") return copy.sort((a, b) => b.postedTimestamp - a.postedTimestamp);
  if (key === "budget-high") return copy.sort((a, b) => b.budgetRaw - a.budgetRaw);
  if (key === "deadline-soon") return copy.sort((a, b) => a.deadlineRaw - b.deadlineRaw);
  return copy;
}

// ─── Category Filter Card ─────────────────────────────────────────────────────

function CategoryCard({
  label,
  icon,
  active,
  onClick,
  count,
}: {
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
  count: number;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2, transition: { duration: 0.15, ease: [0, 0, 0.2, 1] } }}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "relative flex flex-col items-center gap-1.5 rounded-[var(--radius-lg)]",
        "border px-3 py-3 text-center transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2",
        active
          ? [
              "border-[var(--gold)]/50 bg-[var(--gold-subtle)]",
              "shadow-[0_4px_12px_rgba(200,149,46,0.15)]",
            ]
          : [
              "border-[var(--border)] bg-[var(--surface)]",
              "hover:border-[var(--gold)]/30 hover:bg-[var(--gold-subtle)]/50",
              "shadow-[var(--shadow-sm)]",
            ]
      )}
      aria-pressed={active}
    >
      <span className="text-xl leading-none" aria-hidden="true">{icon}</span>
      <span
        className={cn(
          "text-xs font-medium leading-tight",
          active ? "text-[var(--gold-muted)]" : "text-[var(--text-secondary)]"
        )}
      >
        {label}
      </span>
      {count > 0 && (
        <span
          className={cn(
            "absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center",
            "rounded-full text-[10px] font-semibold",
            active
              ? "bg-[var(--gold)] text-[var(--text-on-gold)]"
              : "bg-[var(--teal-subtle)] text-[var(--teal)]"
          )}
        >
          {count}
        </span>
      )}
    </motion.button>
  );
}

// ─── Sort Button ──────────────────────────────────────────────────────────────

function SortButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-[var(--radius-full)] px-4 py-1.5 text-xs font-medium",
        "transition-all duration-150",
        active
          ? "bg-[var(--text-primary)] text-[var(--text-inverse)]"
          : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--gold)]/40 hover:text-[var(--text-primary)]"
      )}
    >
      {label}
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function JobBrowsePage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [sort, setSort] = useState<SortKey>("newest");

  // Count jobs per category (before text search, for badge counts)
  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<Category, number>> = {};
    for (const job of MOCK_JOBS) {
      counts[job.category] = (counts[job.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    let jobs = MOCK_JOBS;

    if (activeCategory) {
      jobs = jobs.filter((j) => j.category === activeCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      jobs = jobs.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q) ||
          j.skills.some((s) => s.toLowerCase().includes(q))
      );
    }

    return sortJobs(jobs, sort);
  }, [activeCategory, search, sort]);

  const clearCategory = () => setActiveCategory(null);
  const clearSearch = () => setSearch("");

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--background)" }}
    >
      {/* ── Page header ─────────────────────────────────────────── */}
      <div
        className="border-b border-[var(--border-subtle)]"
        style={{ background: "var(--surface)" }}
      >
        <div className="mx-auto max-w-6xl px-6 py-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <h1
              className="mb-1 text-3xl font-bold leading-tight text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Discover Voyages
            </h1>
            <p className="text-sm text-[var(--text-tertiary)]">
              {MOCK_JOBS.length} active jobs from clients ready to ship
            </p>
          </motion.div>

          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.4, 0, 0.2, 1] }}
            className="relative mt-6"
          >
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, category, or skill…"
              className={cn(
                "h-11 w-full rounded-[var(--radius-lg)] border border-[var(--border)]",
                "bg-[var(--surface)] pl-11 pr-10 text-sm text-[var(--text-primary)]",
                "placeholder:text-[var(--text-tertiary)]",
                "transition-[border-color,box-shadow] duration-150",
                "focus:border-[var(--border-focus)] focus:outline-none",
                "focus:shadow-[0_0_0_3px_rgba(14,165,233,0.12)]"
              )}
              aria-label="Search jobs"
            />
            {search && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* ── Category filter grid ─────────────────────────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12, ease: [0.4, 0, 0.2, 1] }}
          aria-label="Filter by category"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
              Category
            </span>
            {activeCategory && (
              <button
                onClick={clearCategory}
                className="inline-flex items-center gap-1 text-xs text-[var(--teal)] hover:underline"
              >
                <X className="h-3 w-3" />
                Clear filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-9">
            {CATEGORIES.map((cat) => (
              <CategoryCard
                key={cat.label}
                label={cat.label}
                icon={cat.icon}
                active={activeCategory === cat.label}
                count={categoryCounts[cat.label] ?? 0}
                onClick={() =>
                  setActiveCategory(
                    activeCategory === cat.label ? null : cat.label
                  )
                }
              />
            ))}
          </div>
        </motion.section>

        {/* ── Sort bar ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.18 }}
          className="mt-6 flex items-center justify-between"
        >
          <p className="text-sm text-[var(--text-tertiary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              {filtered.length}
            </span>{" "}
            {filtered.length === 1 ? "voyage" : "voyages"} found
          </p>

          <div className="flex items-center gap-2">
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <span className="mr-1 text-xs text-[var(--text-tertiary)]">Sort:</span>
            <SortButton
              label="Newest"
              active={sort === "newest"}
              onClick={() => setSort("newest")}
            />
            <SortButton
              label="Budget ↓"
              active={sort === "budget-high"}
              onClick={() => setSort("budget-high")}
            />
            <SortButton
              label="Deadline"
              active={sort === "deadline-soon"}
              onClick={() => setSort("deadline-soon")}
            />
          </div>
        </motion.div>

        {/* ── Job grid ─────────────────────────────────────────────── */}
        <div className="mt-5">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filtered.map((job, idx) => (
                  <motion.div
                    key={job.id}
                    layout
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.25,
                      delay: idx * 0.04,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                  >
                    <JobCard
                      title={job.title}
                      category={job.category}
                      budget={job.budget}
                      skills={job.skills}
                      deadline={job.deadline}
                      postedAgo={job.postedAgo}
                      index={idx}
                    />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <span className="mb-4 text-5xl" aria-hidden="true">🌊</span>
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  Calm seas — no voyages match
                </p>
                <p className="mt-1 text-sm text-[var(--text-tertiary)]">
                  Try clearing the filter or adjusting your search.
                </p>
                <button
                  onClick={() => {
                    clearSearch();
                    clearCategory();
                  }}
                  className={cn(
                    "mt-5 rounded-[var(--radius-md)] border border-[var(--border)]",
                    "px-5 py-2 text-sm font-medium text-[var(--text-secondary)]",
                    "transition-colors duration-150 hover:border-[var(--gold)]/40 hover:text-[var(--text-primary)]"
                  )}
                >
                  Clear all filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
