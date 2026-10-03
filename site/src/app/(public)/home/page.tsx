"use client";

import {
  motion,
  useReducedMotion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  Search,
  FileCheck,
  ShieldCheck,
  Users,
  Briefcase,
  CheckCircle,
  Compass,
  Ship,
  ArrowRight,
  Swords,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { JobCard } from "@/components/job/job-card";
import { PirateCard } from "@/components/scan/pirate-card";
import dynamic from "next/dynamic";
import { useState, useRef, useEffect } from "react";

// Dynamic import with ssr: false — WebGL Canvas must only mount client-side
// and needs clean lifecycle management during Next.js client navigation
const OceanCanvas = dynamic(
  () => import("@/components/ui/ocean-canvas").then((m) => m.OceanCanvas),
  { ssr: false }
);

/* ───────────────────── Data ───────────────────── */

/* Three cards. Enough to create curiosity, not enough to feel complete. */
const commissionedShips = [
  {
    title: "E-commerce Rebuild in Next.js 15",
    category: "E-commerce",
    budget: "$3,000\u2013$5,000",
    skills: ["Next.js", "Stripe", "Supabase"],
    deadline: "4 weeks",
    postedAgo: "2h ago",
  },
  {
    title: "AI Chatbot Integration for SaaS Dashboard",
    category: "AI / ML",
    budget: "$1,500\u2013$2,500",
    skills: ["React", "OpenAI API", "Node.js"],
    deadline: "2 weeks",
    postedAgo: "5h ago",
  },
  {
    title: "Landing Page for Fintech Startup",
    category: "Landing Page",
    budget: "$800\u2013$1,200",
    skills: ["Tailwind CSS", "Framer Motion", "Figma to Code"],
    deadline: "1 week",
    postedAgo: "8h ago",
  },
];

const pirates = [
  {
    name: "Blackbeard",
    domain: "Security",
    tagline: "I\u2019ve seen ships sink from a single loose plank.",
    specialties: ["Auth", "Injection", "Secrets", "OWASP"],
  },
  {
    name: "Anne Bonny",
    domain: "Architecture",
    tagline: "A well-built ship survives any storm.",
    specialties: ["Code Structure", "Patterns", "Coupling"],
  },
  {
    name: "Calico Jack",
    domain: "Performance",
    tagline: "Speed wins battles. Always.",
    specialties: ["Load Times", "Memory", "Bundle Size"],
  },
];

const captainSteps = [
  {
    icon: Briefcase,
    title: "Commission a Vessel",
    description:
      "Describe the ship you need built, set your bounty, and publish. Verified Ship Builders see it instantly.",
  },
  {
    icon: Users,
    title: "Review & Enlist",
    description:
      "Compare applications, review portfolios and scan badges, then accept your Ship Builder.",
  },
  {
    icon: ShieldCheck,
    title: "Set Sail with Confidence",
    description:
      "Approve milestones, release payments securely, and send in the pirates before you go live.",
  },
];

const shipbuilderSteps = [
  {
    icon: Search,
    title: "Discover Voyages",
    description:
      "Browse commissions filtered to your skills. AI-matched recommendations surface the best fits.",
  },
  {
    icon: FileCheck,
    title: "Apply & Construct",
    description:
      "Submit your proposal with your own price. Once accepted, deliver through clear milestones.",
  },
  {
    icon: CheckCircle,
    title: "Get paid & Grow",
    description:
      "Payments release on approval. Earn scan badges, collect reviews, and build your reputation as a Master Ship Builder.",
  },
];

const trustStats = [
  { value: "2,400+", label: "Ship Builders verified" },
  { value: "98%", label: "Ships delivered on time" },
  { value: "$1.2M+", label: "Paid to Ship Builders" },
  { value: "4.9/5", label: "Average scan rating" },
];

/* ───────────────────── Animations ───────────────────── */

function useSafeMotion() {
  const shouldReduce = useReducedMotion();
  return {
    /* Viewport config — once:false so animations re-trigger on back-navigation.
       Next.js client-side routing doesn't reset IntersectionObserver state,
       so once:true would leave elements invisible after navigating back. */
    fadeUp: shouldReduce
      ? {}
      : { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 } },
    fadeIn: shouldReduce
      ? {}
      : { initial: { opacity: 0 }, whileInView: { opacity: 1 } },
    headingReveal: shouldReduce
      ? {}
      : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 } },
    subtitleReveal: shouldReduce
      ? {}
      : { initial: { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 } },
    viewport: { once: false, amount: 0.2 as const },
    /* Standard ease — cards, utility content */
    transition: (delay = 0) => ({
      duration: shouldReduce ? 0 : 0.4,
      delay: shouldReduce ? 0 : delay,
      ease: [0.4, 0, 0.2, 1] as const,
    }),
    /* Heading transition — spring-tuned ease, slightly heavier presence */
    headingTransition: (delay = 0) => ({
      duration: shouldReduce ? 0 : 0.55,
      delay: shouldReduce ? 0 : delay,
      ease: [0.22, 1, 0.36, 1] as const,
    }),
    /* Card reveal — landing feel, as if the card settles into position */
    cardTransition: (delay = 0) => ({
      duration: shouldReduce ? 0 : 0.45,
      delay: shouldReduce ? 0 : delay,
      ease: [0.22, 1, 0.36, 1] as const,
    }),
  };
}

/* Subtle parallax tied to scroll — GPU-only translateY, passive listener */
function useParallax(factor = 0.08) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (shouldReduce || !ref.current) return;
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            const viewCenter = window.innerHeight / 2;
            const elCenter = rect.top + rect.height / 2;
            setOffset((elCenter - viewCenter) * factor);
          }
          ticking = false;
        });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [factor, shouldReduce]);

  return { ref, style: shouldReduce ? {} : { transform: `translateY(${offset}px)` } };
}

/* ───────────────────── Compass Watermark SVG ───────────────────── */

function CompassWatermark() {
  return (
    <svg
      className="watermark-compass absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Outer ring */}
      <circle cx="200" cy="200" r="180" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <circle cx="200" cy="200" r="160" stroke="currentColor" strokeWidth="0.5" opacity="0.3" />

      {/* Cardinal points */}
      <path d="M200 20 L206 90 L200 80 L194 90 Z" fill="currentColor" opacity="0.7" />
      <path d="M200 380 L194 310 L200 320 L206 310 Z" fill="currentColor" opacity="0.4" />
      <path d="M20 200 L90 194 L80 200 L90 206 Z" fill="currentColor" opacity="0.4" />
      <path d="M380 200 L310 206 L320 200 L310 194 Z" fill="currentColor" opacity="0.4" />

      {/* Inner compass star */}
      <path d="M200 100 L215 185 L200 170 L185 185 Z" fill="currentColor" opacity="0.5" />
      <path d="M200 300 L185 215 L200 230 L215 215 Z" fill="currentColor" opacity="0.25" />
      <path d="M100 200 L185 185 L170 200 L185 215 Z" fill="currentColor" opacity="0.25" />
      <path d="M300 200 L215 215 L230 200 L215 185 Z" fill="currentColor" opacity="0.25" />

      {/* Center dot */}
      <circle cx="200" cy="200" r="4" fill="currentColor" opacity="0.5" />

      {/* Tick marks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="200"
          y1="24"
          x2="200"
          y2={deg % 90 === 0 ? "38" : "32"}
          stroke="currentColor"
          strokeWidth={deg % 90 === 0 ? "1" : "0.5"}
          opacity={deg % 90 === 0 ? "0.5" : "0.25"}
          transform={`rotate(${deg} 200 200)`}
        />
      ))}
    </svg>
  );
}

/* ───────────────────── Component ───────────────────── */

export default function LandingPage() {
  const [perspective, setPerspective] = useState<"captain" | "shipbuilder">(
    "captain"
  );
  const m = useSafeMotion();
  const shouldReduce = useReducedMotion();
  const heroParallax = useParallax(0.06);

  /* Scroll progress (0–1) over the full page — passed to OceanCanvas
     so the wave intensity can respond to how deep into the page the user has sailed. */
  const { scrollYProgress } = useScroll();
  const scrollProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const steps = perspective === "captain" ? captainSteps : shipbuilderSteps;

  return (
    <div className="min-h-screen">

      {/* ══════════════════════════════════════════════
          1. HERO — The Harbor
          Grid role: full viewport, sky + ocean + headline.
          Content sits at vertical center (flex justify-center)
          inside min-h-[85vh]. OceanCanvas occupies the lower
          60% of the viewport as earned geography, not distraction.
          ══════════════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden min-h-[85vh] flex flex-col justify-center px-6">
        {/* Sky gradient — bright sunny day: clear blue zenith fading to pale horizon */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--sky-top)] via-[var(--sky-mid)] via-60% to-[var(--sky-horizon)]"
          aria-hidden="true"
        />

        {/* Sunlight glow — warm golden light high in the sky */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[5%] h-[300px] w-[400px] rounded-full bg-[var(--gold)] opacity-[0.12] blur-[100px]"
          aria-hidden="true"
        />

        {/* Horizon warmth — where sky meets water */}
        <div
          className="pointer-events-none absolute left-0 right-0 bottom-[32%] h-[200px] bg-gradient-to-t from-[var(--water-surface)]/10 via-transparent to-transparent"
          aria-hidden="true"
        />

        {/* Compass watermark — atmosphere, not UI */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center text-[var(--text-primary)]",
            !shouldReduce && "animate-[compass-drift_120s_linear_infinite]"
          )}
          aria-hidden="true"
        >
          <CompassWatermark />
        </div>

        {/* Ambient light — soft sun reflections on the water */}
        {!shouldReduce && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <motion.div
              className="absolute top-[15%] left-1/3 h-[500px] w-[500px] rounded-full bg-white opacity-[0.15] blur-[150px] will-change-transform"
              animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.2, 0.15] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-[35%] right-1/4 h-[400px] w-[400px] rounded-full bg-[var(--water-surface)] opacity-[0.08] blur-[120px] will-change-transform"
              animate={{ scale: [1, 1.1, 1], opacity: [0.08, 0.12, 0.08] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />
          </div>
        )}

        {/* 3D wireframe ocean: animated wave grid + sailing vessel + skärgård islands.
            scrollProgress (0–1) allows the canvas to respond to page depth —
            wave intensity increases as the user sails deeper. */}
        <OceanCanvas scrollProgress={scrollProgress} />

        {/* Hero content — elevated above the scene */}
        <div className="relative z-10 mx-auto max-w-4xl text-center pt-16 pb-[30vh] md:pt-20 md:pb-[35vh]">
          {/* Soft radial glow — ensures readability over the 3D scene */}
          <div
            className="pointer-events-none absolute inset-0 -inset-x-12 bg-[radial-gradient(ellipse_at_center,rgba(184,224,247,0.7)_0%,rgba(184,224,247,0.3)_40%,transparent_70%)]"
            aria-hidden="true"
          />

          <div ref={heroParallax.ref} style={heroParallax.style}>
            {/* Product descriptor — answers "what is this?" in under 2 seconds.
                Structural role: sets the register before the headline claims authority. */}
            <motion.p
              initial={shouldReduce ? {} : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: shouldReduce ? 0 : 0.4, delay: 0 }}
              className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-[var(--teal)]"
            >
              Commission your digital vessel. Hire Master Ship Builders.
            </motion.p>

            {/* Headline — spring entrance from below. The mass/stiffness/damping
                gives it physical weight: it arrives, not just appears. */}
            <motion.h1
              initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduce
                  ? { duration: 0 }
                  : {
                      type: "spring",
                      mass: 1,
                      stiffness: 100,
                      damping: 10,
                      delay: 0.08,
                    }
              }
              className="font-heading text-4xl font-bold leading-[1.1] tracking-tight text-[var(--text-primary)] sm:text-5xl md:text-7xl drop-shadow-[0_1px_12px_rgba(255,255,255,0.4)]"
            >
              Assemble your crew.
              <br />
              <span className="text-[var(--gold)] drop-shadow-[0_1px_8px_rgba(200,149,46,0.35)]">
                Ship with confidence.
              </span>
            </motion.h1>
          </div>

          {/* Subheading — two sentences, tight. Answers: who is this for, what does it do. */}
          <motion.p
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduce ? 0 : 0.45,
              delay: shouldReduce ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
          >
            Your master Ship Builder constructs the vessel. Our adversarial pirate crew stress-tests the hull. You take the helm knowing it survived the raid.
          </motion.p>

          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduce ? 0 : 0.4,
              delay: shouldReduce ? 0 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="/sign-up"
              className={cn(
                "group/cta inline-flex items-center gap-2 rounded-[var(--radius-md)]",
                "bg-[var(--gold)] px-7 py-3.5 text-sm font-semibold text-[var(--text-inverse)]",
                "shadow-[0_4px_24px_rgba(212,168,83,0.3)]",
                "transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)]",
                "hover:bg-[var(--gold-muted)] hover:shadow-[0_6px_32px_rgba(212,168,83,0.4)] hover:translate-y-[-1px]",
                "active:scale-[0.98] active:translate-y-0"
              )}
            >
              <Compass
                className="h-4 w-4 transition-transform duration-[var(--duration-normal)] group-hover/cta:rotate-45"
                aria-hidden="true"
              />
              Get Started Free
            </a>
            <a
              href="/jobs"
              className={cn(
                "inline-flex items-center gap-2 rounded-[var(--radius-md)]",
                "border border-[var(--border-subtle)] bg-white/60 backdrop-blur-sm",
                "px-7 py-3.5 text-sm font-medium text-[var(--text-secondary)]",
                "transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)]",
                "hover:text-[var(--text-primary)] hover:bg-white/80 hover:translate-y-[-1px]",
                "active:scale-[0.98] active:translate-y-0"
              )}
            >
              <Ship className="h-4 w-4" aria-hidden="true" />
              Browse Open Commissions
            </a>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          2. TRUST STRIP — Proof by numbers
          Structural role: factual decompression after hero spectacle.
          Stats land with weight (stagger 0.08s each, ease-out-back).
          ══════════════════════════════════════════════ */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--surface)]/50 px-6 py-10">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {trustStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              {...m.fadeIn}
              viewport={m.viewport}
              transition={m.transition(i * 0.08)}
              className="text-center"
            >
              <p className="font-heading text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--text-tertiary)]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          3. FEATURED JOBS — Marketplace proof
          Structural role: jobs appear BEFORE how-it-works.
          A first-time visitor needs to see that the market
          exists (real jobs, real budgets) before they will
          engage with process explanation. Proof precedes process.
          ══════════════════════════════════════════════ */}
      <section className="border-t border-[var(--border-subtle)] bg-[var(--surface)]/30 px-6 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <motion.h2
                {...m.headingReveal}
                viewport={m.viewport}
                transition={m.headingTransition(0)}
                className="font-heading text-3xl font-bold sm:text-4xl"
              >
                Featured Commissions
              </motion.h2>
              <motion.p
                {...m.subtitleReveal}
                viewport={m.viewport}
                transition={m.transition(0.1)}
                className="mt-2 text-[var(--text-secondary)]"
              >
                Fresh voyages from Captains ready to ship.
              </motion.p>
            </div>
            <motion.a
              {...m.fadeIn}
              viewport={m.viewport}
              transition={m.transition(0.15)}
              href="/jobs"
              className={cn(
                "group/browse inline-flex items-center gap-1.5 text-sm font-medium text-[var(--teal)]",
                "transition-colors hover:text-[var(--teal-muted)]"
              )}
            >
              Browse all commissions
              <ArrowRight
                className="h-4 w-4 transition-transform duration-[var(--duration-normal)] group-hover/browse:translate-x-0.5"
                aria-hidden="true"
              />
            </motion.a>
          </div>

          {/* Job cards — stagger 0.1s each. First card gets prominence
              through the JobCard component's index=0 featured treatment. */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {commissionedShips.map((job, i) => (
              <motion.div
                key={job.title}
                initial={shouldReduce ? {} : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={m.viewport}
                transition={m.cardTransition(i * 0.1)}
              >
                <JobCard {...job} index={i} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          4. HOW IT WORKS — Process explanation
          Structural role: now that the user has seen proof,
          they're ready to understand the mechanism.
          Toggle (client/builder) kept — spring physics at 380/28
          gives the pill physical weight. Cross-fade on switch.
          ══════════════════════════════════════════════ */}
      <section id="how-it-works" className="px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <motion.h2
              {...m.headingReveal}
              viewport={m.viewport}
              transition={m.headingTransition(0)}
              className="font-heading text-3xl font-bold sm:text-4xl"
            >
              How it works
            </motion.h2>
            <motion.p
              {...m.subtitleReveal}
              viewport={m.viewport}
              transition={m.transition(0.1)}
              className="mx-auto mt-4 max-w-xl text-[var(--text-secondary)]"
            >
              Commission a vessel in minutes. Get matched with verified Ship Builders. Pay
              only when milestones are approved.
            </motion.p>
          </div>

          {/* Perspective toggle — the 10% novel in an otherwise familiar section.
              Spring stiffness: 380 / damping: 28 — overshoot is intentional:
              the pill has mass. It doesn't slide, it snaps with momentum. */}
          <motion.div
            {...m.fadeUp}
            viewport={m.viewport}
            transition={m.transition(0.15)}
            className="mx-auto mt-10 flex w-fit rounded-[var(--radius-full)] border border-[var(--border)] bg-[var(--surface)] p-1"
            role="tablist"
            aria-label="Choose perspective"
          >
            {(["captain", "shipbuilder"] as const).map((tab) => (
              <button
                key={tab}
                role="tab"
                aria-selected={perspective === tab}
                onClick={() => setPerspective(tab)}
                className={cn(
                  "relative rounded-[var(--radius-full)] px-6 py-2 text-sm font-medium",
                  "transition-colors duration-[var(--duration-fast)]",
                  perspective === tab
                    ? "text-[var(--text-inverse)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {perspective === tab && (
                  <motion.div
                    layoutId="hiw-tab"
                    className="absolute inset-0 rounded-[var(--radius-full)] bg-[var(--gold)]"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 28,
                    }}
                  />
                )}
                <span className="relative z-10 capitalize">
                  {tab === "captain" ? "I\u2019m a Captain" : "I\u2019m a Ship Builder"}
                </span>
              </button>
            ))}
          </motion.div>

          {/* Steps — AnimatePresence cross-fades when perspective switches.
              mode="wait" ensures exit completes before entrance begins.
              Structure is stable; only content changes. */}
          <AnimatePresence mode="wait">
            <motion.div
              key={perspective}
              initial={shouldReduce ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduce ? {} : { opacity: 0, y: -8 }}
              transition={{
                duration: shouldReduce ? 0 : 0.25,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="mt-14 grid gap-8 md:grid-cols-3"
              role="tabpanel"
              aria-label={`${perspective} perspective`}
            >
              {steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <motion.div
                    key={`${perspective}-${i}`}
                    initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduce ? 0 : 0.35,
                      delay: shouldReduce ? 0 : i * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="text-center"
                  >
                    <div
                      className={cn(
                        "mx-auto mb-5 flex h-14 w-14 items-center justify-center",
                        "rounded-[var(--radius-lg)] bg-[var(--gold-subtle)]",
                        "transition-transform duration-[var(--duration-normal)]",
                        "group-hover:scale-105"
                      )}
                    >
                      <Icon
                        className="h-6 w-6 text-[var(--gold)]"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Step {i + 1}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          5. PIRATE RAID — The product moat
          Structural role: novelty is earned here.
          The user now understands the marketplace and the
          process. The pirate raid is the differentiator —
          adversarial scanners who attack finished code,
          positioned after proof and process so they land
          as "how we stress-test quality" not "what is this."
          ══════════════════════════════════════════════ */}
      {/* Torn paper / Wave SVG Divider */}
      <div className="relative w-full h-24 -mb-1 z-10 overflow-hidden bg-[var(--surface)] pointer-events-none">
        <svg className="absolute bottom-0 w-full h-full text-[#0a0f16]" preserveAspectRatio="none" viewBox="0 0 1440 120" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M0,0 C240,120 480,120 720,60 C960,0 1200,0 1440,60 L1440,120 L0,120 Z" />
        </svg>
      </div>

      <section className="relative overflow-hidden bg-[#0a0f16] px-6 py-20 md:py-32">
        {/* Stormy Atmosphere Effects */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.15)_0%,transparent_60%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay" aria-hidden="true" />
        
        {/* Volumetric Spotlights */}
        <motion.div
          className="pointer-events-none absolute -top-40 left-1/4 h-[600px] w-[300px] bg-[var(--gold)] opacity-[0.03] blur-[100px] rounded-[100%]"
          animate={{ opacity: [0.03, 0.06, 0.03], scale: [1, 1.2, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          style={{ transform: "rotate(-30deg)" }}
          aria-hidden="true"
        />
        <motion.div
          className="pointer-events-none absolute -top-40 right-1/4 h-[600px] w-[300px] bg-[var(--teal)] opacity-[0.04] blur-[100px] rounded-[100%]"
          animate={{ opacity: [0.04, 0.08, 0.04], scale: [1, 1.1, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          style={{ transform: "rotate(30deg)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="text-center">
            <motion.h2
              {...m.headingReveal}
              viewport={m.viewport}
              transition={m.headingTransition(0)}
              className="font-heading text-4xl font-bold sm:text-5xl text-white drop-shadow-lg"
            >
              Can your code survive a pirate raid?
            </motion.h2>
            <motion.p
              {...m.subtitleReveal}
              viewport={m.viewport}
              transition={m.transition(0.1)}
              className="mx-auto mt-6 max-w-2xl text-[var(--teal)] opacity-80 text-lg"
            >
              Seven adversarial specialists attack your finished code — probing
              for weak hulls, exposed secrets, and rotting architecture.
              They raid it so real threats never get the chance.
            </motion.p>
          </div>

          {/* Pirate cards — stagger 0.12s, slight rotation on entrance. */}
          <div className="mt-16 grid gap-8 md:grid-cols-3" style={{ perspective: "1000px" }}>
            {pirates.map((pirate, i) => (
              <motion.div
                key={pirate.name}
                initial={
                  shouldReduce ? {} : { opacity: 0, y: 50, rotateZ: -2, scale: 0.9 }
                }
                whileInView={{ opacity: 1, y: 0, rotateZ: 0, scale: 1 }}
                viewport={m.viewport}
                transition={m.cardTransition(i * 0.15)}
                style={{ transformStyle: "preserve-3d" }}
              >
                <PirateCard {...pirate} index={i} featured={i === 0} />
              </motion.div>
            ))}
          </div>

          <motion.div
            {...m.fadeUp}
            viewport={m.viewport}
            transition={m.transition(0.3)}
            className="mt-16 text-center"
          >
            <a
              href="/scans"
              className={cn(
                "group/explore inline-flex items-center gap-3 rounded-[var(--radius-md)]",
                "border border-[var(--gold)]/40 px-8 py-4 text-sm font-bold tracking-[0.2em] uppercase text-[var(--gold)]",
                "bg-[#0a0f16]/50 backdrop-blur-md shadow-[0_0_20px_rgba(212,168,83,0.1)]",
                "transition-all duration-[400ms] ease-[var(--ease-out)]",
                "hover:border-[var(--gold)]/80 hover:bg-[var(--gold)]/10 hover:shadow-[0_0_40px_rgba(212,168,83,0.3)] hover:translate-y-[-2px]",
                "active:scale-[0.98] active:translate-y-0"
              )}
            >
              Send in the pirates
              <Swords
                className="h-5 w-5 transition-transform duration-500 group-hover/explore:rotate-180 group-hover/explore:scale-125"
                aria-hidden="true"
              />
            </a>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          6. CTA — Commitment
          Structural role: close. Everything preceding this
          section has earned the right to ask. Familiar form:
          heading → supporting sentence → two actions.
          The compass rotates on hover: "this button has agency."
          ══════════════════════════════════════════════ */}
      <section className="border-t border-[var(--border-subtle)] px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2
            {...m.headingReveal}
            viewport={m.viewport}
            transition={m.headingTransition(0)}
            className="font-heading text-3xl font-bold sm:text-4xl"
          >
            Ready to set sail?
          </motion.h2>
          <motion.p
            {...m.subtitleReveal}
            viewport={m.viewport}
            transition={m.transition(0.1)}
            className="mx-auto mt-4 max-w-lg text-[var(--text-secondary)]"
          >
            Your Master Ship Builder constructs the vessel. Your pirates attack the hull. You take the helm knowing the architecture survived. Verified talent, secure payments, battle-tested.
          </motion.p>
          <motion.div
            {...m.fadeUp}
            viewport={m.viewport}
            transition={m.transition(0.2)}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="/sign-up"
              className={cn(
                "group/cta inline-flex items-center gap-2 rounded-[var(--radius-md)]",
                "bg-[var(--gold)] px-7 py-3.5 text-sm font-semibold text-[var(--text-inverse)]",
                "shadow-[var(--shadow-gold)]",
                "transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)]",
                "hover:bg-[var(--gold-muted)] hover:shadow-[0_6px_28px_rgba(212,168,83,0.25)] hover:translate-y-[-1px]",
                "active:scale-[0.98] active:translate-y-0"
              )}
            >
              <Compass
                className="h-4 w-4 transition-transform duration-[var(--duration-normal)] group-hover/cta:rotate-45"
                aria-hidden="true"
              />
              Get Started Free
            </a>
            <a
              href="/jobs"
              className={cn(
                "inline-flex items-center gap-2 rounded-[var(--radius-md)]",
                "border border-[var(--border)] px-7 py-3.5 text-sm font-semibold",
                "text-[var(--text-primary)]",
                "transition-all duration-[var(--duration-normal)] ease-[var(--ease-out)]",
                "hover:border-[var(--text-tertiary)] hover:bg-[var(--hover)] hover:translate-y-[-1px]",
                "active:scale-[0.98] active:translate-y-0"
              )}
            >
              Browse Open Commissions
            </a>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
