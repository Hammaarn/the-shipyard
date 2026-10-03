# The Shipyard — Product Blueprint

> A fully developed marketplace where clients post jobs and builders apply.
> Think Blocket for vibe-coding services, with AI-powered quality scans as the moat.
> No shortcuts. Every feature complete. Every edge case handled.

---

## Core Model (Blocket/Tradera Inspired)

Blocket's genius is simplicity: post → browse → contact → transact.
The Shipyard follows the same pattern but for services:

**Post → Browse → Apply → Accept → Deliver → Pay → (Scan) → Review**

Like Tradera (not Blocket), we handle payment. Like Blocket (not Tradera), no auctions — fixed pricing set by the builder.

---

## Phase 0: Legal & Regulatory Foundation (DONE)
> *Characters deployed: Swedish Legal, Marketplace Compliance Officer, Cynic*

### Direction Established
- Stripe Connect Express — only payment path (PSD2)
- Scanner = client's tool, never freelancer quality gate (Platform Work Directive)
- Builder autonomy: own prices, own schedule, own tools (LAS + EU directive)
- DAC7 KYC mandatory at builder onboarding
- F-skatt verification for Swedish builders
- DSA: trader traceability, notice-and-action, complaint handling
- GDPR: DPO recommended, DPIA before scanner launch, consent flows mapped
- Consumer cooling-off on scan packages (Distansavtalslagen)
- VAT: 25% domestic, reverse charge EU B2B, OSS for EU B2C

### Deliverables
- [x] Legal analysis document
- [x] Compliance architecture document
- [x] Architecture-locking decisions documented
- [x] Phase plan established

---

## Phase 1: Core Engine (Backend)
> *Characters to deploy: Backend Architect, Supabase Architect, Peak Architect, Pessimist*
> *Post-build: Elliot Alderson (security), Paragraf-Ryttaren (legal code audit)*

### Direction
Build the bones. Every table, every API route, every business rule. No frontend.
Like building Blocket's backend before anyone sees a webpage.

### User Journeys (API-level, no UI)

**Client Journey:**
1. Sign up (role: client) → accept ToS + privacy policy (consent recorded)
2. Create profile (display name, company name if business, country)
3. Post a job (title, description, category, budget, skills, deadline)
4. Browse incoming applications
5. Shortlist / reject applications
6. Accept one application → job moves to "in_progress"
7. Mark job as completed (triggers payment in Phase 2)

**Builder Journey:**
1. Sign up (role: builder) → accept ToS + privacy policy
2. Create builder profile (headline, skills, portfolio, rate range)
3. Submit tax profile (KYC: legal name, address, TIN, F-skatt) → encrypted storage
4. Await verification (manual in Phase 1, automated later)
5. Once verified → browse open jobs
6. Apply to job (cover letter, proposed price, timeline) — builder sets own price
7. If accepted → deliver work (out of platform in Phase 1, in-platform messaging in Phase 2)
8. Job marked complete by client

### Data Model
- profiles, builder_profiles, builder_tax_profiles
- jobs, applications
- user_consents, content_reports, content_report_decisions
- audit_log (append-only)

### Business Rules
- No tax profile = no applying (DAC7 hard gate)
- Builder sets own price (legal requirement)
- One application per builder per job
- Job status is a one-way state machine
- Every state change → audit log
- Consent required at signup (ToS + privacy = mandatory, marketing = opt-in)

### API Surface
- Auth: signup, signin, signout, me
- Profiles: CRUD, builder profile, tax profile
- Jobs: CRUD, list with filters, my jobs
- Applications: apply, list per job, update status, accept, withdraw, my applications
- Reports: file report, my reports
- Consent: record, view, withdraw
- Admin: audit log query

### What Phase 1 Does NOT Include
- No payments (Phase 2)
- No messaging (Phase 2)
- No email notifications (Phase 2)
- No reviews/ratings (Phase 2)
- No search beyond basic filters (Phase 2)
- No scan packages (Phase 3)
- No frontend (Phase 5)

### Definition of Done
- All tables in Supabase with RLS
- All API routes returning correct responses
- Auth flow works end-to-end
- KYC flow: submit → encrypted storage → status check
- Job lifecycle: create → open → apply → accept → in_progress → complete
- Audit log captures everything
- Character panel: spec review + post-build security audit

---

## Phase 2: Payment, Communication & Trust
> *Characters to deploy: Backend Architect, Security Auditor, Elliot Alderson (payment security)*
> *Post-build: Truman Burbank (are metrics real?), Nadia Vasquez (execution audit)*

### Direction
Money flows. People talk. Trust is built. This is where the marketplace becomes real.
Like Tradera adding Swish/card payments and the review system that makes people trust strangers.

### Payment Flow (Stripe Connect Express)
1. Builder onboards to Stripe Connect during KYC (after tax profile verified)
2. Client posts job → builder applies with price → client accepts
3. Client pays upfront (funds held by Stripe, NOT by us)
4. **Milestone system:**
   - Simple jobs: single payment on completion
   - Complex jobs: client defines milestones with amounts at job creation
   - Each milestone: client approves → Stripe releases funds to builder minus commission
5. Commission applied at payout (configurable %, start at 10%)
6. Builder receives payout to their Stripe Connect account → their bank

### Milestone State Machine
```
milestone: created → funded (client paid) → submitted (builder delivers) → approved (client accepts) → paid (funds released)
                                           → disputed (either party disputes)
```

### Dispute Resolution
1. Either party opens dispute within 7 days of milestone submission
2. Platform mediates (admin reviews evidence)
3. Resolution options: release to builder, refund to client, partial split
4. Funds held by Stripe during dispute (max 30 days)
5. Unresolved after 30 days → inform about ARN (Allmänna reklamationsnämnden)
6. Every dispute action → audit log

### In-Platform Messaging
- Thread per job (client + accepted builder)
- Pre-acceptance: limited messaging (prevent off-platform deals early on)
- Post-acceptance: full messaging thread
- File attachments (deliverables)
- Message history retained for disputes
- No real-time needed at launch (polling or Supabase Realtime later)

### Email Notifications
- Application received (to client)
- Application accepted/rejected (to builder)
- Milestone submitted (to client)
- Milestone approved / payment released (to builder)
- Dispute opened (to both parties)
- Job completed (to both parties)
- Transactional only — no marketing without consent

### Review & Rating System
- After job completion, both parties can review
- Builder reviews client (communication, clarity, payment speed)
- Client reviews builder (quality, speed, communication)
- 1-5 stars + text review
- Reviews are public, immutable once posted
- 14-day window to leave review after job completion
- Response option (reviewed party can respond once)

### Enhanced Search & Discovery
- Full-text search on job titles + descriptions
- Filter: category, budget range, skills, deadline, status
- Sort: newest, budget (high/low), deadline
- Builder search: skills, rating, availability, rate range
- "Similar jobs" suggestions (simple: same category + skills overlap)

### DAC7 Quarterly Aggregation
- Automated per-builder: total consideration, transaction count, fees withheld
- Dashboard for admin: reportable vs non-reportable builders (30 tx / EUR 2000 threshold)
- Quarterly snapshot saved to dac7_quarterly_aggregations table

### Data Model Additions
- milestones (job_id, amount, status, description, order)
- transactions (milestone_id, stripe_payment_intent_id, amount, commission, status)
- messages (thread_id, sender_id, content, attachments, created_at)
- message_threads (job_id, client_id, builder_id)
- reviews (job_id, reviewer_id, reviewee_id, rating, text, response)
- dac7_quarterly_aggregations (builder_id, year, quarter, totals)
- builder_stripe_profiles (builder_id, stripe_account_id, onboarding_status)

### What Phase 2 Does NOT Include
- No scan packages (Phase 3)
- No automated F-skatt re-verification (Phase 4)
- No DAC7 XML report generation (Phase 4)
- No frontend (Phase 5)

### Definition of Done
- Stripe Connect onboarding works for builders
- Client can fund a job/milestone
- Builder receives payout after client approves
- Commission correctly deducted
- Dispute flow works: open → review → resolve
- Messaging works: per-job threads, file attachments
- Reviews: both parties can review after completion
- Search: text search + filters on jobs and builders
- Email notifications sent for all key events
- DAC7 quarterly numbers aggregating correctly
- Character panel: payment security audit + metrics reality check

---

## Phase 3: The Moat — Scan Packages
> *Characters to deploy: Ian Malcolm (should this exist as designed?), Peak Architect (ceiling check)*
> *Post-build: Architect Critic (structural review), Elliot Alderson (scan security)*

### Direction
This is where we differentiate from every other marketplace. The character-powered scan
is something nobody else has. This is the real product.

**Critical framing**: Scanner is a CLIENT product. Client buys it to verify what they're getting.
NOT a platform quality gate on builders. This distinction is legally load-bearing.

### Scan Products

**Tier 1: Quick Scan ($49 / 490 SEK)**
- 2-3 characters scan the code
- Focus: obvious issues, security basics, code structure
- Turnaround: 1 hour
- Characters: Architect Critic + Elliot Alderson

**Tier 2: Deep Scan ($149 / 1490 SEK)**
- 5-6 characters, full multi-perspective audit
- Focus: security, architecture, maintainability, performance, edge cases
- Turnaround: 4 hours
- Characters: Full panel (Architect, Elliot, Peak Architect, Pessimist, Inspector, Ignatov)

**Tier 3: Ship Certification ($299 / 2990 SEK)**
- Everything in Deep Scan + remediation guidance + re-scan after fixes
- "Shipyard Certified" badge on the completed job
- Turnaround: 24 hours (initial) + re-scan within 7 days
- Characters: Full panel + Paragraf-Ryttaren (compliance) + Speed Freak (performance)

**Subscription: Shipyard Shield ($99/mo / 990 SEK/mo)**
- 3 Quick Scans per month
- 1 Deep Scan per month
- Priority turnaround
- For repeat clients who hire regularly

### Scan Flow
1. Client purchases scan (standalone or at job completion upsell moment)
2. **Cooling-off consent**: "By starting the scan, you waive your 14-day withdrawal right" (Distansavtalslagen — checkbox + confirm)
3. Client submits code (repo URL via GitHub/GitLab integration, or file upload)
4. **PII auto-detection**: scan uploaded code for emails, personnummer patterns, API keys → warn before processing
5. Character agents dispatched (orchestrated, not manual)
6. Each character produces structured findings (severity, location, description, recommendation)
7. Findings merged into unified report with deduplication
8. Report delivered to client (in-platform + PDF export)
9. Source code deleted within 30 days of scan delivery
10. Scan results retained for duration of client account + 90 days

### Report Structure
```
THE SHIPYARD — SCAN REPORT
Job: [job title] (if linked to a job)
Scan type: Quick / Deep / Ship Certification
Date: [timestamp]
Code: [repo name or uploaded files]

EXECUTIVE SUMMARY
- Overall health score (A-F)
- Critical findings: [count]
- Warning findings: [count]
- Info findings: [count]

FINDINGS (grouped by severity)
For each finding:
  - Severity: Critical / Warning / Info
  - Category: Security / Architecture / Performance / Maintainability / Compliance
  - Location: file:line
  - Character: [which character found it]
  - Description: [what's wrong]
  - Impact: [what could happen]
  - Recommendation: [how to fix]

METHODOLOGY
- Characters used and their perspective
- Scan coverage summary
- Limitations disclaimer (legally required)

[For Ship Certification only:]
REMEDIATION CHECKLIST
- [ ] Fix 1...
- [ ] Fix 2...
RE-SCAN STATUS: Pending / Passed / Failed
```

### The Upsell Moment (Key Revenue Driver)
When a client marks a job as "completed" (Phase 2 milestone approved):
- Prompt: "Your builder just delivered. Want to verify the code quality before final sign-off?"
- One-click scan purchase (payment method already on file from job payment)
- Results before the builder gets their final payout (but DOES NOT block payout — this is crucial for legal compliance)
- This is where most scan revenue will come from — the natural buying moment

### Standalone Scan (Non-Marketplace)
- Accessible without posting a job
- Client uploads code directly
- Same tiers, same flow
- Opens revenue to people who hire builders elsewhere (Fiverr, Upwork, direct)
- Eventually: public API for scan-as-a-service

### Scan Data Model
```
scan_packages (id, name, tier, price_cents, currency, character_config JSONB)
scan_orders (id, client_id, job_id nullable, package_id, status, 
             withdrawal_consent_at, payment_intent_id,
             code_source_type, code_source_url, code_received_at,
             scan_started_at, scan_completed_at, 
             code_deleted_at, results_retention_until)
scan_findings (id, scan_order_id, character_name, severity, category,
               file_path, line_number, title, description, impact, 
               recommendation, deduplicated_into nullable)
scan_reports (id, scan_order_id, health_score, summary JSONB,
              critical_count, warning_count, info_count,
              pdf_url, generated_at)
scan_subscriptions (id, client_id, package_tier, stripe_subscription_id,
                    scans_remaining JSONB, current_period_start, current_period_end)
```

### Marketing Language (Legally Safe)
- YES: "AI-powered code analysis", "Multi-perspective security review", "Automated code quality assessment"
- NO: "Guaranteed secure", "Finds all vulnerabilities", "Certified secure code", "Comprehensive security audit"
- Required disclaimer: "Scan results reflect automated analysis at the time of scanning. A clean report does not guarantee absence of all issues."

### What Phase 3 Does NOT Include
- No automated remediation (future)
- No public API (future)
- No CI/CD integration (future — GitHub Action that auto-scans PRs)
- No builder-facing scans (legally prohibited framing)
- No frontend (Phase 5)

### Definition of Done
- All scan tiers purchasable via API
- Character orchestration dispatches correct characters per tier
- Findings collected, deduplicated, merged into report
- Report viewable via API + PDF generation
- Cooling-off consent flow working
- PII detection warns before processing
- Code auto-deletion scheduled (30-day lifecycle)
- Upsell prompt at job completion wired
- Standalone scan flow works without a job
- Subscription management via Stripe
- Character panel: premise check + structural review

---

## Phase 4: Compliance Hardening & Automation
> *Characters to deploy: Paragraf-Ryttaren (regulation audit), Truman Burbank (metric reality check), Nadia Vasquez (execution verification)*
> *Post-build: Compliance Officer (full compliance walkthrough), Swedish Legal (final legal review)*

### Direction
Everything manual becomes automated. Everything required becomes provable.
This is the "sleep soundly" phase — when Skatteverket asks, we have answers.

### DAC7 Annual Reporting
- XML generation per Skatteverket's DAC7 schema
- Pre-generation validation: all reportable builders have verified TINs
- Admin review dashboard before submission
- Submission tracking (draft → submitted → acknowledged)
- Builder notification: "Your data has been reported to Skatteverket"
- Due: January 31 each year
- Retention: 5 years after last reporting period

### F-skatt Automated Verification
- Quarterly cron job: re-verify all Swedish builders' F-skatt status
- Uses Skatteverket's public API/registry
- If F-skatt revoked: suspend builder's ability to accept new jobs
- Notification to builder: "Your F-skatt status has changed"
- Admin alert for manual review
- Audit log entry for every check

### GDPR Self-Service (DSAR)
- **Data export**: User clicks "Download my data" → generates JSON/ZIP of all their data
  - Profile, jobs, applications, messages, reviews, consent records
  - Builder: includes tax profile (redacted TIN, shown as "***verified***")
  - Excludes: audit logs (security), aggregated analytics
  - Delivery: secure download link (expires 48h)
- **Account deletion**: User requests deletion → soft delete immediately → background job checks retention obligations → hard delete what's allowed → retain what law requires → notification of what was retained and why
  - Builder deletion: tax data retained 5 years (DAC7), transaction records 7 years (Bokföringslagen)
  - Client deletion: transaction records retained, scan code already deleted, scan results deleted after 90 days
- **Consent management dashboard**: View all consents, withdraw any, see history

### Data Retention Automation
- Scheduled cron jobs:
  - Delete scan source code older than 30 days
  - Delete scan results 90 days after client account deletion
  - Anonymize transaction records after 7 years
  - Purge expired DAC7 data after 5 years
  - Clear server logs after 12 months
- Every deletion → audit log entry with what was deleted and legal basis

### DSA Transparency Reporting
- Automated report generation (if/when exceeding small enterprise threshold):
  - Content reports received, decisions made, average response time
  - Appeals processed
  - Authority orders received
  - Published publicly on platform

### Cookie Consent (ePrivacy / LEK)
- Granular consent banner: "Necessary only" / "Accept analytics" / "Accept all"
- Equal prominence for reject and accept
- No dark patterns
- Re-consent annually
- Consent records stored

### DPIA Documentation
- Formal Data Protection Impact Assessment for:
  - AI scanning feature (innovative technology processing)
  - Builder rating/ranking system (systematic evaluation of individuals)
  - Builder KYC verification flow
- Document: risks identified, mitigations implemented, residual risk assessment
- Review: annually or when processing changes

### Admin Dashboard (Backend)
- Builder verification queue (pending KYC reviews)
- Content report queue (DSA notice-and-action)
- Dispute management
- DAC7 reporting status
- F-skatt verification log
- Audit log viewer with filters
- DSAR request tracker
- Platform metrics (not vanity — operational: response times, queue depths)

### What Phase 4 Does NOT Include
- No public-facing changes (Phase 5 handles frontend)
- No new features — this is purely hardening existing features
- No marketing tools (future)

### Definition of Done
- DAC7 XML generates correctly with test data
- F-skatt cron runs and correctly flags revoked statuses
- DSAR export produces complete, accurate data package
- Deletion pipeline correctly retains legally required data and deletes the rest
- Cookie consent banner works with granular options
- DPIA written and filed
- Admin dashboard shows all operational queues
- Character panel: regulation audit + reality check on all automated systems

---

## Phase 5: Frontend & Design
> *Characters to deploy: Ash Thorp (creative direction), Elitist (design critique), Dad Critic (usability)*
> *Post-build: Speed Freak (performance), Closer (copy/conversion), Redditor (trust signals)*

### Direction
Design last — but design RIGHT. 3 creative directions before committing.
The product already works. Now make it feel like a place builders want to be.

### Design Principles (Blocket/Tradera Lessons)
1. **Clarity over cleverness** — Blocket's power is that a 55-year-old electrician can use it. The Shipyard must be equally clear.
2. **Trust through transparency** — Tradera shows seller ratings, verification badges, transaction count. Every trust signal visible.
3. **The listing is king** — Job listings must be scannable in 2 seconds: title, budget, skills, deadline, client rating.
4. **Mobile-first** — Most marketplace browsing happens on phones. Design for thumb, not mouse.
5. **Speed is design** — LCP under 2 seconds. No layout shift. Instant interactions.

### Creative Direction Process
1. Research: analyze 10 marketplace competitors (Blocket, Tradera, Fiverr, Upwork, Toptal, Codeable, Gun.io, Contra, Arc.dev, Catalant)
2. Moodboarding: 3 distinct aesthetic directions
3. Character panel review of each direction
4. Erik picks one → refine → build

### Page Map

**Public Pages (no auth):**
- Landing page — value prop, how it works, featured jobs, trust signals
- Job browse — filterable list, search, category navigation
- Job detail — full description, client info, apply CTA (requires auth)
- Builder browse — searchable builder directory
- Builder profile — portfolio, skills, reviews, availability
- Scan packages — standalone scan product page
- About / How it works
- Legal pages: ToS, Privacy Policy, Cookie Policy
- Blog/content (future — SEO play)

**Client Pages (auth required):**
- Dashboard — my posted jobs, active projects, notifications
- Post a job — multi-step form (title → description → category → budget → skills → deadline → review → publish)
- Job management — applications received, shortlist, accept, milestones
- Messages — per-job threads with builder
- Payment history — invoices, commission breakdown
- Scan purchase — buy scan for completed job or standalone
- Scan results — view report, download PDF
- Settings — profile, company info, notification preferences, consent management
- Data export / account deletion

**Builder Pages (auth required):**
- Dashboard — available jobs matching my skills, active projects, earnings
- Job discovery — smart browse with "jobs for you" based on skills
- Application management — my applications, their status
- Messages — per-job threads with client
- Earnings — payment history, upcoming payouts, tax summary
- KYC onboarding — tax profile, verification status, Stripe Connect setup
- Reviews — reviews I've received, reviews I've left
- Settings — profile, portfolio, rate card, availability, notification prefs
- Data export / account deletion

**Admin Pages:**
- Dashboard — operational metrics, queue depths
- Builder verification queue
- Content report queue
- Dispute management
- DAC7 reporting
- Audit log viewer

### Component Architecture
- Design system: consistent tokens (colors, spacing, typography, shadows)
- Component library: buttons, forms, cards, modals, tables, badges, notifications
- Job card component (reused everywhere: browse, dashboard, search results)
- Builder card component (browse, search, client's application view)
- Application card component (client reviews applications)
- Milestone tracker component (visual progress for both parties)
- Scan report viewer component (interactive findings browser)
- Message thread component
- Review component (star rating + text)
- Verification badge system (tax verified, F-skatt, Stripe connected, top-rated)

### SEO Strategy
- SSR for all public pages (job listings, builder profiles)
- Structured data (JSON-LD) for job postings (Google for Jobs schema)
- Meta tags, Open Graph, Twitter cards
- Sitemap generation
- Category landing pages for long-tail SEO ("hire vibe-coder for landing page")

### Accessibility (WCAG 2.1 AA — legally required since June 2025)
- Keyboard navigation for all interactive elements
- Screen reader labels on all form fields and buttons
- Color contrast ratios meeting AA standard
- Focus indicators visible
- Alt text on all images
- Skip navigation links
- Error messages associated with form fields
- Tested with axe-core in CI

### Performance Targets
- LCP < 2.0s (mobile 4G)
- CLS < 0.1
- FID < 100ms
- Bundle size < 200KB initial JS
- Image optimization (WebP, lazy loading, responsive srcset)
- Edge caching for public pages (Vercel Edge)

### Email Templates
- Welcome (signup)
- Email verification
- Application received / accepted / rejected
- Milestone submitted / approved / paid
- Dispute opened / resolved
- Review received
- Scan results ready
- F-skatt status change
- DAC7 annual report notification
- Account deletion confirmation

### What Phase 5 Does NOT Include
- No native mobile app (future — PWA first)
- No real-time chat (websocket messaging is future, polling for now)
- No AI job matching (future — recommendation engine)
- No builder portfolio builder tool (future)
- No public API documentation (future)

### Definition of Done
- All pages implemented and responsive
- Design system documented
- All user journeys walkable end-to-end in browser
- Accessibility audit passes (axe-core)
- Performance targets met (Lighthouse 90+)
- SEO: structured data, sitemap, meta tags
- All email templates working
- Character panel: design critique + usability test + performance audit + copy review

---

## Cross-Phase Architecture Decisions

### Tech Stack (Locked)
| Layer | Choice | Rationale |
|-------|--------|-----------|
| Framework | Next.js 15 (App Router) | SSR + API routes + same stack as Faver |
| Language | TypeScript (strict) | Type safety for compliance-critical code |
| Database | Supabase (PostgreSQL) | Auth + RLS + Realtime + Familiar |
| Payments | Stripe Connect Express | Legally required (PSD2) |
| Hosting | Vercel | Edge caching, easy deploys, Next.js native |
| Email | Resend or Postmark | Transactional email, EU-friendly |
| File Storage | Supabase Storage | Code uploads, scan reports, attachments |
| AI Inference | Anthropic Claude API | Our character agents run on Claude |
| Monitoring | Vercel Analytics + Sentry | Errors + performance |
| CI/CD | GitHub Actions | Tests + lint + deploy |

### Environment Strategy
- `local` — development (Supabase local, Stripe test mode)
- `staging` — pre-production (Supabase staging project, Stripe test mode)
- `production` — live (Supabase prod, Stripe live mode)

### Repository Structure
```
the-shipyard/
├── CLAUDE.md
├── plans/
│   ├── product-blueprint.md        (this file)
│   ├── phase-1-spec.md             (detailed Phase 1)
│   ├── phase-2-spec.md             (when ready)
│   ├── phase-3-spec.md
│   ├── phase-4-spec.md
│   └── phase-5-spec.md
├── docs/
│   ├── legal-analysis.md           (Swedish Legal agent output)
│   ├── compliance-architecture.md  (Compliance Officer output)
│   ├── business-analysis.md        (Cynic output)
│   └── character-reviews/          (per-phase character review outputs)
├── src/
│   ├── app/
│   │   ├── api/                    (API routes)
│   │   ├── (public)/               (public pages - Phase 5)
│   │   ├── (client)/               (client pages - Phase 5)
│   │   ├── (builder)/              (builder pages - Phase 5)
│   │   └── (admin)/                (admin pages - Phase 5)
│   ├── lib/
│   │   ├── supabase/               (client, server, middleware, types)
│   │   ├── stripe/                 (Connect helpers)
│   │   ├── scanner/                (character orchestration)
│   │   ├── dac7/                   (reporting logic)
│   │   ├── audit/                  (audit log helpers)
│   │   └── email/                  (notification templates)
│   ├── components/                 (Phase 5)
│   └── types/                      (shared TypeScript types)
├── supabase/
│   ├── migrations/                 (sequential SQL migrations)
│   ├── seed.sql                    (test data)
│   └── config.toml
├── tests/
│   ├── api/                        (API route tests)
│   ├── lib/                        (unit tests)
│   └── e2e/                        (Phase 5)
├── .env.example
├── .env.local                      (gitignored)
├── package.json
├── tsconfig.json
└── next.config.ts
```

### Character Review Schedule (Full Project)

| Phase | Pre-Build Review | Post-Build Review |
|-------|-----------------|-------------------|
| 0 | Swedish Legal, Compliance Officer, Cynic | — (done) |
| 1 | Backend Architect, Supabase Architect, Peak Architect, Pessimist | Elliot Alderson, Paragraf-Ryttaren |
| 2 | Backend Architect, Security Auditor, Elliot Alderson | Truman Burbank, Nadia Vasquez |
| 3 | Ian Malcolm, Peak Architect | Architect Critic, Elliot Alderson |
| 4 | Paragraf-Ryttaren, Compliance Officer, Truman Burbank | Swedish Legal (final review) |
| 5 | Ash Thorp, Elitist, Dad Critic | Speed Freak, Closer, Redditor |

### Risk Registry

| Risk | Phase | Likelihood | Impact | Mitigation |
|------|-------|-----------|--------|------------|
| Freelancer misclassification | All | Medium | Critical | Builder autonomy by design |
| Payment license violation | 2 | Low | Critical | Stripe Connect only |
| DAC7 reporting failure | 4 | Medium | High | Automated + admin review |
| Scan product no demand | 3 | Medium | High | Validate with beta users during Phase 2 |
| Chicken-and-egg cold start | 5 (launch) | High | High | Seed builders first, launch in one niche |
| Data breach (tax IDs) | All | Low | Critical | Column-level encryption, access audit |
| Character scan IP copied | 3+ | Medium | Medium | Network effects + brand trust + depth moat |
| Scope creep | All | High | Medium | Phase gates + character reviews |

### Launch Strategy (Post Phase 5)
1. **Niche launch**: Landing pages + MVPs only (one category, own it)
2. **Seed builders**: Invite 50 vibe-coders from Twitter/Discord communities
3. **Seed jobs**: Post 10-20 real jobs (friends, network, paid if needed)
4. **Scan beta**: Offer free scans to first 100 completed jobs (validate demand)
5. **Content play**: "Shipyard Scan Report" shared publicly as marketing (with client consent)
6. **Expand categories**: Add more job types as demand proves each one

---

## Timeline Estimate (No Dates — Milestone-Based)

| Phase | Scope | Gate |
|-------|-------|------|
| Phase 0 | Legal/compliance analysis | Decisions locked ✅ |
| Phase 1 | Core engine (backend) | All API routes tested, character review passed |
| Phase 2 | Payments + communication + trust | Stripe flow works, messages work, reviews work |
| Phase 3 | Scan packages | Scans execute, reports generate, payments work |
| Phase 4 | Compliance automation | DAC7 generates, DSAR works, retention automated |
| Phase 5 | Frontend + design | All journeys walkable, Lighthouse 90+, accessibility passed |
| Launch | Niche launch | 50 builders, 20 jobs, scan beta |
