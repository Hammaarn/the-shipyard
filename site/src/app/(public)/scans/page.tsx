"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Shield,
  Blocks,
  Zap,
  Accessibility,
  BookOpen,
  Scale,
  Sparkles,
  Check,
  Clock,
  ArrowRight,
  Lock,
} from "lucide-react";
import { PirateCard } from "@/components/scan/pirate-card";
import { cn } from "@/lib/utils/cn";

// ─── Pirate crew data ────────────────────────────────────────────────────────

const PIRATES = [
  {
    name: "Blackbeard",
    domain: "Security",
    icon: Shield,
    tagline: "I've cracked every lock on the Spanish Main. Let me find yours before someone else does.",
    specialties: ["Auth flows", "XSS / SQLi", "Secret exposure", "CORS"],
  },
  {
    name: "Anne Bonny",
    domain: "Architecture",
    icon: Blocks,
    tagline: "A ship built wrong will capsize in calm water. I'll tell you where the joints are weak.",
    specialties: ["Coupling", "Separation of concerns", "Module boundaries"],
  },
  {
    name: "Calico Jack",
    domain: "Performance",
    icon: Zap,
    tagline: "Speed wins the chase. Dead weight gets you caught. I know the difference.",
    specialties: ["Bundle size", "Render paths", "Query efficiency"],
  },
  {
    name: "Grace O'Malley",
    domain: "Accessibility",
    icon: Accessibility,
    tagline: "Every sailor deserves passage. If your ship refuses some, it's not seaworthy.",
    specialties: ["ARIA", "Keyboard nav", "Screen readers", "Color contrast"],
  },
  {
    name: "Henry Morgan",
    domain: "Maintainability",
    icon: BookOpen,
    tagline: "I've seen empires rot from within. Tech debt is the same mutiny, just slower.",
    specialties: ["Dead code", "Complexity", "Test coverage", "Documentation"],
  },
  {
    name: "Mary Read",
    domain: "Compliance",
    icon: Scale,
    tagline: "The law of the sea is unforgiving. I'll find your violations before the authorities do.",
    specialties: ["Licenses", "GDPR exposure", "Deprecated APIs"],
  },
  {
    name: "Bartholomew Roberts",
    domain: "Synthesis Lead",
    icon: Sparkles,
    tagline: "I've read the reports of every crew member. Now let me tell you what it all means.",
    specialties: ["Cross-domain patterns", "Risk prioritization", "Remediation roadmap"],
  },
] as const;

// ─── Tier data ───────────────────────────────────────────────────────────────

const TIERS = [
  {
    id: "quick",
    name: "Quick Raid",
    price: 49,
    duration: "~3 min",
    description: "Two pirates hit your most critical exposures hard and fast. Best for early-stage projects or a pre-launch gut check.",
    pirates: ["Blackbeard", "Anne Bonny"],
    domains: ["Security", "Architecture"],
    featured: false,
    cta: "Send In Two Pirates",
  },
  {
    id: "deep",
    name: "Full Raid",
    price: 149,
    duration: "~15 min",
    description: "Six specialists tear through your entire codebase. The raid most crews order before a major release. Nothing gets past this crew.",
    pirates: ["Blackbeard", "Anne Bonny", "Calico Jack", "Grace O'Malley", "Henry Morgan", "Mary Read"],
    domains: ["Security", "Architecture", "Performance", "Accessibility", "Maintainability", "Compliance"],
    featured: true,
    badge: "Most Popular",
    cta: "Request Full Raid",
  },
  {
    id: "pass",
    name: "War Fleet",
    price: 299,
    duration: "~25 min",
    description: "All seven pirates plus Bartholomew Roberts synthesizes the full battle damage into one remediation roadmap. Built for teams that can't afford to be caught off guard.",
    pirates: ["Blackbeard", "Anne Bonny", "Calico Jack", "Grace O'Malley", "Henry Morgan", "Mary Read", "Bartholomew Roberts"],
    domains: ["Security", "Architecture", "Performance", "Accessibility", "Maintainability", "Compliance", "Synthesis Lead"],
    featured: false,
    cta: "Deploy the War Fleet",
  },
] as const;

// ─── FAQ data ─────────────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "What exactly do the pirates attack?",
    a: "Each pirate runs an adversarial analysis pass tuned to their domain — Blackbeard hunts security vulnerabilities, Grace O'Malley probes accessibility gaps, and so on. You get findings in each pirate's voice, not a generic linter output. Think of it as a red team, not a review.",
  },
  {
    q: "How do I submit my code?",
    a: "Paste a GitHub repo URL, upload a zip, or connect your repository directly. We never store your code beyond the raid session.",
  },
  {
    q: "How long until the raid report lands?",
    a: "Quick Raids return in about 3 minutes. Full Raids in ~15 minutes. War Fleet with full synthesis takes around 25 minutes. You'll get an email when the crew finishes their assault.",
  },
  {
    q: "Can I run multiple raids?",
    a: "Yes. Each purchase covers a single raid on one codebase. Fixed the weak points and want to test again? Buy another pass. Better our pirates keep coming back than someone else's. Bulk pricing coming soon.",
  },
  {
    q: "Is my code private?",
    a: "Yes. Raids are processed in isolated environments and deleted after the report is delivered. We never train on your code. The pirates plunder findings, not your IP.",
  },
] as const;

// ─── Helper: which pirates are in a tier ─────────────────────────────────────

function PirateCrew({
  tierDomains,
}: {
  tierDomains: readonly string[];
}) {
  return (
    <div className="mt-6 flex flex-col gap-2">
      {PIRATES.map((p) => {
        const active = tierDomains.includes(p.domain);
        const Icon = p.icon;
        return (
          <div
            key={p.name}
            className={cn(
              "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2",
              "transition-colors duration-200",
              active
                ? "bg-[var(--gold-subtle)] text-[var(--text-primary)]"
                : "text-[var(--text-tertiary)]"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 flex-shrink-0",
                active ? "text-[var(--gold)]" : "opacity-30"
              )}
              aria-hidden="true"
            />
            <span className={cn("text-sm font-medium", !active && "opacity-40 line-through decoration-[var(--text-tertiary)]")}>
              {p.name}
            </span>
            {active && (
              <span className="ml-auto text-xs text-[var(--text-secondary)] hidden sm:block">
                {p.domain}
              </span>
            )}
            {!active && (
              <Lock
                className="ml-auto h-3 w-3 opacity-25 hidden sm:block"
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── FAQ Accordion item ───────────────────────────────────────────────────────

function FaqItem({
  q,
  a,
  index,
}: {
  q: string;
  a: string;
  index: number;
}) {
  const shouldReduce = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduce ? {} : { opacity: 0, y: 16 }}
      whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-32px" }}
      transition={{
        duration: 0.4,
        delay: index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="border-b border-[var(--border-subtle)] py-6 last:border-none"
    >
      <p className="font-heading font-semibold text-[var(--text-primary)] text-base">
        {q}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {a}
      </p>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ScanPackagesPage() {
  const shouldReduce = useReducedMotion();

  return (
    <div className="relative min-h-screen bg-[var(--background)]">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-20 px-6">
        {/* Ambient horizon glow — warm, sunlit, not moody */}
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[480px] w-[900px] rounded-full bg-[var(--gold)] opacity-[0.04] blur-[120px]" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[320px] w-[600px] rounded-full bg-[var(--ocean)] opacity-[0.06] blur-[100px]" />
        </div>

        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 12, filter: "blur(6px)" }}
            animate={shouldReduce ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Eyebrow */}
            <p className="mb-4 inline-flex items-center gap-2 rounded-[var(--radius-full)] border border-[var(--gold)]/30 bg-[var(--gold-subtle)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--gold)]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Adversarial Code Raiding
            </p>

            <h1 className="font-heading text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
              Let Pirates Raid Your Ship
              <br />
              <span className="text-[var(--gold)]">Before Real Threats Do</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">
              Seven legendary pirates. Each a specialist. Each out to break your
              code. Hire them to attack your own ship — and find out what you
              need to fix before someone who doesn&apos;t like you finds it first.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#pricing"
                className={cn(
                  "group inline-flex items-center gap-2",
                  "rounded-[var(--radius-lg)] bg-[var(--gold)] px-8 py-3.5",
                  "font-semibold text-[var(--text-on-gold)] text-base",
                  "shadow-[var(--shadow-gold)]",
                  "transition-all duration-200 ease-out",
                  "hover:bg-[var(--gold-muted)] hover:shadow-[0_6px_28px_rgba(200,149,46,0.3)]",
                  "active:scale-[0.98]"
                )}
              >
                Send In The Pirates
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#crew"
                className="text-sm font-medium text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)] transition-colors"
              >
                Meet the raiders
              </a>
            </div>
          </motion.div>

          {/* Trust anchors */}
          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 8 }}
            animate={shouldReduce ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[var(--text-tertiary)]"
          >
            {[
              "No code stored after the raid",
              "Raid report in minutes",
              "7 adversarial specialists",
              "Better our pirates than theirs",
            ].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--green)]" aria-hidden="true" />
                {t}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────── */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <motion.h2
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-center font-heading text-2xl font-bold text-[var(--text-primary)] mb-12"
          >
            How the raid works
          </motion.h2>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                step: "01",
                icon: ArrowRight,
                title: "Submit your code",
                body: "Paste a GitHub URL, upload a zip, or connect your repo. We accept any language or framework.",
              },
              {
                step: "02",
                icon: Shield,
                title: "Pirates attack",
                body: "Each pirate runs an adversarial pass against their domain — security, architecture, performance, accessibility, maintainability, and compliance. They're trying to sink you.",
              },
              {
                step: "03",
                icon: Sparkles,
                title: "Raid report drops",
                body: "You get the damage report in each pirate's voice — severity-ranked, with specific line references and fix suggestions. Now you know exactly where you're exposed.",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                  whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.45,
                    delay: i * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative flex flex-col gap-4 rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface)] p-8"
                >
                  {/* connector line — desktop only */}
                  {i < 2 && (
                    <div
                      className="absolute top-1/2 -right-4 hidden h-px w-8 bg-[var(--border)] sm:block"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-mono text-xs font-bold tracking-widest text-[var(--gold)] opacity-60">
                    {item.step}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--gold-subtle)]">
                    <Icon className="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.body}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────── */}
      <section id="pricing" className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-3xl font-bold text-[var(--text-primary)]">
              Choose your raid
            </h2>
            <p className="mt-3 text-[var(--text-secondary)]">
              Pick the crew size that matches the stakes. The more you risk shipping, the bigger the fleet.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
            {TIERS.map((tier, i) => (
              <motion.div
                key={tier.id}
                initial={
                  shouldReduce
                    ? {}
                    : { opacity: 0, y: 28, scale: 0.98 }
                }
                whileInView={
                  shouldReduce ? {} : { opacity: 1, y: 0, scale: 1 }
                }
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  "group relative rounded-[var(--radius-xl)] border bg-[var(--surface)]",
                  "transition-[box-shadow,border-color] duration-300 ease-out",
                  tier.featured
                    ? [
                        "border-[var(--gold)] p-8",
                        "shadow-[0_0_0_1px_var(--gold),var(--shadow-gold)]",
                        "hover:shadow-[0_0_0_1px_var(--gold),0_12px_48px_rgba(200,149,46,0.25)]",
                        "lg:-mt-4 lg:pb-12",
                      ]
                    : [
                        "border-[var(--border)] p-8",
                        "hover:border-[var(--gold)]/40",
                        "hover:shadow-[var(--shadow-md)]",
                      ]
                )}
              >
                {/* Ambient glow — featured tier only */}
                {tier.featured && (
                  <div
                    className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--gold)] opacity-[0.06] blur-[80px] transition-opacity duration-500 group-hover:opacity-[0.12]"
                    aria-hidden="true"
                  />
                )}

                {/* Badge */}
                {"badge" in tier && tier.badge && (
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-[var(--radius-full)] bg-[var(--gold)] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--text-on-gold)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {tier.badge}
                  </div>
                )}

                {/* Name + price */}
                <h3 className="font-heading text-xl font-bold text-[var(--text-primary)]">
                  {tier.name}
                </h3>

                <div className="mt-3 flex items-end gap-1">
                  <span
                    className={cn(
                      "font-heading font-bold leading-none",
                      tier.featured
                        ? "text-5xl text-[var(--text-primary)]"
                        : "text-4xl text-[var(--text-primary)]"
                    )}
                  >
                    ${tier.price}
                  </span>
                  <span className="mb-1 text-sm text-[var(--text-tertiary)]">
                    / raid
                  </span>
                </div>

                {/* Duration */}
                <div className="mt-2 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {tier.duration} turnaround
                </div>

                {/* Description */}
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {tier.description}
                </p>

                {/* Pirate crew list */}
                <PirateCrew tierDomains={tier.domains} />

                {/* CTA */}
                <div className="mt-8">
                  <a
                    href="#"
                    className={cn(
                      "group/cta flex w-full items-center justify-center gap-2",
                      "rounded-[var(--radius-lg)] px-6 py-3.5",
                      "font-semibold text-sm",
                      "transition-all duration-200 ease-out active:scale-[0.98]",
                      tier.featured
                        ? [
                            "bg-[var(--gold)] text-[var(--text-on-gold)]",
                            "shadow-[var(--shadow-gold)]",
                            "hover:bg-[var(--gold-muted)] hover:shadow-[0_6px_28px_rgba(200,149,46,0.35)]",
                          ]
                        : [
                            "border border-[var(--border)] bg-[var(--background)] text-[var(--text-primary)]",
                            "hover:border-[var(--gold)]/50 hover:bg-[var(--gold-subtle)]",
                          ]
                    )}
                  >
                    {tier.cta}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Meet the Crew ─────────────────────────────────────────────── */}
      <section id="crew" className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12 text-center"
          >
            <h2 className="font-heading text-3xl font-bold text-[var(--text-primary)]">
              Your raiding crew
            </h2>
            <p className="mt-3 max-w-xl mx-auto text-[var(--text-secondary)]">
              Each pirate is a specialist who has boarded enough ships to know
              exactly where hulls crack. Hire them first — or someone else will.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {PIRATES.map((pirate, i) => (
              <PirateCard
                key={pirate.name}
                name={pirate.name}
                domain={pirate.domain}
                tagline={pirate.tagline}
                specialties={pirate.specialties as unknown as string[]}
                index={i}
                featured={pirate.domain === "Synthesis Lead"}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────────────── */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 20, scale: 0.98 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "relative overflow-hidden rounded-[var(--radius-xl)]",
              "border border-[var(--gold)]/30 bg-[var(--surface)]",
              "px-10 py-14 text-center",
              "shadow-[var(--shadow-gold)]"
            )}
          >
            {/* Warm glow fill */}
            <div
              className="pointer-events-none absolute inset-0 -z-10"
              aria-hidden="true"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold-subtle)] via-transparent to-[var(--teal-subtle)]" />
            </div>

            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--gold)] opacity-70 mb-4">
              Better our pirates than theirs
            </p>
            <h2 className="font-heading text-3xl font-bold text-[var(--text-primary)] leading-tight">
              Hire Pirates to Attack Your Code
            </h2>
            <p className="mt-4 text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
              Find your weaknesses before real enemies exploit them. Not a linter.
              Not a checklist. An adversarial crew that attacks like threats do —
              and hands you the damage report.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#pricing"
                className={cn(
                  "group inline-flex items-center gap-2",
                  "rounded-[var(--radius-lg)] bg-[var(--gold)] px-10 py-3.5",
                  "font-semibold text-[var(--text-on-gold)]",
                  "shadow-[var(--shadow-gold)]",
                  "transition-all duration-200 ease-out",
                  "hover:bg-[var(--gold-muted)] hover:shadow-[0_6px_28px_rgba(200,149,46,0.35)]",
                  "active:scale-[0.98]"
                )}
              >
                Request a Raid
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>

            <p className="mt-5 text-xs text-[var(--text-tertiary)]">
              No code stored after the raid &middot; Report in minutes &middot; Cancel any time
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <motion.h2
            initial={shouldReduce ? {} : { opacity: 0, y: 12 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading text-2xl font-bold text-[var(--text-primary)] mb-2"
          >
            Common questions
          </motion.h2>
          <motion.p
            initial={shouldReduce ? {} : { opacity: 0, y: 8 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-48px" }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="text-sm text-[var(--text-secondary)] mb-10"
          >
            Still unsure? Read on. The crew is sharpening their blades.
          </motion.p>

          <div>
            {FAQ.map((item, i) => (
              <FaqItem key={item.q} q={item.q} a={item.a} index={i} />
            ))}
          </div>

          <motion.div
            initial={shouldReduce ? {} : { opacity: 0, y: 8 }}
            whileInView={shouldReduce ? {} : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-32px" }}
            transition={{ duration: 0.4, delay: FAQ.length * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 text-sm text-[var(--text-secondary)]"
          >
            Something else?{" "}
            <a
              href="mailto:support@theshipyard.dev"
              className="text-[var(--teal)] underline underline-offset-4 hover:text-[var(--teal-muted)] transition-colors"
            >
              Write to the crew
            </a>
            .
          </motion.div>
        </div>
      </section>

    </div>
  );
}
