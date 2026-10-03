import { Anchor } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const footerSections = [
  {
    title: "Platform",
    links: [
      { label: "Browse Jobs", href: "/jobs" },
      { label: "Find Builders", href: "/builders" },
      { label: "Code Scans", href: "/scans" },
      { label: "How It Works", href: "#how-it-works" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
  },
];

/* FooterLink — the same underline accumulation as the nav,
   but dimmer: gold is replaced by text-tertiary stepping up to
   text-primary. The scale-x spring gives weight to what is
   otherwise a structurally invisible interaction.

   This is the accumulation principle: users don't consciously
   notice the underline spring. They feel that the footer has the
   same care as the nav. That holistic consistency is quality.    */
function FooterLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      className={cn(
        "group relative inline-flex text-sm",
        "text-[var(--text-tertiary)]",
        /* Color shift: tertiary → primary (150ms ease-out).
           Faster than the nav (which is 150ms too) — footer links
           feel lighter, less structural. Same rhythm, smaller stage. */
        "transition-colors duration-150 ease-out",
        "hover:text-[var(--text-primary)]",
        "focus-visible:outline-none focus-visible:rounded-[var(--radius-sm)]",
        "focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2",
        "focus-visible:ring-offset-[var(--background)]"
      )}
    >
      {label}

      {/* Underline — spring easing, origin-left.
          Uses current text color via currentColor so it transitions
          in sync with the parent's color shift. No separate color token.
          GPU-composited: transform only. No reflow, no stutter.          */}
      <span
        className={cn(
          "absolute bottom-[-2px] left-0 h-px w-full",
          "origin-left",
          /* currentColor: follows the parent text color transition.
             On default: tertiary. On hover: primary. Seamless.     */
          "bg-current opacity-40",
          "scale-x-0",
          "transition-[transform,opacity]",
          "duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          /* Hover: spring to full width */
          "group-hover:scale-x-100 group-hover:opacity-60"
        )}
        aria-hidden="true"
      />
    </a>
  );
}

export function Footer() {
  return (
    <footer
      className="border-t border-[var(--border-subtle)] bg-[var(--background)]"
      role="contentinfo"
    >
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column — the anchor here mirrors the nav anchor.
              Same spring hover rotation (15deg), same timing (250ms).
              When a user encounters it in the footer after seeing it
              in the nav, the consistency registers as system quality.
              This is not repetition. It is visual grammar.           */}
          <div className="lg:col-span-1">
            <a
              href="/"
              className={cn(
                "group mb-4 inline-flex items-center gap-2",
                "text-[var(--text-primary)] no-underline",
                "rounded-[var(--radius-sm)]",
                "transition-opacity duration-150 ease-out",
                "hover:opacity-90",
                "focus-visible:outline-none focus-visible:ring-2",
                "focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2",
                "focus-visible:ring-offset-[var(--background)]"
              )}
              aria-label="The Shipyard — Home"
            >
              {/* Anchor rotation — spring, not linear.
                  The overshoot in cubic-bezier(0.34, 1.56, 0.64, 1) gives
                  the anchor organic weight. It leans further than it means to,
                  then corrects. That micro-correction is what expensive feels like. */}
              <span
                className={cn(
                  "flex items-center",
                  "transition-transform duration-[250ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  "group-hover:rotate-[15deg]",
                  "group-active:rotate-0 group-active:duration-[80ms] group-active:ease-out"
                )}
              >
                <Anchor
                  className="h-5 w-5 text-[var(--gold)]"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </span>
              <span className="font-heading text-base font-bold">
                The Shipyard
              </span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--text-tertiary)]">
              The freelance marketplace for vibe-coders. AI-assisted developers
              building the future, with pirate-grade code assurance.
            </p>
          </div>

          {/* Link columns */}
          {footerSections.map((section) => (
            <div key={section.title}>
              {/* Section headings are structural, not interactive.
                  No hover state — they are navigation labels, not links.
                  Uppercase + tracking-wider signals category, not action. */}
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {section.title}
              </h4>
              <ul className="flex flex-col gap-3" role="list">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <FooterLink label={link.label} href={link.href} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Rope divider — structural punctuation */}
        <hr className="divider-rope my-10" />

        {/* Bottom bar — no interaction states.
            The copyright and tagline are ambient text.
            They are honest about what they are: not buttons, not links.
            Interaction silence here is intentional — it directs attention
            upward to the actual navigation. */}
        <div className="flex flex-col items-center justify-between gap-4 text-xs text-[var(--text-tertiary)] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Helios Apps AB. All rights reserved.</p>
          <p>Built in Stockholm. Designed for builders everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
