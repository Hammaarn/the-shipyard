# The Shipyard

VibeCoder marketplace + AI character scan packages.
Operated by Helios Apps AB (Sweden).

## Stack
- Next.js 15 (App Router) + TypeScript strict
- Supabase (PostgreSQL + Auth + RLS + Realtime)
- Stripe Connect Express (Phase 2)
- Vercel (deploy when frontend ready)
- Encryption: Application-level AES-256-GCM (key in Vercel env)

## Phase Status
- Phase 0: Legal/Compliance analysis — DONE (Session #104)
- Phase 1: Core Engine (backend) — SPECCED + PANEL REVIEWED, ready to build
- Phase 2: Payments, Communication & Trust — direction set, spec not written
- Phase 3: Scan Packages (the moat) — direction set, spec not written
- Phase 4: Compliance Hardening — direction set, spec not written
- Phase 5: Frontend & Design — direction set, spec not written

## Legal Constraints (Non-Negotiable)
1. Stripe Connect only — never touch funds directly (PSD2)
2. Scanner = client product, NOT freelancer quality gate (Platform Work Directive)
3. Builders set own prices, schedule, tools (LAS + EU directive)
4. DAC7 KYC at onboarding — no tax ID = no marketplace access
5. F-skatt verification for Swedish builders (quarterly re-check)
6. Separate B2B and B2C terms of service
7. ON DELETE RESTRICT, never CASCADE on compliance tables
8. Admin role via app_metadata only (never raw_user_meta_data)

## Roadmap (plans/ folder — numbered)
```
plans/
├── 00-product-blueprint.md          — Full 5-phase roadmap, all decisions
├── 01-core-engine.md                — Phase 1 spec (v2, panel reviewed, 42 findings)
├── 02-payments-communication-trust.md — Phase 2 direction + scope
├── 03-scan-packages.md              — Phase 3 direction + scope
├── 04-compliance-hardening.md       — Phase 4 direction + scope
└── 05-frontend-design.md            — Phase 5 direction + scope
```

## Review Documents (docs/ folder)
```
docs/
└── 01-review-synthesis.md           — Phase 1 panel findings (42 items)
```

## Architecture Conventions
- Every API route: auth check → input validation → one lib/ call → response mapping
- Two Supabase clients: `supabase` (user context, RLS) + `supabaseAdmin` (service role, bypasses RLS)
- Service role ONLY for: audit_log writes, tax encryption, admin ops
- All state transitions via Postgres functions (not application-level checks)
- Typed audit events (types/audit-events.ts)
- Soft deletes (deleted_at), never hard delete in application code
