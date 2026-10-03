# Rauno's Handoff Notes — The Shipyard Landing Page

## What I Built

Complete landing page with 8 sections: navigation, hero, trust strip, how-it-works (with perspective toggle), featured jobs grid, pirate scan preview, closing CTA, and footer.

Three reusable components extracted into the component architecture:
- `src/components/navigation/top-nav.tsx` — fixed backdrop-blur nav with mobile panel
- `src/components/navigation/footer.tsx` — 4-column footer with rope divider
- `src/components/job/job-card.tsx` — job listing card with category badge, budget, skills
- `src/components/scan/pirate-card.tsx` — pirate character card with domain icon, tagline, specialties

The public layout (`(public)/layout.tsx`) now wraps all public pages with TopNav + Footer.

## Design Decisions

**Novelty budget enforcement.** I mapped every section against the 90/10 rule:
- Hero: 90% familiar (centered headline + subtitle + dual CTA), 10% novel (ambient gradient orbs that pulse — barely visible, felt not watched)
- Trust strip: 100% familiar — numbers on a bar
- How It Works: 90% familiar (3-step cards), 10% novel (the perspective toggle with spring-animated tab indicator)
- Featured Jobs: 100% familiar — card grid
- Pirate Scan Preview: This is the product moat so it gets the novel treatment — gold glow on hover, blockquote taglines with the pirate voice, domain icons. But the card structure itself is familiar.
- CTA + Footer: 100% familiar

No two novel sections appear consecutively.

**Color as temperature, not decoration.** Gold appears only on CTAs, active states, and pirate identity (their icons, their tagline borders). Teal appears on links, success indicators, and domain labels. This thermal map creates a clear hierarchy: gold = action, teal = navigation/identity, off-white = content.

**Motion as structure.** Every animation communicates spatial relationship:
- Staggered card reveals (0.06s delay per item) — they arrive like a school of fish, not a wall
- The perspective toggle uses `layoutId` spring animation — the gold pill slides between tabs to show physical continuity
- Ambient hero orbs pulse at 8s and 10s cycles with a 2s offset — slow enough you never watch them, fast enough your periphery registers life
- All motion checks `useReducedMotion()` and collapses to instant rendering

**Typography rhythm.** Headings use Bitter (the serif), body uses Inter. The heading hierarchy: h1 at 4xl-7xl (hero), h2 at 3xl-4xl (sections), h3 at lg-xl (cards). Step labels use uppercase tracking-wider as a cadence break between the heading and body. Line height is 1.1 on hero (terse, impactful) and relaxed on body (comfortable reading).

**Card interaction design.** Job cards use a full-coverage link (`after:absolute after:inset-0`) so the entire card is clickable — Fitts's Law. The hover state shifts the border color toward gold at 30% opacity rather than a hard color swap — the transition feels warm, not mechanical. Pirate cards get a decorative blur glow in the top-right corner that intensifies on hover — it is felt, not seen.

**Mobile-first.** Everything stacks naturally. The nav collapses to a hamburger panel with AnimatePresence. CTAs stack vertically on mobile. The job grid goes 1-col on mobile, 2-col on tablet, 3-col on desktop. The trust strip uses a 2x2 grid on mobile.

## What I Would Improve

1. **The hero needs more weight.** Right now it is text + ambient orbs. I would add a subtle visual element — not an illustration, but perhaps a faint compass SVG watermark (the class exists in pirate.css: `.watermark-compass`) positioned behind the heading. The hero should feel like standing at the helm, not reading a billboard.

2. **The pirate cards need avatars.** Right now they use Lucide icons as placeholders for the domain. The real design needs SVG pirate character illustrations — consistent style, slightly weathered ink-drawn feel. These should be commissioned or generated as a priority. The icon fallback works but it is not the thing.

3. **The perspective toggle animation could be smoother on slow devices.** I used framer-motion's `layoutId` which is GPU-composited, but I would test on a throttled mobile CPU to verify.

4. **Scroll-triggered section transitions.** The current fade-up animations are functional but not distinctive. I would explore a subtle parallax on the section headings — 2-3px of vertical offset tied to scroll position — to add depth without adding novelty cost.

5. **The footer copyright references Helios Apps AB.** Verify this is the correct legal entity for The Shipyard.

## For Tobias (Next Designer)

- The color system is entirely CSS custom properties in `src/styles/tokens.css`. Do not hardcode hex values — every color traces to a semantic token.
- The gold shadow (`--shadow-gold`) is used on primary CTAs. It is subtle (15% opacity). If you increase it, test on dark backgrounds — gold glow can feel cheap if it is too visible.
- The `divider-rope` class in `pirate.css` is used in the footer. It is an SVG wave pattern in a data URI. If you need to adjust the wave amplitude, edit the Q control points in the SVG path.
- All Framer Motion animations respect `prefers-reduced-motion` through the `useSafeMotion()` hook. If you add new animations, use this pattern — do not add raw motion without the check.
- The perspective toggle in How It Works uses `layoutId="hiw-tab"`. If you add more tabs or another toggle elsewhere, use a different layoutId to avoid collision.
- Job cards and pirate cards are designed to be used outside the landing page (browse pages, dashboards). They accept an `index` prop for stagger delay.
