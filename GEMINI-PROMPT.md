# The Shipyard — Full Frontend Build Prompt

> This is a self-contained prompt for building The Shipyard's complete frontend.
> It contains everything needed: product context, design direction, page inventory, UX flows, and technical stack.

---

## What You're Building

**The Shipyard** is a freelance marketplace for "vibe-coders" (AI-assisted developers). Think of it as **Blocket meets Upwork, with a pirate-themed twist** — clients post jobs, builders apply, work gets delivered, and AI-powered code scanning packages (personified as pirate characters) provide quality assurance before shipping.

The marketplace flow: **Post → Browse → Apply → Accept → Deliver → Pay → Scan → Review**

### Two User Types
1. **Client** — posts jobs, reviews applications, accepts builders, approves milestones, buys scans
2. **Builder** — creates a profile, completes KYC verification, applies to jobs, delivers work, receives payment

### The Unique Selling Point: Pirate Character Scans
Code scanning packages are personified as pirate characters. Instead of "Run Security Scan," builders "Choose Blackbeard to inspect your ship." Each pirate specializes in a code analysis domain and delivers findings in their own voice. This is the product's moat and must be prominent in the design.

---

## Design Direction: Pirate Spirit, Polished Surface

### The Core Principle
**20% pirate flavor, 80% clean modern UI.** The nautical/pirate personality lives in copywriting, micro-interactions, scan character UI, and subtle design elements. The structural UI itself is clean, professional, and accessible. Think Discord's personality level — fun and memorable, but nobody questions if it's a real tool.

### Visual Foundation

**Color Palette (Dark Mode Primary):**
- Background: Deep navy `#0f1729` (ocean depths, not pure black)
- Surface/Cards: Elevated navy `#1a2744` with subtle border
- Primary accent: Warm gold `#D4A853` (treasure, premium, CTAs)
- Secondary accent: Sea teal `#2DD4BF` (success states, links, ocean feel)
- Error/Critical: Weathered red `#DC2626`
- Text primary: Off-white `#F1F5F9`
- Text secondary: Muted `#94A3B8`
- Light mode: Also available — invert the palette with warm paper tones

**Typography:**
- Headings: A bold serif or slab-serif with slight character (authority, nautical gravitas). Suggestions: Bitter, Playfair Display, Libre Baskerville, or similar. NOT decorative/pirate fonts.
- Body: Clean modern sans-serif. Suggestions: Inter, Plus Jakarta Sans, DM Sans
- Code/data: JetBrains Mono or Fira Code
- Do NOT use: Blackletter, novelty pirate fonts, handwriting fonts

**Nautical Design Elements (subtle, the 20%):**
- Faint compass rose or rope knot watermark on hero sections
- Thin wave-line or rope dividers instead of plain horizontal rules
- Icons: anchor, compass, ship wheel, treasure chest — sparingly, as functional icons
- Subtle map-like textures on hover states or background accents
- Loading animation: small ship sailing or compass spinning (must respect `prefers-reduced-motion`)
- Empty states: minimal nautical line-art illustrations (empty harbor, calm sea)
- SVG pirate character avatars for the scan crew

**What the Pirate Theme is NOT:**
- No skull-and-crossbones as primary branding
- No jolly roger imagery
- No "Ahoy matey" language in serious flows (KYC, payments, disputes, legal)
- No pirate fonts
- The legal, payment, and compliance flows must stay completely professional

### Pirate-Flavored Copywriting

Use pirate-themed copy in these contexts:
- Landing page hero and value propositions
- Scan package selection and results
- Empty states and delight moments
- Loading/confirmation screens
- Builder profile badges and achievements
- CTAs in browsing/discovery context

Do NOT use pirate language in:
- KYC onboarding, payment flows, legal pages, dispute resolution, error states, admin interface

**Copy examples:**

| Context | Copy |
|---------|------|
| Landing hero | "Assemble your crew. Ship with confidence." |
| Post a job CTA | "Chart a course" |
| Browse jobs CTA | "Discover voyages" |
| Scan upsell | "Inspect your ship before sailing" |
| Scan running | "Your crew is inspecting the hull..." |
| Scan complete | "The crew has reported back, Captain" |
| Empty job board | "Calm seas — no voyages posted yet" |
| Builder verified | "Verified Captain" |
| Job completed | "Safe harbor reached" |
| Post a job (neutral) | "Post a job" (for the actual form — pirate language on the CTA only) |

---

## The Pirate Scan Character System

### The 7 Pirates

Each pirate is a code analysis specialist with a personality. They appear as selectable characters when purchasing scans, and their avatars + voices appear in scan reports.

| Name | Domain | Tagline | Specialty |
|------|--------|---------|-----------|
| **Blackbeard** | Security | "I've seen ships sink from a single loose plank." | Auth, injection, secrets, OWASP |
| **Anne Bonny** | Architecture | "A well-built ship survives any storm." | Code structure, patterns, coupling |
| **Calico Jack** | Performance | "Speed wins battles. Always." | Load times, memory, bundle size |
| **Grace O'Malley** | Accessibility | "No crew member left behind." | WCAG, screen readers, keyboard nav |
| **Henry Morgan** | Maintainability | "Plan the voyage for the captain who sails after you." | Naming, docs, complexity, tech debt |
| **Mary Read** | Compliance | "Know the rules before you break them." | GDPR, licenses, data handling |
| **Bartholomew Roberts** | Synthesis Lead | "The whole is greater than its parts." | Cross-domain synthesis, health score |

### Scan Tiers

| Tier | Price | Crew | Turnaround |
|------|-------|------|------------|
| Quick Scan | $49 | 2 pirates (Blackbeard + Anne Bonny) | ~3 min |
| Deep Scan | $149 | 5 pirates (all except Roberts) | ~15 min |
| Scan Pass | $299 | All 7 pirates + synthesis | ~25 min |

### Character Card Design (Scan Selection)

Each pirate is shown as a card with:
- **Stylized avatar** (consistent illustration style — think slightly weathered, ink-drawn, not cartoon)
- **Name** (bold, prominent)
- **Domain** (what they examine)
- **Tagline** (one-line personality quote)
- **Specialty tags** (specific areas they check)

When selecting a scan tier, show which pirates are included. For Quick Scan, Blackbeard and Anne Bonny are highlighted, the rest are greyed/locked.

### Scan Report — Pirate Voice in Findings

Each finding shows:
- Severity badge (colored left border: red/amber/grey)
- Title (bold)
- "Found by: [Pirate Name]" with small avatar
- One-sentence **framing line in the pirate's voice** (personality)
- File path + line number (monospace, copyable)
- Impact description (professional language)
- Fix recommendation (professional language)
- Expand for full details

**Example finding:**
```
[RED BORDER] CRITICAL — SQL Injection Risk
Found by: Blackbeard [avatar]

"This query takes user input straight to the database.
 I've plundered ships with less open doors than this."

File: src/api/users.ts:47
Impact: Full database access via unsanitized input
Fix: Use parameterized queries with prepared statements
[Expand for details]
```

### Report Header

```
SHIP INSPECTION REPORT
Project: "E-commerce Rebuild"
Scan: Deep Scan | 5 Pirates Dispatched
Date: 2026-04-03

OVERALL HEALTH: B
[Row of 5 pirate avatars]
2 Critical | 5 Warnings | 12 Info

CREW FINDINGS:
Blackbeard (Security): B+
Anne Bonny (Architecture): A-
Calico Jack (Performance): C
Grace O'Malley (Accessibility): B
Henry Morgan (Maintainability): A
```

Health scores use letter grades (A-F) — immediately understood by anyone. Color-coded: A=green, B=blue, C=amber, D=orange, F=red.

---

## Complete Page Inventory

### Public Pages (No Auth Required)

1. **Landing Page** — hero with dual messaging (clients: "Find builders", builders: "Find work"), featured jobs, trust signals, scan package preview, how-it-works section
2. **Job Browse** — filterable, searchable job list. SSR for SEO. Each job card: title, category, budget, skills, deadline
3. **Job Detail (public)** — full job description. "Apply" CTA requires auth
4. **Builder Browse** — searchable builder directory. SSR for SEO
5. **Builder Profile (public)** — portfolio, skills, reviews, availability, scan badges
6. **Scan Packages Page** — the pirate character scan product page. Show all 3 tiers with pirate crew selection. Conversion-focused
7. **How It Works** — product explanation, trust building
8. **About** — company info, legal entity
9. **Terms of Service** — B2B and B2C variants
10. **Privacy Policy** — GDPR compliant
11. **Cookie Policy** — ePrivacy compliant
12. **Sign Up** — role-selecting registration (email, password, display name, country, role: "I want to find work / post jobs / both")
13. **Sign In** — authentication
14. **Email Verification Pending** — post-signup holding screen with resend link
15. **Password Reset** — request + token completion flow
16. **404 / 500** — error pages with nautical empty-state illustrations

### Client Pages (Auth Required)

17. **Client Dashboard** — action-required cards (milestones to approve, reviews to leave, scans ready), active projects with status, quick-start CTA
18. **Post Job** — 5-step wizard: (1) Title + Category, (2) Description, (3) Budget + Skills, (4) Attachments, (5) Review + Publish. Auto-save drafts.
19. **Job Published Confirmation** — delight moment with share link
20. **My Jobs** — all client's jobs with status badges
21. **Job Detail (client view)** — manage specific job, see application count
22. **Application Review — List** — scannable card list of all applications. Sort/filter. Shortlist/reject actions
23. **Application Detail** — full cover letter, builder profile summary, Accept/Shortlist/Reject actions
24. **Application Compare** — side-by-side comparison of shortlisted builders (2-4 columns)
25. **Job In Progress — Milestones** — visual milestone tracker, messages tab, files tab
26. **Milestone Approval** — review delivery, approve + release payment, or open dispute
27. **Scan Upsell** — shown after milestone approval. "Inspect your ship before sailing?" with 3 tier cards
28. **Scan Purchase** — tier selection + pirate crew display
29. **Scan Cooling-Off Consent** — legal requirement (Distansavtalslagen) checkbox
30. **Scan Code Submission** — repo URL or file upload
31. **Scan In Progress** — "Your crew is inspecting the hull..." with estimated time
32. **Scan Report Viewer** — interactive findings browser with pirate character integration (see report design above)
33. **Messages** — per-job thread list + conversation view
34. **Payment History** — all transactions and invoices
35. **Leave Review** — star rating (1-5) + text + dimension sub-ratings
36. **Settings** — profile, company info, notifications, security, consent management
37. **Data Export / Account Deletion** — GDPR self-service

### Builder Pages (Auth Required)

38. **Builder Dashboard** — application responses (accepted/rejected), active projects, "Jobs for you" preview (skills-filtered), earnings snapshot
39. **Profile Setup** — headline, skills (tag input), portfolio URLs, hourly rate, availability, avatar
40. **KYC Onboarding** — 5-step wizard with trust signals throughout:
    - Intro (why we need this, 3 trust signals: encrypted, required by law, never shared)
    - Step 1: Entity type (individual/company/foreign — large card selection)
    - Step 2: Legal identity (name, DOB / company name)
    - Step 3: Tax ID (personnummer / org number / foreign TIN with per-country hints)
    - Step 4: Address
    - Step 5: ID upload (drag-drop + button fallback)
    - Review + Submit
41. **KYC Pending** — "Being reviewed" with browse-while-waiting CTA
42. **Job Discovery** — "For you" (skills-filtered, default) + "All jobs" tabs. Save/bookmark jobs
43. **Job Detail (builder view)** — full description, apply CTA (disabled if not verified, with explanation)
44. **Apply to Job** — cover letter, proposed price (builder sets own), timeline, preview before submit
45. **Application Sent** — confirmation with "Browse more jobs" CTA
46. **Application Management** — all applications with status badges (applied/shortlisted/accepted/rejected/withdrawn)
47. **Project (builder view)** — milestone tracker from builder perspective, submit milestone, messages, file upload
48. **Submit Milestone** — describe delivery + upload files
49. **Earnings** — payment history, pending payouts, tax summary, DAC7 notice
50. **Reviews** — received + given
51. **Settings** — profile, portfolio, availability, rate card, notifications
52. **Stripe Connect Onboarding** — redirects to Stripe's hosted flow (prompted at first job acceptance)

### Admin Pages

53. **Admin Dashboard** — operational metrics, queue depths
54. **Builder Verification Queue** — pending KYC reviews
55. **KYC Review Detail** — full submission with documents, approve/reject
56. **Content Report Queue** — DSA notice-and-action
57. **Dispute Management** — active disputes, resolution interface
58. **DAC7 Reporting** — annual reporting status
59. **Audit Log Viewer** — searchable append-only log
60. **User Lookup** — search by email, view profile and history

---

## Key UX Flows (Detailed)

### Client Journey: Post Job → Hire → Pay → Scan

1. Client signs up (email, password, display name, country, role)
2. Email verification (resend link after 60s)
3. Welcome screen → "Post your first job" CTA
4. 5-step job posting wizard (auto-save each step)
5. Job published → share link
6. Applications arrive → scannable card list
7. Shortlist favorites (does not notify builder)
8. Open application detail → full cover letter + builder profile
9. "Accept this builder" → high-consequence confirmation modal (1.5s delay on confirm button)
10. Job moves to "in progress" → milestone tracker
11. Builder submits milestone → client reviews delivery
12. "Approve and release payment" → funds released via Stripe
13. Immediately after approval → scan upsell: "Inspect your ship before sailing?"
14. Select scan tier → pirate crew shown → pay (one-click, payment on file)
15. Cooling-off consent checkbox (legal requirement)
16. Scan runs → "Your crew is inspecting the hull..."
17. Report ready → pirate-voiced findings with letter grades
18. Job completed → leave review (14-day window)

### Builder Journey: Sign Up → KYC → Apply → Deliver → Get Paid

1. Builder signs up → email verification
2. Profile setup (headline, skills, portfolio)
3. KYC onboarding (5-step wizard with trust signals)
4. KYC submitted → "Being reviewed" (browse jobs while waiting)
5. KYC approved → can apply to jobs
6. Job discovery → skills-filtered default view
7. Apply (cover letter + own price + timeline)
8. If accepted → project view with milestones
9. Build → submit milestone (describe + upload files)
10. Client approves → payment released (Stripe payout schedule)
11. Optionally: builder can buy a standalone scan for their own code too

### Scan Purchase Flow (Standalone)

1. Builder goes to Scan Packages page
2. Sees 3 tiers with pirate crew for each
3. Selects tier → pirate character cards highlight active crew
4. Submit code (repo URL or file upload)
5. Cooling-off consent
6. Payment
7. "Your crew is inspecting the hull..."
8. Report delivered with pirate-voiced findings

---

## Critical UX Decisions (Already Resolved)

| Decision | Answer |
|----------|--------|
| Single-role vs dual-role accounts | Dual dashboard with context switcher in nav: "Viewing as: Client [switch]" |
| Milestone definition | Single-payment default. Post-acceptance, builder proposes milestone split, client approves |
| Budget required? | Yes, but "Open to proposals" is a valid answer |
| Application revisions | Builder can edit until shortlisted, then locks |
| Stripe Connect timing | Prompt at first job acceptance (motivated moment), not at KYC |
| Mobile bottom nav (builder) | Dashboard / Discover / My Work / Earnings |
| Mobile bottom nav (client) | Dashboard / Post Job / My Jobs / Scans |
| KYC verification design | Timeline-agnostic waiting screen (works for manual now, automated later) |
| Zero scan findings | Green delight moment, "No critical issues found" — never an empty list |

---

## Category System

9 job categories displayed as a visual card grid (not dropdown). Each card: icon + label + active job count.

Suggested categories:
1. Web App
2. Mobile App
3. Landing Page
4. E-commerce
5. API / Backend
6. AI / ML
7. Design to Code
8. Bug Fix / Maintenance
9. Other

---

## Component Architecture

### Foundation
Button (primary/secondary/destructive/ghost/loading/disabled), Input, Textarea, Select, Checkbox, Radio, Card Radio, Tag Input, File Upload (dropzone + button), Form Field Wrapper, Modal (with focus trap), Toast, Badge, Avatar (with verification overlay), Skeleton loaders

### Navigation
Top Nav (public/client/builder/admin variants), Mobile Bottom Nav, Breadcrumb, Step Indicator, Tab Bar, Notification Panel (slide-in)

### Job & Application
Job Card, Category Card (selectable), Application Card, Builder Card, Milestone Tracker, Milestone Card (pending/submitted/approved/disputed/paid)

### Scan (Pirate-Themed)
Pirate Character Card, Scan Tier Card (with crew preview), Health Score Display (letter grade), Dimension Score Row, Finding Card (with pirate voice), Scan Status Indicator, Report Header (with pirate avatars)

### Trust & Social
Verification Badge (tax/F-skatt/Stripe/top-rated), Star Rating (display + input), Review Card, Trust Signal Row

### Dashboard
Action Required Card, Project Status Card, Notification Item, Earnings Summary, Stats Chip

---

## Accessibility Requirements (WCAG 2.1 AA — Legally Required)

- All interactive elements keyboard-navigable (tab order = visual order)
- Skip navigation link on every page
- 3px focus rings (consistent, high contrast)
- All images/icons have alt text or aria-label
- ARIA live regions for dynamic updates (errors: assertive, success: polite)
- Color never the only indicator (always paired with text/icon)
- 4.5:1 contrast ratio for text, 3:1 for large text and interactive elements
- All animations respect `prefers-reduced-motion: reduce`
- Form fields: proper labels (not placeholder-as-label), error messages via aria-describedby
- Skeleton loading states instead of spinners for page loads

---

## Technical Stack

- **Framework:** Next.js 15 (App Router, Server Components)
- **Styling:** Tailwind CSS with custom design tokens
- **Component Library:** shadcn/ui as foundation, heavily customized to match pirate theme
- **Icons:** Lucide (defaults) + custom pirate SVG icon set
- **Animation:** Framer Motion (with reduced-motion support)
- **Backend:** Supabase (Auth, PostgreSQL, Storage, Realtime)
- **Payments:** Stripe Connect (Express) — Stripe's hosted onboarding
- **Hosting:** Vercel
- **SEO:** SSR for public pages (job browse, builder profiles), structured data for Google for Jobs

### Project Structure (suggested)
```
src/
  app/
    (public)/          -- landing, job browse, builder browse, scan packages, legal pages
    (auth)/            -- sign up, sign in, password reset, email verification
    (client)/          -- client dashboard, post job, my jobs, applications, messages, settings
    (builder)/         -- builder dashboard, profile setup, KYC, job discovery, applications, earnings
    (admin)/           -- admin dashboard, verification queue, reports, disputes
    (scan)/            -- scan purchase flow, report viewer
  components/
    ui/                -- foundation components (button, input, modal, etc.)
    navigation/        -- top nav, bottom nav, breadcrumb
    job/               -- job card, category card, application card
    scan/              -- pirate character card, scan tier card, finding card, report viewer
    builder/           -- builder card, milestone tracker, KYC steps
    dashboard/         -- action cards, project cards, earnings
    trust/             -- badges, ratings, reviews
  lib/
    supabase/          -- client, server, middleware
    stripe/            -- payment helpers
    utils/             -- formatting, validation
  styles/
    tokens.css         -- design tokens (colors, spacing, typography)
    pirate.css         -- pirate-specific customizations
```

---

## Performance Budget

| Metric | Target |
|--------|--------|
| LCP | < 2.0s |
| CLS | < 0.1 |
| FID | < 100ms |
| Initial JS bundle | < 200KB |
| Total page weight | < 1MB |

Use SVG for pirate avatars and icons. WebP with lazy loading for hero/background images. Code-split aggressively per route group.

---

## What to Build First (Priority Order)

1. **Design system + component library** — tokens, colors, typography, all foundation components with the pirate-themed customization
2. **Layout + navigation** — top nav (with role switcher), mobile bottom nav, public layout, authenticated layout
3. **Landing page** — hero, value prop, featured jobs, scan preview, how-it-works
4. **Auth flow** — sign up (role selection), sign in, email verification, password reset
5. **Job browse + detail (public)** — SSR, filterable, searchable
6. **Client flow** — dashboard, post job wizard, application review, milestone tracker
7. **Builder flow** — dashboard, profile setup, KYC wizard, job discovery, apply
8. **Scan flow** — pirate character selection, purchase, code submission, report viewer
9. **Messaging** — per-job threads
10. **Admin** — last priority, functional over beautiful

---

## Important Notes

- This is a **real product** being built for production, not a demo. Every page needs proper loading states, error states, empty states, and accessibility.
- The backend (Supabase) is being built in parallel. For now, mock API responses that match the data model. The integration will happen later.
- **Mobile-first design.** Design for phones first, then expand to desktop. A 55-year-old electrician should be able to use this.
- The pirate theme should make people **smile and remember the product**, not cringe. If a design element feels corny or forced, tone it down. The substance (clean UI, clear flows, fast performance) always wins over the style.
- Use real-looking placeholder content, not "Lorem ipsum." Use realistic Swedish names, realistic job titles, realistic scan findings.
