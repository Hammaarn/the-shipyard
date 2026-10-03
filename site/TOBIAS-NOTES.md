# Tobias van Schneider — Handoff Notes

> What I changed, what I kept, and why.

---

## What I Changed

### Hero Section

**Added compass watermark SVG.** A faint compass rose sits behind the heading. It is styled via the existing `.watermark-compass` class from `pirate.css` (3% opacity, pointer-events none). This grounds the hero in the nautical world without being decorative. You feel it more than you see it. The compass is inline SVG — no external asset, no network request, compresses to nothing.

**Rewrote the subtitle.** The original was a feature list pretending to be a sentence: "The freelance marketplace for vibe-coders. Post jobs, hire verified AI-assisted builders, and run pirate-themed code scans to ship quality software." The new version answers the emotional question — what is this thing and why does it matter? — in one sentence: "A marketplace where AI-assisted builders find real work, and clients ship software they can trust — backed by pirate-crew code scans that catch what humans miss." Still communicates the value prop, but as a statement of intent, not a spec.

**Increased vertical padding.** The hero now has pt-36/pb-24 (mobile) and pt-48/pb-36 (desktop), up from pt-32/pb-20 and pt-44/pb-28. The page needs to breathe after the navigation. This breathing room lets the compass watermark work and gives the headline the spatial authority it needs at 7xl.

### Trust Strip

**De-golded the numbers.** Changed `text-[var(--gold)]` to `text-[var(--text-primary)]` on the stat values. Gold is for action (CTAs, active states, pirate identity). Trust numbers are not action — they are evidence. Making them off-white lets them feel established and factual rather than promotional. The strip no longer competes with CTAs for the eye.

### How It Works

**Demoted step numbers.** Changed from `font-heading text-sm font-bold uppercase tracking-wider text-[var(--gold)]` to `text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]`. Step numbers are wayfinding. They tell you where you are, not what to feel. Gold on them was giving structural scaffolding the same visual weight as content.

**Sharpened subtitle.** Replaced "Whether you're hiring or building, the process is designed to be fast, clear, and secure" with "Post a job in minutes. Get matched with verified builders. Pay only when milestones are approved." Every word now communicates a specific fact about the process instead of generic claims.

**Increased section padding.** From py-20/py-28 to py-24/py-32 throughout all major sections. The dark background is the medium — letting it breathe between sections makes each section feel like a distinct room rather than a continuous scroll.

### Featured Jobs

**Cut from 6 to 3 cards.** Six cards on a landing page creates completion — the visitor feels they have seen the offering and can evaluate it. Three cards create curiosity — they see a sample and want more. The "Browse all jobs" link in teal completes the affordance.

**Renamed section.** Changed "Featured voyages" to "Featured jobs." Pirate language belongs on CTAs and the scan section. When someone is scanning the page looking for work, they want to see "jobs," not a metaphor. The pirate personality lives in "Discover voyages" (the browse CTA) and "Chart a Course" (sign-up), not in the section header for informational content.

### Pirate Cards (THE MOAT)

**Restructured the card layout for character presence.**

The icon is now stacked above the name instead of alongside it. This gives the icon area — which will eventually be a character illustration — the vertical space to feel like a presence, not a bullet point. The featured card (Blackbeard) gets a larger icon area (h-20/w-20 vs h-16/w-16) and larger text (text-2xl vs text-xl).

The domain label is now uppercase tracking-wide — a rank insignia, not a subtitle. It uses teal, separating it from the gold identity system.

The tagline blockquote has more vertical breathing room (mt-5 instead of mb-5, plus leading-relaxed). The featured card gets a thicker gold border (50% vs 30%) and larger text. These words are the pirate's voice — the one moment of personality on the card — and they need enough space to land.

The featured card's specialty tags use `bg-[var(--gold-subtle)] text-[var(--gold)]` instead of the generic hover background, making Blackbeard's areas of expertise feel like his, not generic labels.

The glow effect is differentiated — the featured card gets a larger, more visible glow (h-56/w-56 at 6% opacity, rising to 12% on hover) compared to the standard cards (h-40/w-40, 3% to 7%). This makes Blackbeard "step forward" without adding any structural complexity.

**Upgraded the "Explore all 7" CTA.** Changed from a plain teal text link to a bordered button with hover state. The pirate scan system is the product moat. The link to explore it should feel like a genuine invitation, not an afterthought.

### CTA Section

**Tightened the copy.** Reduced from 33 words to 18: "Thousands of builders and clients already ship through The Shipyard. Verified talent, secure payments, pirate-grade code assurance." The landing page has already made its case. The closing CTA opens the door — it does not re-argue.

**Fixed secondary CTA.** Changed from "Inspect Your Ship" (which pointed to /scans — a tangent on a closing section) to "Browse Open Jobs" (which points to /jobs — a natural next step for anyone not ready to sign up). Both CTAs now serve the conversion funnel: one for commitment, one for exploration.

---

## What I Kept

**Navigation.** Untouched. The nav is the frame, not the painting. Rauno got it right. Anchor icon, clean wordmark, correct aria labels, mobile panel with AnimatePresence.

**Footer.** Untouched. Clean four-column layout, rope divider, correct legal entity reference.

**Job cards.** Untouched. The full-coverage link pattern, the staggered reveal, the hover border transition — all correct. These are functional cards, not personality carriers.

**Motion system.** The `useSafeMotion()` hook, the `useReducedMotion()` checks, the stagger delays. All correct and well-implemented.

**Color token system.** All changes use CSS custom properties from tokens.css. No hardcoded hex values.

**Perspective toggle.** The spring-animated gold pill is the best interaction design on the page. Kept as-is.

---

## Notes for Future Polish

1. **Pirate character illustrations are the biggest pending upgrade.** The Lucide icons are placeholders. When the character art arrives (ink-drawn, slightly weathered, consistent style), the card layout is ready — the icon area is sized and positioned to receive them. Drop in SVGs and the cards will transform.

2. **The compass watermark could animate on reduced-motion-allowed clients.** A very slow rotation (120s per revolution, CSS only) would add a living quality to the hero. I did not add this because the build brief says the hero should "feel like standing at the helm" — standing is still. But worth testing.

3. **The hero could benefit from a faint horizontal rule between the subtitle and CTAs.** Not the rope divider — a 1px line at 5% opacity. Just to give the eye a structural anchor between the text block and the action block. Test it.

4. **Consider a "social proof" micro-element in the CTA section.** Not logos. Something like "Trusted by builders in 28 countries" with a subtle globe icon. Specificity builds trust.
