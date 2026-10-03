# Rauno Freiberg -- Interaction Polish Notes

## What Changed and Why

### 1. Scroll-Triggered Transitions -- Varied, Not Uniform

**Before:** Every section used the same `fadeUp` animation (opacity 0, y 20). The scroll journey felt like one long slide-in.

**After:** Three distinct animation primitives:

- **`headingReveal`** -- Section headings emerge from y:28 with a longer duration (0.55s) and heavier ease-out (`[0.22, 1, 0.36, 1]`). Headings have weight. They arrive with authority, not a bounce.
- **`subtitleReveal`** -- Supporting text follows from y:14, staggered 120-150ms behind the heading. The subtitle waits for the heading to land. This creates a reading rhythm: you see the heading, then the explanation arrives.
- **`fadeUp` / `fadeIn`** -- Reserved for CTAs and secondary elements. Faster, lighter.

The stagger between heading and subtitle is the key change. It creates an implied hierarchy through time: the important thing arrives first.

### 2. Pirate Cards -- Fog Reveal

**Before:** Standard `opacity: 0, y: 16` slide-up. Same as every other card on the page.

**After:** `opacity: 0, y: 24, scale: 0.97, filter: blur(4px)` transitioning to `opacity: 1, y: 0, scale: 1, filter: blur(0px)`. Duration 0.5s with ease `[0.22, 1, 0.36, 1]`. Stagger increased from 80ms to 100ms per card.

The blur is the key. It makes the cards feel like they resolve out of fog rather than slide in from below. Scale 0.97 is barely perceptible but adds depth -- the card moves toward you as it materializes. The heavier ease-out gives the landing more weight.

`filter: blur()` is GPU-composited in modern browsers. No layout thrash.

### 3. Hover States -- Warmth Over Mechanics

**Pirate cards:**
- Added `whileHover={{ y: -4 }}` via Framer Motion. The card lifts toward you.
- Shadow deepens to `0_8px_32px_rgba(212,168,83,0.15)` with a gold-tinted inner ring. The shadow color matters -- gold shadow reads as lantern light, black shadow reads as elevation.
- Glow blur increased from `blur-3xl` to `blur-[60px]` and now scales on hover (`group-hover:scale-110`). The bloom effect makes it feel like a lantern brightening, not a gradient toggling.
- Tagline text transitions to brighter color on hover. When you hover, the pirate's voice becomes clearer.
- Non-featured card specialty tags warm to gold-subtle on hover, matching the featured card's always-on state. Meeting the pirate = meeting their expertise.

**Job cards:**
- Added `whileHover={{ y: -3 }}`. Slightly less than pirate cards (3px vs 4px) because job cards are informational, not characters. The lift should feel inviting, not dramatic.
- Shadow deepens with a warm undertone. Skills tags transition to `bg-[var(--active)]` on hover -- subtle background shift that makes the card feel responsive.
- Transition changed from `transition-all` to `transition-[border-color,box-shadow]`. Explicit transition properties prevent accidental animation of layout properties.

**CTA buttons:**
- Primary gold buttons: `hover:translate-y-[-1px]` + shadow expansion to `0_6px_28px_rgba(212,168,83,0.25)`. The button lifts slightly and its glow intensifies. Communicates "this is alive."
- Compass icon rotates 45 degrees on hover (`group-hover/cta:rotate-45`). Subtle, fast, communicates action.
- Active state: `active:scale-[0.98] active:translate-y-0`. Press springs back to neutral. The physical metaphor: push down, release.

**Nav links:**
- Added CSS-only underline approach via pseudo-element. `scaleX(0)` to `scaleX(1)` with `origin-left`. GPU-composited via transform, no layout shift.
- Transition duration 200ms on the underline, 150ms on color change. The color arrives first, then the underline follows. This sequencing makes the interaction feel layered.

**Arrow icons on "Browse" and "Explore" links:**
- `group-hover:translate-x-0.5` -- half a pixel of rightward shift. You feel the invitation to click through directional motion.

### 4. Perspective Toggle -- Physical Weight

**Before:** Spring stiffness 400, damping 30.

**After:** Spring stiffness 380, damping 28.

Lower stiffness = slightly slower arrival. Lower damping = slightly more overshoot. The pill now has a brief bounce at the end of its slide. The difference is 1-2 frames of overshoot, but it makes the toggle feel like it has mass rather than being teleported.

**Content transition:** Added `AnimatePresence mode="wait"` wrapping the step cards. When the perspective switches:
- Outgoing content exits with `opacity: 0, y: -8` (moves up and fades -- spatial metaphor: the old content recedes)
- Incoming content enters with `opacity: 0, y: 8` (arrives from below -- spatial metaphor: new content rises)
- Duration 250ms with standard ease. Fast enough to not feel sluggish, slow enough to register as a transition.

The step cards inside the new perspective still have their individual stagger (70ms per card), creating a cascade effect on entry.

### 5. Ambient Motion

**Compass watermark:**
- Added `compass-drift` CSS keyframe: `rotate(0deg)` to `rotate(360deg)` over 120 seconds, linear, infinite.
- Applied via Tailwind arbitrary class `animate-[compass-drift_120s_linear_infinite]`.
- Conditional on `!shouldReduce`. Fully killed for `prefers-reduced-motion: reduce`.
- At 120s per revolution, the rotation is 3 degrees per second. You would never consciously notice it. But the hero feels different with it -- there is a sense of something alive in the background.

**Gradient orbs:**
- Added `will-change-transform` to both orbs. Promotes them to their own compositor layer, preventing the blur recalculation from affecting the main layer.
- No timing changes. The 8s and 10s cycles work well against the 120s compass rotation -- three different rhythms that never sync, creating organic variation.

**Rope divider:**
- Added `rope-breathe` CSS keyframe: opacity oscillates between 1.0 and 0.7 over 6 seconds. The rope breathes. Very subtle -- you would notice if it stopped, not while it runs.
- Killed by `prefers-reduced-motion: reduce` in globals.css.

### 6. Robustness Fixes

**Top nav SSR safety:**
- Removed `window.matchMedia()` at module scope. This was a hydration bomb waiting to happen -- `typeof window !== "undefined"` is a client-side check but the module still evaluates during SSR. Replaced with Framer Motion's `useReducedMotion()` hook, which handles SSR correctly.

**Mobile menu rapid-click safety:**
- Added `AnimatePresence mode="wait"` to the mobile panel. This ensures that if you tap the hamburger rapidly, each exit animation completes before the next enter begins. No stacked animations, no ghost panels.
- Toggle handler wrapped in `useCallback` to prevent stale closure with rapid calls.
- Close handler is a separate `useCallback` for the link clicks -- always sets to `false`, no toggle ambiguity.

**Reduced motion compliance:**
- Every Framer Motion animation checks `shouldReduce` and returns empty objects for initial/animate/exit when true.
- CSS ambient animations (compass-drift, rope-breathe) are killed via `@media (prefers-reduced-motion: reduce)`.
- Hover lift effects use `shouldReduce` check in `whileHover` -- no lift animation when reduced motion is preferred.

**GPU compositing:**
- All animations use `transform`, `opacity`, or `filter: blur()` only. No `width`, `height`, `top`, `left`, `padding`, or `margin` animations anywhere.
- `will-change-transform` added to continuously-animated elements (gradient orbs) to promote them to compositor layers.
- `transition-[border-color,box-shadow]` used instead of `transition-all` on cards to prevent accidental animation of layout properties.

## Timing Values Summary

| Element | Duration | Delay/Stagger | Ease |
|---|---|---|---|
| Section headings | 550ms | 0ms | [0.22, 1, 0.36, 1] |
| Subtitles | 400ms | 120-150ms after heading | [0.4, 0, 0.2, 1] |
| CTAs / secondary | 400ms | 200-250ms | [0.4, 0, 0.2, 1] |
| Pirate card reveal | 500ms | 100ms stagger | [0.22, 1, 0.36, 1] |
| Job card reveal | 300ms | 60ms stagger | [0.4, 0, 0.2, 1] |
| Perspective content swap | 250ms | 0ms | [0.4, 0, 0.2, 1] |
| Toggle pill spring | n/a | 0ms | stiffness: 380, damping: 28 |
| Card hover lift | 180-200ms | 0ms | [0, 0, 0.2, 1] |
| Nav hover color | 150ms | 0ms | ease-out |
| Nav underline | 200ms | 0ms | ease-out |
| Compass rotation | 120s | 0ms | linear |
| Rope breathing | 6s | 0ms | ease-in-out |
| Orb pulse (gold) | 8s | 0ms | easeInOut |
| Orb pulse (teal) | 10s | 2s | easeInOut |

## Performance Notes

1. **Zero layout-triggering animations.** Every animated property is `transform`, `opacity`, or `filter`. All GPU-composited.
2. **Scroll listener uses `requestAnimationFrame` + passive flag.** The parallax hook throttles to frame rate and does not block scroll events.
3. **`will-change-transform`** applied only to continuously-animating elements (gradient orbs). Not applied to scroll-triggered elements -- they fire once and do not need persistent compositor promotion.
4. **AnimatePresence `mode="wait"`** on both the mobile nav and perspective toggle prevents animation stacking.
5. **CSS keyframes** for compass and rope breathing -- no JS runtime cost. The browser's compositor handles these natively.

## What I Would Still Improve With More Time

1. **Pirate card character illustrations.** The fog-reveal animation is designed to make illustrations feel like they materialize. When the character art arrives, the effect will be dramatically better. The Lucide icons are structurally correct but emotionally flat.

2. **Scroll-linked parallax on the pirate section.** A very subtle depth offset between the section heading and the card grid -- 1-2px -- would create z-axis separation. The `useParallax` hook is already built and could be applied here.

3. **Hero CTA micro-interaction.** On click (before navigation), a brief 150ms pulse on the gold button -- scale to 1.02 and back. The button acknowledges your intent before carrying you to the next page.

4. **Mobile touch interactions.** The hover states are mouse-optimized. On touch devices, I would add `:active` states that give the same warmth (border glow, slight scale) without relying on hover. Also: haptic feedback on the perspective toggle via the `navigator.vibrate()` API (10ms pulse).

5. **Intersection Observer threshold tuning.** The current margin is `-60px` for all sections. The pirate section -- being the moat -- could benefit from a more aggressive threshold (`-100px`) so the fog-reveal triggers slightly earlier, giving the user more time to watch the cards materialize.

6. **View transition API.** When the perspective toggle switches, the browser's native View Transition API could handle the cross-fade more efficiently than Framer Motion's AnimatePresence. This would also enable the transition to run off the main thread. Worth exploring once browser support solidifies.
