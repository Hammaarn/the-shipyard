# The Shipyard — Phase 3 Spec: Scan Packages (The Moat)

> STATUS: Expanded spec. Product direction locked. Ready for panel review.
> Depends on: Phase 2 complete (payment flow for scan purchases).
> Pre-build panel: Peak Architect (boundary contract), Pessimist (failure modes)
> Post-build panel: Architect Critic (orchestration), Elliot Alderson (code handling security)

---

## Product Direction (Locked — Session #106)

### Who buys scans: BUILDERS, not clients.

The scan is a **builder safety net** — a multi-expert review before shipping. Builders feel anxious about delivering incomplete or flawed work. We exploit that fear with a product that gives them confidence.

**Conversion psychology:**
- Builder accepts job → builds product → approaches delivery → feels shipping anxiety
- Scan = "Get 5 expert opinions before you ship" → reduces fear → builder pays willingly
- Every new job = new scan opportunity (natural repeat revenue)
- Positive experience → builder uses standalone scans for non-platform work too

**This is NOT a client verification tool** (at least not in Phase 3). Non-builder clients posting jobs won't engage with scans. The client-facing scan product may come later once the builder-facing product proves value.

**Legal framing update:** Scanner = builder tool, voluntarily purchased. NOT a platform-imposed quality gate. Builders choose to scan their own work. This is even safer than the Phase 0 "client product" framing — no quality gatekeeping at all. Platform Work Directive compliant.

### The long game: Marketplace + Builder Tool Insight Machine

Phase 3 establishes scan packages as builder tools. Once builders see value, standalone scanning becomes a product in its own right — available to anyone, not just platform job holders. The Shipyard becomes two things:
1. A marketplace (jobs + commissions)
2. A builder insight machine (scans + subscriptions)

---

## Product Decisions (All Resolved)

| Decision | Answer | Rationale |
|----------|--------|-----------|
| Who buys? | Builders | Shipping anxiety is the conversion trigger |
| Code or document scanning? | Code | Builders scan their own code — no IP leakage to third parties |
| Upsell timing? | Pre-delivery | The "about to ship" moment — highest anxiety, highest conversion |
| Standalone scans? | Yes, in Phase 3 | Builders scan side projects too. Nullable `job_id` on scan_orders |
| Subscription? | Deferred | Per-scan pricing only in Phase 3. Subscription if demand proves out |
| Naming? | "Shipyard Scan Pass" not "Ship Certification" | Scan implies assessment, certification implies compliance (legal risk) |

---

## Scan Tiers

| Tier | Price | Characters | Turnaround | Use Case |
|------|-------|------------|------------|----------|
| Quick Scan | $49 | 2 characters | ~3 min | Fast sanity check before delivery |
| Deep Scan | $149 | 5 characters | ~15 min | Thorough multi-domain review |
| Scan Pass | $299 | 7 characters + synthesis | ~25 min | Full expert panel, publishable badge |

Characters are domain-specific: code architecture, security, UX/UI, performance, accessibility, etc. Each has a wound-driven cognitive kit that shapes what they search for.

---

## Scope

### Core Features
- Scan order flow (select tier → submit code → pay → receive report)
- Job-linked scans (pre-delivery upsell with job context)
- Standalone scans (no job required, nullable `job_id`)
- Code submission (repo URL or file upload, 500MB hard limit)
- Character scan orchestration (plug in existing character agents)
- Report generation with dimension vector health score
- Character-voiced findings (each character speaks in their own voice)
- Scan Pass badge (displayable on builder profile if passed)

### Safety & Compliance
- PII auto-detection at input AND output level
- Post-processor redacts detected secrets/credentials before report storage
- Cooling-off consent flow (Distansavtalslagen — 14-day withdrawal right)
- Scan data lifecycle (30-day code deletion after report generated)
- AI Act Article 50 labeling on all scan reports

### Infrastructure
- Async priority queue (Quick=high priority, Deep=medium, Pass=lower but higher revenue)
- Scanner boundary contract (see Architecture section)
- Character-level idempotency (UNIQUE on scan_order_id + character_name)
- Scan dedup via input_hash (SHA256 of repo_url + branch + commit_sha)
- Partial completion handling (required vs optional characters per tier)
- Cost model per character (budget tracking for profitability)

---

## Architecture (from Peak Architect findings)

### Scanner Boundary Contract

**scan_orders table:**
```sql
CREATE TABLE public.scan_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    builder_profile_id UUID NOT NULL REFERENCES public.builder_profiles(id),
    job_id UUID REFERENCES public.jobs(id),          -- nullable for standalone
    scan_type TEXT NOT NULL CHECK (scan_type IN ('quick', 'deep', 'scan_pass')),
    input_hash TEXT NOT NULL,                          -- SHA256(repo_url + branch + commit)
    status TEXT NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN (
            'pending_payment', 'queued', 'running',
            'completed', 'failed_partial', 'failed',
            'refunded', 'withdrawn'
        )),
    price_usd_cents INT NOT NULL,                     -- denormalized at order time
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Dedup table:**
```sql
CREATE TABLE public.scan_dedup_keys (
    dedup_key TEXT PRIMARY KEY,                        -- SHA256(input_hash + scan_type)
    scan_order_id UUID NOT NULL REFERENCES public.scan_orders(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Character results table:**
```sql
CREATE TABLE public.character_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_order_id UUID NOT NULL REFERENCES public.scan_orders(id),
    character_name TEXT NOT NULL,
    dimension TEXT NOT NULL,                            -- architecture|security|performance|ux|accessibility
    findings JSONB NOT NULL DEFAULT '[]',
    synthesis TEXT,
    dimension_score INT CHECK (dimension_score BETWEEN 0 AND 100),
    voice_text TEXT,                                    -- character-voiced summary
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(scan_order_id, character_name)               -- idempotency
);
```

**Priority queue table:**
```sql
CREATE TABLE public.scan_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    scan_order_id UUID NOT NULL REFERENCES public.scan_orders(id),
    priority INT NOT NULL,                              -- lower = runs first
    estimated_cost_cents INT,
    queued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);
-- Quick=10, Deep=5, Scan Pass=1 (highest revenue runs first)
```

### Character Output Contract

```typescript
interface CharacterFinding {
    character_name: string;
    dimension: 'architecture' | 'security' | 'performance' | 'ux' | 'accessibility';
    severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
    title: string;
    evidence: string[];       // code locations, patterns found
    recommendation: string;
    voice: string;            // character-voiced explanation
}

interface ScanReport {
    scan_order_id: string;
    scan_type: 'quick' | 'deep' | 'scan_pass';
    character_findings: CharacterFinding[];
    synthesis: {
        dimension_vector: Record<string, number>;  // 0-100 per dimension
        overall_health: number;                     // weighted composite
        pass: boolean;                              // Scan Pass threshold
        convergent_findings: string[];              // findings multiple characters agree on
    };
    ai_disclosure: string;    // AI Act Article 50 compliance label
    generated_at: string;
}
```

### Dedup Flow
1. Builder submits code → compute `input_hash`
2. Acquire advisory lock: `pg_advisory_xact_lock(hashtext(dedup_key))`
3. Check `scan_dedup_keys` — if match AND original scan running/completed → return existing
4. If no match → insert dedup key + create scan_order + enqueue

### Partial Completion
- Each tier defines `required_characters` and `optional_characters`
- If required character fails → `status = 'failed_partial'`, notify builder, offer retry
- If optional character fails → complete without it, note in report
- Retry re-runs failed characters only (idempotency via UNIQUE constraint)

---

## Upsell Integration (Pre-Delivery Flow)

When builder clicks "Mark as Delivered" on a job milestone:
1. Show scan upsell interstitial: "Get expert feedback before you ship?"
2. Builder selects tier (or skips)
3. If selected: scan order created with `job_id` linked
4. Scan runs → report delivered → builder reviews
5. Builder then completes delivery (with or without scan)

**Critical:** Upsell shown synchronously, NOT via async email. The anxiety is NOW. Email arrives too late.

---

## Key Findings Incorporated

### From Ian Malcolm (premise check)
- [x] Standalone scans included (demand validated by product direction)
- [x] Code scanning chosen (builder scans own code — no third-party IP risk)
- [x] Upsell timing locked (pre-delivery)
- [x] Subscription deferred from Phase 3
- [x] "Shipyard Scan Pass" naming locked
- [ ] Character missions need per-character definition (pre-build task)

### From Peak Architect (architecture)
- [x] Scanner boundary contract defined (tables + interfaces above)
- [x] Dedup via input_hash + advisory locks
- [x] Character-level idempotency (UNIQUE constraint)
- [x] Priority queue design
- [x] Character output contract (TypeScript interfaces)

### From Pessimist (failure modes — Phase 3 section)
- Scan orchestration race → transactional scan_orders + character_jobs
- Upload timeout → streaming upload with checksums
- Cache key collision → key includes builder_id + scan_tier
- PII leakage in reports → post-processor redaction mandatory
- Cooling-off refund → separate refund_requests table with webhook-driven completion
- Pricing tier denormalization → price locked at order creation, never re-looked up

### From Cross-Phase Schema Review
- Scan dedup mirrors Phase 2 webhook idempotency pattern
- Status enum namespaced: `scan_status` not generic `status`

---

## Pre-Build Checklist

- [ ] Define character missions per domain (what each character searches for, output shape)
- [ ] Define cost model per character (API cost per scan tier for profitability)
- [ ] Define Scan Pass threshold (what score = "passed"?)
- [ ] Confirm PII redaction approach (regex? LLM-based? allowlist?)
- [ ] Phase 2 payment flow complete and stable

## Character Panel (Pre-Build)
- Peak Architect — validate boundary contract + queue design
- Pessimist — failure modes on final spec

## Character Panel (Post-Build)
- Architect Critic — structural review of scan orchestration
- Elliot Alderson — code handling security, upload vectors

## Dependencies
- Phase 2 complete (Stripe payment for scan purchases)
- Character agents exist and are callable (existing infrastructure)
