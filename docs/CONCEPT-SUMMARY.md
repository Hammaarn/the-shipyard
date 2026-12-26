# The Shipyard — Concept Summary (v1 Historical Archive)

> [!NOTE]
> **Evolution Notice:** This document represents the initial v1 commercial concept (Helios Apps AB / Stripe Connect escrow). The project has since evolved into **v2 (OpenSverige Community Matchmaking)** and **v3 (Scandinavian Developer Marketplace & Sailing Fleet)**.
> For the current architecture, see:
> - Root Overview: [`README.md`](../README.md)
> - Operational Guide: [`CLAUDE.md`](../CLAUDE.md)
> - v3 Master Blueprint: [`plans/07-marketplace-sailing-fleet-v3.md`](../plans/07-marketplace-sailing-fleet-v3.md)
> - Session Handoff: [`docs/SESSION-HANDOFF-2026-10-09.md`](./SESSION-HANDOFF-2026-10-09.md)

---

## What Was It (v1 Vision)?

A freelance marketplace for **vibe-coders** (AI-assisted developers). Clients post jobs, verified builders apply, work gets delivered through milestones with secure payments. Think Upwork meets the age of sail.

**Entity:** Helios Apps AB (Sweden)  
**Stack:** Next.js 15, Supabase, Stripe Connect, Vercel  
**URL:** theshipyard.dev (planned)  

---

## The Core Metaphor

Everything maps to a working shipyard harbor:

| Real world | The Shipyard |
|-----------|-------------|
| Ship arrives at harbor | A job request lands on the marketplace |
| Hire crew to build/repair | Client hires freelance builders |
| Ship under construction | Project in progress (milestones) |
| Pirates raid the ship | AI-powered adversarial code scanning |
| Ship survives and sails | Project ships with confidence |

The 3D landing page literally shows this: you're standing on a dock, watching ships arrive, get worked on, and launch.

---

## Two Sides of the Marketplace

### Crew (Builders / Freelancers)
- AI-assisted developers who build software
- Verified through KYC onboarding
- Set their own prices, schedule, and tools
- Earn badges, reviews, and reputation
- Profile with portfolio, skills, scan badges

### Clients
- Post jobs with budgets and deadlines
- Browse verified builders, review applications
- Pay through secure milestones (Stripe Connect)
- Buy pirate raids to stress-test deliveries

---

## The Product Moat: Pirate Raids

This is where the money is and what makes us different.

### The Concept

Before your code ships, you **hire pirates to attack it**. They're adversarial AI-powered code scanners personified as pirate characters. Each one specializes in a different attack vector. They don't inspect your code — they try to **break it**.

This is penetration testing reimagined as a game.

### The 7 Pirates

| Pirate | Attack Vector | Danger Level | What They Do |
|--------|-------------|-------------|-------------|
| **Blackbeard** | Security | CRITICAL (Jolly Roger) | Tries to break in. Auth, injection, secrets, OWASP. THE final boss. |
| **Bartholomew Roberts** | Synthesis | High (Black Flag) | Connects all findings into a coordinated attack narrative. |
| **Mary Read** | Compliance | High (Black Flag) | Finds legal exposure. GDPR, licenses, data handling. |
| **Anne Bonny** | Architecture | Medium (Red Flag) | Finds structural rot. Code structure, patterns, coupling. |
| **Calico Jack** | Performance | Medium (Red Flag) | Finds bottlenecks. Load times, memory, bundle size. |
| **Grace O'Malley** | Accessibility | Low (Grey Flag) | Finds exclusion. WCAG, screen readers, keyboard nav. |
| **Henry Morgan** | Maintainability | Low (Grey Flag) | Finds tech debt. Naming, docs, complexity. |

### Raid Tiers (Pricing)

| Tier | Name | Price | Pirates | Vibe |
|------|------|-------|---------|------|
| **Quick Raid** | Scout Party | $49 | 2 pirates (low danger) | "Let's see what's exposed" |
| **Full Raid** | War Party | $149 | 5 pirates (mixed danger) | "We're coming in hot" |
| **Blackbeard's Raid** | The Black Flag | $299 | All 7 + Blackbeard leads | Full siege. Nothing survives unexamined. |

### The Gamification Loop

1. Builder buys a raid (or client buys it for delivered code)
2. Pirates attack the code — findings delivered as a "Raid Report"
3. Builder fixes vulnerabilities
4. **"Survived Blackbeard's Raid"** badge appears on their profile
5. Clients see the badge = instant trust = more work
6. Builder wants MORE raids = repeat purchases built into identity

Nobody brags about passing a linter. People WILL brag about surviving Blackbeard.

### Why It Works Commercially

- Turns a cost ("ugh, code review") into a status symbol ("I survived the Black Flag")
- Characters are shareable/memorable — people screenshot "Blackbeard found 3 critical vulnerabilities"
- Badges create a flywheel: raids → badges → trust → clients → revenue → more raids
- $49-$299 per raid with near-zero marginal cost (AI-powered scanning)
- Both builders AND clients can purchase (two buyer personas, one product)

---

## Revenue Model

| Stream | How | Margin |
|--------|-----|--------|
| **Commission** | 5-15% on completed jobs | Volume base |
| **Pirate Raids** | $49-$299 per raid | High margin (AI cost only) |
| **Raid Subscriptions** | Monthly raid credits for repeat clients | Recurring revenue |
| **Featured Listings** | Builders pay for visibility | Pure profit |

The real business is raids. Commission is the base; raids are the margin play.

---

## Current State (Session #109)

### Built
- Full Next.js 15 project with 11 routes
- 3D shipyard harbor scene (Three.js / React Three Fiber)
  - Wireframe ocean with scroll-reactive waves
  - Dock POV — standing at the shipyard looking out
  - Multiple ships: moored, arriving, departing
  - Swedish archipelago islands in background
  - Mouse parallax camera movement
- Landing page with product descriptor, trust stats, featured jobs, pirate section, dual CTAs
- Jobs browse page with 12 mock listings, category filters, search, sort
- Builders browse page with 9 Swedish mock builders, skill filters
- Scan packages page (the money page) with raid tiers, all 7 pirates, FAQ
- Sign up with role selection, password strength indicator
- Sign in with eye toggle
- Auth layout with compass watermark
- 404 page with adrift boat illustration
- Sunny maritime design token system
- Full animation/motion system (14 keyframes, spring physics, scroll choreography)

### Not Built Yet (Needs Backend)
- Supabase auth integration
- Database schema (12 tables specced in Phase 1)
- Stripe Connect payment flow
- Actual AI scanning pipeline (the pirate raid engine)
- KYC onboarding flow
- Messaging system
- Admin dashboard
- Legal pages (ToS, Privacy Policy, Cookie Policy)

### Design Team (AI Agents)
5 forged designer character agents that critique and build:
- **Massimo Vignelli** — grid, typography, information architecture
- **Josh W. Comeau** — CSS animation, motion as communication
- **Steve Schoger** — tactical UI polish ("make it look expensive")
- **Bruno Simon** — 3D/WebGL, physics-first interaction
- **Paco Coursey** — minimal component craft, sub-perceptual details

Plus existing agents: Rauno Freiberg (interaction), Tobias van Schneider (brand mood)

---

## Key Legal Decisions (Already Locked)

- Stripe Connect (Express) — we never touch funds (PSD2 compliant)
- Scanner = client product, NOT freelancer quality gate (Platform Work Directive)
- Builders set own prices/schedule/tools (employment misclassification prevention)
- DAC7 KYC at onboarding — no tax ID = no marketplace access
- F-skatt verification for Swedish builders
- Separate B2B (builder) and B2C (consumer client) Terms of Service
- GDPR self-service data export and deletion

---

## The Pitch (One Paragraph)

The Shipyard is a freelance marketplace where AI-assisted developers build software and pirate characters attack it. Clients post jobs, verified builders apply, and before anything ships, you can hire a crew of adversarial AI pirates to raid your code — finding security holes, architectural rot, performance bottlenecks, and compliance gaps before real threats do. Survive Blackbeard's Raid and wear the badge. It's penetration testing as a game, code review as an adventure, and quality assurance that people actually want to buy.
