# The Shipyard — Phase 5 Spec: Frontend & Design

> STATUS: Creative direction LOCKED (Session #107). Pirate Spirit + Character Scan UI.
> Pre-build panel NOT YET DONE.

---

## Creative Direction: Pirate Spirit, Polished Surface

**The decision:** Direction 3 from brainstorm — pirate personality layered on a clean, modern UI foundation. The pirate lives in copywriting, micro-interactions, and the character scan system. The UI structure itself is polished and professional.

**The ratio:** 20% nautical/pirate flavor, 80% clean modern UI. Personality differentiates without dominating. The goal is "confident brand with character" — like Discord's personality level. Fun, but nobody questions if it's a real tool.

**The key insight:** Every other dev marketplace looks like a Tailwind template. This will be memorable because it has a soul.

### Visual Foundation
- **Mode:** Dark mode primary (ocean depths), light mode available
- **Surface palette:** Deep navy/charcoal base (#0f1729 range), not pure black
- **Accent:** Warm gold (#D4A853 range) — treasure, warmth, premium feel
- **Secondary accent:** Teal/sea-green (#2DD4BF range) — ocean, clarity, success states
- **Error/critical:** Weathered red (#DC2626) — danger, urgency
- **Text:** Off-white on dark (#F1F5F9), high contrast
- **Cards/surfaces:** Slightly elevated navy (#1a2744 range) with subtle border
- **Do NOT use:** Cyan glow, particle meshes, void-black backgrounds (Faver DNA)
- **Do NOT use:** Blueprint/spec-card layouts (MCP dashboard DNA)

### Typography
- **Headings:** A bold, slightly weathered serif or slab-serif (character, authority)
- **Body:** Clean sans-serif (readability, modern feel)
- **Code/data:** Monospace (technical credibility)
- **Do NOT reuse:** Syne, Instrument Serif, Outfit, Source Serif 4 (already used in other projects)

### Nautical Design Elements (the 20%)
- **Subtle texture:** Faint rope knot or compass rose watermark on hero sections (not repeating pattern)
- **Dividers:** Thin wave or rope-line separators instead of plain horizontal rules
- **Icons:** Anchor, compass, ship wheel, treasure chest — used sparingly as functional icons, not decoration
- **Maps:** Treasure-map-style textures on hover states or background accents
- **Loading states:** Ship sailing animation or compass spinning (respects `prefers-reduced-motion`)
- **Empty states:** Illustrated in a minimal nautical line-art style (empty harbor, calm sea, etc.)

### What the Pirate Theme is NOT
- No skull-and-crossbones as primary branding
- No jolly roger flags
- No "Ahoy matey" in serious UI flows (KYC, payments, disputes)
- No pirate fonts (Blackletter, etc.) — the pirate spirit comes from the concept, not the typeface
- The legal/compliance flows stay completely professional — pirate flavor only in the marketplace and scan experiences

---

## The Pirate Character Scan System

**Core concept:** "Choose your pirate to inspect your ship before sailing."

Scan packages are personified as pirate characters. Each character has a name, a visual identity, a personality, and a code analysis specialty. When builders purchase a scan, they're choosing which pirates will examine their code.

### How It Works (User-Facing)

1. Builder approaches delivery → sees scan upsell
2. Presented with pirate crew selection (scan tier determines crew size)
3. Each pirate has a card: avatar, name, specialty, one-line personality tagline
4. Builder selects tier → pirates are "dispatched" to examine the code
5. Scan runs → each pirate returns their findings in their voice
6. Report shows each pirate's assessment with their avatar and personality

### Pirate Character Cards (Scan Selection UI)

```
┌─────────────────────────────┐
│  [Pirate Avatar]            │
│  BLACKBEARD                 │
│  "Security & Vulnerabilities"│
│                             │
│  "I've seen ships sink from │
│   a single loose plank."    │
│                             │
│  Specialty: Auth flaws,     │
│  injection vectors, secrets │
│  exposure                   │
└─────────────────────────────┘
```

Each card shows:
- **Avatar:** Stylized pirate illustration (consistent art style, not clip-art)
- **Name:** Memorable pirate name
- **Domain:** What they examine (Security, Architecture, Performance, etc.)
- **Tagline:** One-line personality quote that hints at their analytical approach
- **Specialty tags:** Specific areas they check

### Pirate Characters → Scan Domains

| Pirate Name | Domain | Personality | Specialty |
|-------------|--------|-------------|-----------|
| Blackbeard | Security | Battle-hardened, sees threats everywhere | Auth, injection, secrets, OWASP top 10 |
| Anne Bonny | Architecture | Sharp-eyed navigator, reads structure | Code structure, patterns, coupling, DRY |
| Calico Jack | Performance | Speed-obsessed captain | Load times, memory, bundle size, queries |
| Grace O'Malley | Accessibility | Queen of the Irish seas, leaves no crew behind | WCAG, screen readers, keyboard nav, contrast |
| Henry Morgan | Maintainability | Strategic governor, plans for the long voyage | Naming, docs, complexity, tech debt |
| Mary Read | Compliance | Disguised soldier, knows the rules inside out | GDPR markers, license checks, data handling |
| Bartholomew Roberts | Full Panel Lead | The most successful pirate in history, synthesizes everything | Cross-domain synthesis, overall health score |

**Note:** These map to the existing wound-driven character agents in the backend. The pirate persona is the frontend personality layer; the actual analysis is powered by the cognitive-kit character system underneath.

### Scan Tier → Crew Selection

| Tier | Price | Crew Size | Which Pirates |
|------|-------|-----------|---------------|
| Quick Scan | $49 | 2 pirates | Blackbeard + Anne Bonny (security + architecture) |
| Deep Scan | $149 | 5 pirates | Full crew minus synthesis lead |
| Scan Pass | $299 | All 7 | Full crew + Bartholomew Roberts synthesizes |

### Scan Report — Pirate Voice Integration

Each finding in the report includes the pirate who found it:

```
┌──────────────────────────────────────────┐
│ 🔴 CRITICAL — SQL Injection Risk         │
│ Found by: Blackbeard                     │
│ [Small pirate avatar]                    │
│                                          │
│ "This query takes user input straight to │
│  the database. I've plundered ships with │
│  less open doors than this."             │
│                                          │
│ File: src/api/users.ts:47               │
│ Impact: Full database access via input   │
│ Fix: Use parameterized queries           │
│ [Expand for details]                     │
└──────────────────────────────────────────┘
```

**Voice rules:**
- Character voice in the 1-sentence "framing line" only
- Technical details (file path, impact, fix) are written in clear, professional language
- The pirate voice adds memorability without reducing clarity
- Critical/security findings: pirate voice stays serious (threat-focused, not joking)
- Info-level findings: pirate voice can be lighter

### The Report Header — Crew Summary

```
┌──────────────────────────────────────────┐
│ SHIP INSPECTION REPORT                   │
│ Project: "E-commerce Rebuild"            │
│ Scan: Deep Scan | 5 Pirates Dispatched   │
│ Date: 2026-04-03                         │
│                                          │
│ OVERALL HEALTH: B                        │
│ [5 pirate avatars in a row]              │
│ 2 Critical | 5 Warnings | 12 Info       │
│                                          │
│ CREW FINDINGS:                           │
│ Blackbeard (Security): B+               │
│ Anne Bonny (Architecture): A-           │
│ Calico Jack (Performance): C            │
│ Grace O'Malley (Accessibility): B       │
│ Henry Morgan (Maintainability): A       │
└──────────────────────────────────────────┘
```

---

## Pirate-Themed Copywriting (the 20% flavor)

### Where Pirate Language Appears
- Landing page hero and value propositions
- Scan package selection and results
- Empty states and delight moments
- Loading states and confirmation screens
- Builder profile badges ("Seasoned Sailor" = 10+ completed jobs)
- CTA buttons in browsing/discovery context

### Where Pirate Language Does NOT Appear
- KYC onboarding (professional, trust-building)
- Payment flows (clear, no ambiguity)
- Legal pages (ToS, privacy, cookie policy)
- Dispute resolution (serious, neutral)
- Error states (clear communication > personality)
- DAC7/tax-related screens (professional)
- Admin interface (functional, dense)

### Example Copy

| Context | Standard | Pirate-Flavored |
|---------|----------|-----------------|
| Landing hero | "Find developers. Ship projects." | "Assemble your crew. Ship with confidence." |
| Post a job CTA | "Post a job" | "Chart a course" |
| Browse jobs CTA | "Find work" | "Discover voyages" |
| Scan upsell | "Verify your code before delivery" | "Inspect your ship before sailing" |
| Scan running | "Your scan is in progress" | "Your crew is inspecting the hull..." |
| Scan complete | "Your report is ready" | "The crew has reported back, Captain" |
| Empty job board | "No jobs available" | "Calm seas — no voyages posted yet" |
| Builder verified | "Verified builder" | "Verified Captain" |
| First job posted | "Your job is live!" | "Your voyage is charted! Builders can now apply." |
| Job completed | "Project completed" | "Safe harbor reached" |

---

## Design Principles (Unchanged from UX Architecture)

1. **Clarity over cleverness** — the pirate theme enhances, never obscures meaning
2. **Trust through transparency** — verification badges, ratings, transaction count visible
3. **The listing is king** — scannable in 2 seconds
4. **Mobile-first** — design for thumb, not mouse
5. **Speed is design** — LCP under 2 seconds
6. **Blocket simplicity** — a 55-year-old electrician can use this

---

## Marketplace Creator Pirate Personas (Future)

When The Shipyard becomes a marketplace for third-party scan packages, creators can build their own pirate persona for their package. This turns browsing the marketplace into browsing a *crew*, not a catalog.

**For MVP:** Erik's first-party scan packages use the pirate characters defined above. Third-party persona system is a Phase 6+ feature.

---

## Performance Budget

| Metric | Target |
|--------|--------|
| LCP | < 2.0s |
| CLS | < 0.1 |
| FID | < 100ms |
| Initial JS | < 200KB |
| Total page weight | < 1MB (including pirate illustrations) |

**Illustration strategy:** SVG for pirate avatars and icons (scalable, tiny file size). No raster images for UI elements. Hero images and backgrounds can be WebP with lazy loading.

---

## Stack

- **Framework:** Next.js 15 (App Router, RSC)
- **Styling:** Tailwind CSS + custom design tokens
- **Components:** shadcn/ui as foundation, heavily customized
- **Icons:** Lucide (default) + custom pirate SVG icon set
- **Animation:** Framer Motion (respects reduced-motion)
- **Backend:** Supabase (auth, database, storage, realtime)
- **Payments:** Stripe Connect (Express)
- **Hosting:** Vercel

---

## Character Panel (Pre-Build)
- Ash Thorp — creative direction validation, aesthetic coherence
- Elitist — design critique with surgical precision
- Dad Critic — usability from non-tech perspective ("can my dad use this?")

## Character Panel (Post-Build)
- Speed Freak — performance audit (LCP, bundle size, CLS)
- Closer — copy/conversion review (does the pirate copy convert or confuse?)
- Redditor — trust signal review from skeptic perspective

## Dependencies
- Phase 4 complete (all backend features working)
- Design direction approved by Erik ✅ (Session #107)
- Pirate character illustrations commissioned or generated
