# The Shipyard -- Phase 2 Spec: Payments, Communication & Trust

> STATUS: Detailed spec. Panel reviewed (Session #106). CRITICAL FIXES BELOW.
> Depends on: Phase 1 complete (all tables, triggers, RLS, API routes).
> Stack: Next.js + Supabase + Vercel
> Panel completed: Backend Architect (12 findings), Elliot Alderson (10 security gaps)
> Post-build panel: Truman Burbank, Nadia Vasquez.

---

## CRITICAL FIXES (from Session #106 panel review)

> These fixes MUST be applied during implementation. The spec below is the original
> design — these findings override where they conflict.

### SECURITY: Milestone Authorization (Elliot — CRITICAL)
The `transition_milestone_status()` function accepts `p_actor_id` but NEVER validates
who is allowed to make each transition. A builder can approve their own milestone.

**Fix:** Add role-based authorization to the state machine:
```
- pending → funded: CLIENT only (they're paying)
- funded → submitted: BUILDER only (they're delivering)
- submitted → approved: CLIENT only (they're accepting)
- submitted → revision_requested: CLIENT only
- submitted → disputed: EITHER party
- approved → paid: SYSTEM only (auto-trigger after approval)
- disputed → paid/refunded: ADMIN only (resolution)
```
Validate `p_actor_id` against job.client_id or job.accepted_builder_id per transition.

### SECURITY: Webhook Signature Verification (Elliot — CRITICAL)
Spec mentions "verified by signature" in API table but no implementation shown.
**Fix:** First line of webhook handler MUST call `stripe.webhooks.constructEvent()`
with signing secret. Reject unverified payloads before any processing.

### ARCHITECTURE: Webhook Idempotency (Backend Arch — CRITICAL)
Retry-after-crash skips events. Side effects (status updates, emails) fire outside
the idempotency boundary.
**Fix:** Atomic commit boundary — webhook handler wraps ALL side effects (status
update + audit log + notification queue) in single transaction. Idempotency check
is first operation inside the transaction.

### ARCHITECTURE: Commission Denormalization (Backend Arch — HIGH)
Commission calculated at payout time — can be recalculated with different rate if
config changes between job acceptance and payout.
**Fix:** Denormalize `commission_rate_bps` to milestones table at job acceptance time.
Never re-lookup from config at payout.

### SECURITY: Payment Intent ID Mutable (Elliot — HIGH)
`stripe_payment_intent_id` on milestones could be updated to point to another payment.
**Fix:** Make `stripe_payment_intent_id` immutable after first write. Add trigger:
```sql
IF OLD.stripe_payment_intent_id IS NOT NULL AND
   NEW.stripe_payment_intent_id != OLD.stripe_payment_intent_id THEN
    RAISE EXCEPTION 'Payment intent ID is immutable once set';
END IF;
```

### ARCHITECTURE: Revision Count Non-Atomic (Backend Arch — HIGH)
Revision count queries audit_log (COUNT query), which is non-atomic under concurrent
requests.
**Fix:** Add `revision_count INT NOT NULL DEFAULT 0` to milestones table. Increment
in the transition function atomically. Don't query audit_log for counts.

### SECURITY: Message Sanitization (Elliot — MEDIUM)
No XSS sanitization mentioned for stored messages.
**Fix:** Sanitize all message content server-side before storage. Strip HTML tags,
escape special characters. Render with safe markdown only.

### ARCHITECTURE: Message Pagination (Backend Arch — MEDIUM)
No pagination contract for message threads. N+1 risk on large threads.
**Fix:** Default page size 50 messages, cursor-based pagination keyed on created_at.
Add index: `idx_messages_thread_created ON messages(thread_id, created_at)`.

### ARCHITECTURE: DAC7 Staleness (Backend Arch — MEDIUM)
Aggregation goes stale after quarter-end corrections (refunds, disputes resolved
after quarter close).
**Fix:** DAC7 summaries are generated at filing time from raw transactions, not from
pre-aggregated materialized views. Always recalculate from source.

### SECURITY: Message Immutability (Elliot — MEDIUM)
Policies say no DELETE but no trigger enforces this. Admin can delete evidence.
**Fix:** Add trigger preventing DELETE on messages table. Admin access via separate
audit-logged admin function only.

### CROSS-PHASE: Soft Delete (Peak Architect — MEDIUM)
Phase 2 tables missing `deleted_at` column (Phase 1 uses it).
**Fix:** Add `deleted_at TIMESTAMPTZ` to all Phase 2 tables for consistency.

### CROSS-PHASE: Audit Trail Triggers (Peak Architect — MEDIUM)
Phase 1 defines audit_log but Phase 2 doesn't wire triggers for milestone/dispute/
transaction mutations.
**Fix:** Add audit triggers to milestones, disputes, transactions — emit events on
every status change.

---

## 1. Schema Additions

### 1.1 New Tables

```sql
-- STRIPE CONNECT ACCOUNTS (one per builder)
CREATE TABLE public.builder_stripe_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    builder_profile_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE RESTRICT,
    stripe_account_id TEXT NOT NULL,            -- acct_xxx from Stripe
    onboarding_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (onboarding_status IN (
            'pending',          -- account created, onboarding not started
            'onboarding',       -- redirected to Stripe onboarding
            'active',           -- charges_enabled=true, payouts_enabled=true
            'restricted',       -- Stripe requires more info
            'disabled',         -- Stripe deactivated (fraud, compliance)
            'rejected'          -- Stripe rejected the account
        )),
    charges_enabled BOOLEAN NOT NULL DEFAULT false,
    payouts_enabled BOOLEAN NOT NULL DEFAULT false,
    requirements_due JSONB DEFAULT '[]',       -- Stripe's currently_due requirements
    disabled_reason TEXT,                       -- from account.updated webhook
    onboarding_completed_at TIMESTAMPTZ,
    last_webhook_at TIMESTAMPTZ,               -- last account.updated event
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(builder_profile_id),
    UNIQUE(stripe_account_id)
);
ALTER TABLE public.builder_stripe_accounts ENABLE ROW LEVEL SECURITY;

-- MILESTONES (breakdown of job deliverables + payments)
CREATE TABLE public.milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    description TEXT,
    amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
    currency TEXT NOT NULL DEFAULT 'SEK',
    sort_order INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN (
            'pending',          -- defined but not funded
            'funded',           -- client paid, funds held by Stripe
            'submitted',        -- builder marked deliverable complete
            'revision_requested', -- client requests changes (not a dispute)
            'approved',         -- client accepted delivery
            'paid',             -- funds released to builder
            'disputed',         -- formal dispute opened
            'refunded',         -- funds returned to client (dispute result)
            'cancelled'         -- milestone cancelled before funding
        )),
    funded_at TIMESTAMPTZ,
    submitted_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    payment_intent_id TEXT,                    -- Stripe PaymentIntent for funding
    transfer_id TEXT,                          -- Stripe Transfer for payout
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;

-- TRANSACTIONS (financial record of every money movement)
CREATE TABLE public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    milestone_id UUID NOT NULL REFERENCES public.milestones(id) ON DELETE RESTRICT,
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    builder_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE RESTRICT,
    type TEXT NOT NULL CHECK (type IN ('payment', 'payout', 'refund', 'partial_refund')),
    gross_amount_cents INTEGER NOT NULL,       -- what client paid
    commission_cents INTEGER NOT NULL DEFAULT 0, -- platform take
    net_amount_cents INTEGER NOT NULL,         -- what builder receives
    commission_rate_bps INTEGER NOT NULL,      -- basis points (1000 = 10%)
    currency TEXT NOT NULL DEFAULT 'SEK',
    stripe_payment_intent_id TEXT,
    stripe_transfer_id TEXT,
    stripe_refund_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- DISPUTES (formal dispute on a milestone)
CREATE TABLE public.disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    milestone_id UUID NOT NULL REFERENCES public.milestones(id) ON DELETE RESTRICT,
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    opened_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL CHECK (reason IN (
        'non_delivery',         -- builder didn't deliver
        'poor_quality',         -- delivery doesn't meet requirements
        'scope_disagreement',   -- disagreement on what was agreed
        'communication_failure', -- party unresponsive
        'other'
    )),
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN (
            'open',             -- dispute filed, waiting for response
            'evidence',         -- both parties submitting evidence
            'admin_review',     -- admin is reviewing
            'resolved',         -- decision made
            'escalated'         -- informed about ARN, platform can't resolve
        )),
    resolution TEXT CHECK (resolution IN (
        'released_to_builder',  -- builder gets full payment
        'refunded_to_client',   -- client gets full refund
        'partial_split',        -- negotiated split
        'escalated_to_arn'      -- referred to external body
    )),
    resolution_amount_builder_cents INTEGER,    -- in partial split
    resolution_amount_client_cents INTEGER,     -- in partial split
    resolved_by UUID REFERENCES public.profiles(id),
    resolution_note TEXT,
    deadline TIMESTAMPTZ NOT NULL,              -- 30 days from open
    opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

-- DISPUTE EVIDENCE (attachments + statements per dispute)
CREATE TABLE public.dispute_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dispute_id UUID NOT NULL REFERENCES public.disputes(id) ON DELETE RESTRICT,
    submitted_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    type TEXT NOT NULL CHECK (type IN ('statement', 'file', 'message_reference', 'screenshot')),
    content TEXT,                               -- text statement or description
    file_url TEXT,                              -- Supabase Storage path
    file_name TEXT,
    file_size_bytes INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.dispute_evidence ENABLE ROW LEVEL SECURITY;

-- MESSAGE THREADS (one per job, created on application acceptance)
CREATE TABLE public.message_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    builder_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'archived', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(job_id)                             -- exactly one thread per job
);
ALTER TABLE public.message_threads ENABLE ROW LEVEL SECURITY;

-- MESSAGES
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL REFERENCES public.message_threads(id) ON DELETE RESTRICT,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    content TEXT NOT NULL,
    message_type TEXT NOT NULL DEFAULT 'text'
        CHECK (message_type IN ('text', 'file', 'system', 'milestone_update')),
    file_url TEXT,                              -- Supabase Storage path
    file_name TEXT,
    file_size_bytes INTEGER,
    read_at TIMESTAMPTZ,                       -- NULL = unread by recipient
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- REVIEWS (both parties review after job completion)
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    reviewee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    reviewer_role TEXT NOT NULL CHECK (reviewer_role IN ('client', 'builder')),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
    speed_rating INTEGER CHECK (speed_rating >= 1 AND speed_rating <= 5),
    text TEXT,
    response TEXT,                             -- reviewee can respond once
    response_at TIMESTAMPTZ,
    published_at TIMESTAMPTZ,                  -- NULL during 24hr hold period
    visible BOOLEAN NOT NULL DEFAULT false,    -- becomes true after hold + no fraud flag
    fraud_flagged BOOLEAN NOT NULL DEFAULT false,
    fraud_flag_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(job_id, reviewer_id)               -- one review per party per job
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- STRIPE WEBHOOK EVENTS (idempotency layer -- Pessimist Finding #8)
CREATE TABLE public.stripe_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stripe_event_id TEXT NOT NULL UNIQUE,       -- evt_xxx from Stripe
    event_type TEXT NOT NULL,                   -- e.g. 'payment_intent.succeeded'
    processed BOOLEAN NOT NULL DEFAULT false,
    processing_started_at TIMESTAMPTZ,
    processing_completed_at TIMESTAMPTZ,
    error TEXT,                                 -- if processing failed
    raw_event JSONB NOT NULL,                   -- full Stripe event for replay
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.stripe_webhook_events ENABLE ROW LEVEL SECURITY;
-- NOTE: No user-facing RLS. All access via service role only.

-- DAC7 QUARTERLY AGGREGATIONS
CREATE TABLE public.dac7_quarterly_aggregations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    builder_profile_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE RESTRICT,
    year INTEGER NOT NULL,
    quarter INTEGER NOT NULL CHECK (quarter >= 1 AND quarter <= 4),
    transaction_count INTEGER NOT NULL DEFAULT 0,
    gross_amount_cents BIGINT NOT NULL DEFAULT 0,  -- total paid to builder before commission
    commission_cents BIGINT NOT NULL DEFAULT 0,
    net_amount_cents BIGINT NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'EUR',       -- DAC7 reports in EUR
    exchange_rate_used NUMERIC(10, 6),          -- SEK->EUR rate at aggregation time
    reportable BOOLEAN NOT NULL DEFAULT false,  -- true if >= 30 tx OR >= EUR 2000
    snapshot_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(builder_profile_id, year, quarter)
);
ALTER TABLE public.dac7_quarterly_aggregations ENABLE ROW LEVEL SECURITY;

-- EMAIL NOTIFICATIONS LOG
CREATE TABLE public.email_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    email_type TEXT NOT NULL,                   -- e.g. 'application_received'
    subject TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',               -- job_id, application_id, etc.
    sent_at TIMESTAMPTZ,
    error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

-- MANUAL SCAN ORDERS (Phase 2 beta -- Peak Architect ceiling finding)
CREATE TABLE public.manual_scan_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    job_id UUID REFERENCES public.jobs(id) ON DELETE RESTRICT,  -- nullable for standalone
    tier TEXT NOT NULL CHECK (tier IN ('quick', 'deep', 'certification')),
    status TEXT NOT NULL DEFAULT 'pending_payment'
        CHECK (status IN (
            'pending_payment',  -- order created, not paid
            'paid',             -- payment received
            'in_progress',      -- manual scan underway
            'delivered',        -- report delivered
            'refunded'
        )),
    price_cents INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'SEK',
    payment_intent_id TEXT,
    code_source_url TEXT,                      -- repo URL or upload path
    code_source_type TEXT CHECK (code_source_type IN ('github', 'gitlab', 'upload')),
    withdrawal_consent_at TIMESTAMPTZ,         -- Distansavtalslagen waiver
    report_url TEXT,                           -- delivered PDF in Supabase Storage
    notes TEXT,                                -- admin notes during manual process
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.manual_scan_orders ENABLE ROW LEVEL SECURITY;
```

### 1.2 Modifications to Existing Tables

```sql
-- Add Phase 2 columns to builder_profiles (removed in Phase 1 per Finding #9)
ALTER TABLE public.builder_profiles
    ADD COLUMN rating_avg NUMERIC(3, 2),           -- 1.00 to 5.00
    ADD COLUMN rating_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN total_jobs_completed INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN total_earnings_cents BIGINT NOT NULL DEFAULT 0;

-- Add 'disputed' back to job status (removed in Phase 1 per Finding #6)
-- Phase 2 reconciliation: see state machine section below
ALTER TABLE public.jobs DROP CONSTRAINT jobs_status_check;
ALTER TABLE public.jobs ADD CONSTRAINT jobs_status_check
    CHECK (status IN ('draft', 'open', 'in_progress', 'completed', 'cancelled', 'expired', 'disputed'));

-- Add milestone tracking columns to jobs
ALTER TABLE public.jobs
    ADD COLUMN has_milestones BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN milestones_total_cents INTEGER DEFAULT 0,
    ADD COLUMN milestones_paid_cents INTEGER DEFAULT 0;

-- Extend audit event types (add to types/audit-events.ts, not SQL)
```

### 1.3 New Indexes

```sql
-- Milestones
CREATE INDEX idx_milestones_job ON public.milestones(job_id, sort_order);
CREATE INDEX idx_milestones_status ON public.milestones(status) WHERE status NOT IN ('paid', 'cancelled');
CREATE INDEX idx_milestones_payment_intent ON public.milestones(payment_intent_id) WHERE payment_intent_id IS NOT NULL;

-- Transactions
CREATE INDEX idx_transactions_job ON public.transactions(job_id);
CREATE INDEX idx_transactions_builder ON public.transactions(builder_id);
CREATE INDEX idx_transactions_client ON public.transactions(client_id);
CREATE INDEX idx_transactions_stripe_pi ON public.transactions(stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

-- Disputes
CREATE INDEX idx_disputes_milestone ON public.disputes(milestone_id);
CREATE INDEX idx_disputes_job ON public.disputes(job_id);
CREATE INDEX idx_disputes_status ON public.disputes(status) WHERE status NOT IN ('resolved', 'escalated');

-- Messages
CREATE INDEX idx_messages_thread ON public.messages(thread_id, created_at);
CREATE INDEX idx_messages_unread ON public.messages(thread_id, read_at) WHERE read_at IS NULL;

-- Message threads
CREATE INDEX idx_message_threads_participants ON public.message_threads(client_id, builder_id);

-- Reviews
CREATE INDEX idx_reviews_reviewee ON public.reviews(reviewee_id, visible) WHERE visible = true;
CREATE INDEX idx_reviews_job ON public.reviews(job_id);

-- Stripe webhook dedup
CREATE INDEX idx_stripe_events_type ON public.stripe_webhook_events(event_type, created_at);

-- DAC7
CREATE INDEX idx_dac7_builder_period ON public.dac7_quarterly_aggregations(builder_profile_id, year, quarter);
CREATE INDEX idx_dac7_reportable ON public.dac7_quarterly_aggregations(reportable, year, quarter) WHERE reportable = true;

-- Full-text search on jobs (uses pg_trgm from Phase 1)
CREATE INDEX idx_jobs_title_trgm ON public.jobs USING GIN(title gin_trgm_ops);
CREATE INDEX idx_jobs_description_trgm ON public.jobs USING GIN(description gin_trgm_ops);

-- Builder search
CREATE INDEX idx_builder_profiles_headline_trgm ON public.builder_profiles USING GIN(headline gin_trgm_ops);

-- Manual scan orders
CREATE INDEX idx_manual_scans_client ON public.manual_scan_orders(client_id);
CREATE INDEX idx_manual_scans_status ON public.manual_scan_orders(status) WHERE status NOT IN ('delivered', 'refunded');

-- Builder stripe accounts
CREATE INDEX idx_builder_stripe_account ON public.builder_stripe_accounts(stripe_account_id);
```

### 1.4 New Triggers

```sql
-- Auto-update timestamps on new tables
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.builder_stripe_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.milestones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.disputes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.message_threads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.manual_scan_orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Update builder_profiles reputation on review publish
CREATE OR REPLACE FUNCTION update_builder_reputation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.visible = true AND (OLD IS NULL OR OLD.visible = false) THEN
        UPDATE public.builder_profiles
        SET rating_avg = (
                SELECT AVG(rating)::NUMERIC(3,2) FROM public.reviews
                WHERE reviewee_id IN (
                    SELECT user_id FROM public.builder_profiles WHERE id = builder_profiles.id
                ) AND visible = true
            ),
            rating_count = (
                SELECT COUNT(*) FROM public.reviews
                WHERE reviewee_id IN (
                    SELECT user_id FROM public.builder_profiles WHERE id = builder_profiles.id
                ) AND visible = true
            )
        WHERE user_id = NEW.reviewee_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_update_builder_reputation
    AFTER INSERT OR UPDATE ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION update_builder_reputation();

-- Prevent review on jobs without completed payment
CREATE OR REPLACE FUNCTION check_review_eligibility()
RETURNS TRIGGER AS $$
BEGIN
    -- Job must be completed
    IF NOT EXISTS (
        SELECT 1 FROM public.jobs WHERE id = NEW.job_id AND status = 'completed'
    ) THEN
        RAISE EXCEPTION 'Reviews only allowed on completed jobs';
    END IF;

    -- At least one milestone must be paid
    IF NOT EXISTS (
        SELECT 1 FROM public.milestones WHERE job_id = NEW.job_id AND status = 'paid'
    ) THEN
        RAISE EXCEPTION 'Reviews require at least one paid milestone';
    END IF;

    -- Self-review detection (role=both attack -- Pessimist #13)
    IF NEW.reviewer_id = NEW.reviewee_id THEN
        RAISE EXCEPTION 'Self-review not allowed';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_invalid_reviews
    BEFORE INSERT ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION check_review_eligibility();
```

---

## 2. State Machines

### 2.1 Milestone State Machine

```
                    +----------+
                    | pending  |  (defined at job creation or later)
                    +----+-----+
                         |
                    client funds
                         |
                    +----v-----+
                    |  funded  |  (Stripe holds funds)
                    +----+-----+
                         |
                    builder submits deliverable
                         |
                    +----v------+
                    | submitted |
                    +----+------+
                    /    |      \
          client       client    either party
          requests     approves  disputes (within 7 days)
          revision        |          |
            |        +----v----+ +---v------+
    +-------v-------+|approved | | disputed |
    |revision_      |+----+----+ +---+------+
    | requested     |     |          |
    +-------+-------+     |     admin resolves
            |         Stripe        /    \
     builder          releases   full    partial/
     resubmits        funds     refund   release
            |             |        |        |
            v        +----v---+ +--v----+ +-v-----+
        submitted    |  paid  | |refunded| | paid* |
                     +--------+ +--------+ +-------+
                                       (* partial amount)

                    +----------+
                    | cancelled|  (before funding only)
                    +----------+
```

**Transition Rules:**
- `pending -> funded`: Client pays via Stripe. PaymentIntent succeeds.
- `pending -> cancelled`: Client or mutual agreement. Only before funding.
- `funded -> submitted`: Builder marks deliverable complete.
- `submitted -> revision_requested`: Client requests changes. Max 2 revision rounds per milestone.
- `submitted -> approved`: Client accepts delivery.
- `submitted -> disputed`: Either party, within 7 days of submission. Opens a dispute record.
- `revision_requested -> submitted`: Builder resubmits after changes.
- `approved -> paid`: Automatic. Stripe Transfer created to builder's Connect account minus commission.
- `disputed -> paid`: Admin resolves in builder's favor. Full or partial transfer.
- `disputed -> refunded`: Admin resolves in client's favor. Full or partial refund.

**Milestone State Machine Function:**
```sql
CREATE OR REPLACE FUNCTION transition_milestone_status(
    p_milestone_id UUID,
    p_new_status TEXT,
    p_actor_id UUID
)
RETURNS public.milestones AS $$
DECLARE
    v_milestone public.milestones;
    v_valid BOOLEAN := false;
    v_revision_count INTEGER;
BEGIN
    SELECT * INTO v_milestone FROM public.milestones WHERE id = p_milestone_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Milestone not found: %', p_milestone_id;
    END IF;

    v_valid := CASE v_milestone.status
        WHEN 'pending' THEN p_new_status IN ('funded', 'cancelled')
        WHEN 'funded' THEN p_new_status IN ('submitted')
        WHEN 'submitted' THEN p_new_status IN ('approved', 'revision_requested', 'disputed')
        WHEN 'revision_requested' THEN p_new_status IN ('submitted')
        WHEN 'approved' THEN p_new_status IN ('paid')
        WHEN 'disputed' THEN p_new_status IN ('paid', 'refunded')
        WHEN 'paid' THEN false      -- terminal
        WHEN 'refunded' THEN false  -- terminal
        WHEN 'cancelled' THEN false -- terminal
        ELSE false
    END;

    IF NOT v_valid THEN
        RAISE EXCEPTION 'Invalid milestone transition: % -> %', v_milestone.status, p_new_status;
    END IF;

    -- Enforce max 2 revisions
    IF p_new_status = 'revision_requested' THEN
        SELECT COUNT(*) INTO v_revision_count
        FROM public.audit_log
        WHERE target_type = 'milestone' AND target_id = p_milestone_id
          AND event_type = 'milestone.revision_requested';

        IF v_revision_count >= 2 THEN
            RAISE EXCEPTION 'Maximum revision requests reached (2). Open a dispute instead.';
        END IF;
    END IF;

    -- Apply transition
    UPDATE public.milestones
    SET status = p_new_status,
        funded_at = CASE WHEN p_new_status = 'funded' THEN now() ELSE funded_at END,
        submitted_at = CASE WHEN p_new_status = 'submitted' THEN now() ELSE submitted_at END,
        approved_at = CASE WHEN p_new_status = 'approved' THEN now() ELSE approved_at END,
        paid_at = CASE WHEN p_new_status = 'paid' THEN now() ELSE paid_at END
    WHERE id = p_milestone_id
    RETURNING * INTO v_milestone;

    RETURN v_milestone;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.2 Job + Milestone State Reconciliation (Pessimist Finding #15)

**Problem:** A job has 3 milestones: 1 paid, 1 in progress, 1 disputed. What is the job status?

**Solution:** Job status is a DERIVED VIEW based on milestone states, not an independent value during active work.

**Rules:**
1. Job stays `in_progress` as long as ANY milestone is not in a terminal state (`paid`, `refunded`, `cancelled`).
2. Job moves to `completed` when ALL milestones are in terminal states AND at least one is `paid`.
3. Job gets a `dispute_flag` column (BOOLEAN) that is `true` when ANY milestone is `disputed`. This is NOT a job status -- it is a flag visible to both parties and admin.
4. The `disputed` job status is used ONLY when ALL non-cancelled milestones are in dispute. This is the nuclear scenario.
5. Job moves to `cancelled` only if ALL milestones are cancelled or refunded (project abandoned).

**Implementation:**

```sql
-- Add dispute tracking to jobs
ALTER TABLE public.jobs
    ADD COLUMN has_active_dispute BOOLEAN NOT NULL DEFAULT false;

-- Computed view for admin dashboard
CREATE OR REPLACE VIEW public.job_milestone_summary AS
SELECT
    j.id AS job_id,
    j.status AS job_status,
    j.has_active_dispute,
    COUNT(m.id) AS total_milestones,
    COUNT(m.id) FILTER (WHERE m.status = 'paid') AS paid_count,
    COUNT(m.id) FILTER (WHERE m.status = 'disputed') AS disputed_count,
    COUNT(m.id) FILTER (WHERE m.status = 'refunded') AS refunded_count,
    COUNT(m.id) FILTER (WHERE m.status IN ('pending', 'funded', 'submitted', 'revision_requested', 'approved')) AS active_count,
    COUNT(m.id) FILTER (WHERE m.status = 'cancelled') AS cancelled_count,
    COALESCE(SUM(m.amount_cents), 0) AS total_amount_cents,
    COALESCE(SUM(m.amount_cents) FILTER (WHERE m.status = 'paid'), 0) AS paid_amount_cents
FROM public.jobs j
LEFT JOIN public.milestones m ON m.job_id = j.id
WHERE j.has_milestones = true
GROUP BY j.id;

-- Auto-reconcile job state when milestone changes
CREATE OR REPLACE FUNCTION reconcile_job_from_milestones()
RETURNS TRIGGER AS $$
DECLARE
    v_job_id UUID;
    v_total INTEGER;
    v_terminal INTEGER;
    v_paid INTEGER;
    v_disputed INTEGER;
    v_all_disputed BOOLEAN;
BEGIN
    v_job_id := COALESCE(NEW.job_id, OLD.job_id);

    SELECT
        COUNT(*),
        COUNT(*) FILTER (WHERE status IN ('paid', 'refunded', 'cancelled')),
        COUNT(*) FILTER (WHERE status = 'paid'),
        COUNT(*) FILTER (WHERE status = 'disputed')
    INTO v_total, v_terminal, v_paid, v_disputed
    FROM public.milestones WHERE job_id = v_job_id;

    -- Update dispute flag
    UPDATE public.jobs
    SET has_active_dispute = (v_disputed > 0),
        milestones_paid_cents = (
            SELECT COALESCE(SUM(amount_cents), 0)
            FROM public.milestones
            WHERE job_id = v_job_id AND status = 'paid'
        )
    WHERE id = v_job_id;

    -- Auto-complete job when all milestones terminal and at least one paid
    IF v_total > 0 AND v_total = v_terminal AND v_paid > 0 THEN
        PERFORM transition_job_status(v_job_id, 'completed', NULL);
    END IF;

    -- Nuclear scenario: all non-cancelled milestones disputed
    v_all_disputed := (v_disputed > 0 AND v_disputed = v_total - (
        SELECT COUNT(*) FROM public.milestones
        WHERE job_id = v_job_id AND status = 'cancelled'
    ));
    IF v_all_disputed THEN
        UPDATE public.jobs SET status = 'disputed' WHERE id = v_job_id AND status = 'in_progress';
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER reconcile_job_milestones
    AFTER UPDATE ON public.milestones
    FOR EACH ROW EXECUTE FUNCTION reconcile_job_from_milestones();
```

**What the client sees on a mixed-state job:**
- Job status: `in_progress`
- Dispute badge: visible if `has_active_dispute = true`
- Milestone progress bar: "2/4 milestones paid, 1 disputed"
- This avoids the Pessimist's trap: the job status is `in_progress` (work continues), but the dispute is visible and tracked at milestone level.

### 2.3 Updated Job State Machine (Phase 2)

```sql
-- Replace the Phase 1 transition function to add disputed state
CREATE OR REPLACE FUNCTION transition_job_status(
    p_job_id UUID,
    p_new_status TEXT,
    p_actor_id UUID
)
RETURNS public.jobs AS $$
DECLARE
    v_job public.jobs;
    v_valid BOOLEAN := false;
BEGIN
    SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Job not found: %', p_job_id;
    END IF;

    v_valid := CASE v_job.status
        WHEN 'draft' THEN p_new_status IN ('open', 'cancelled')
        WHEN 'open' THEN p_new_status IN ('in_progress', 'cancelled', 'expired')
        WHEN 'in_progress' THEN p_new_status IN ('completed', 'cancelled', 'disputed')
        WHEN 'disputed' THEN p_new_status IN ('in_progress', 'completed', 'cancelled')
            -- disputed -> in_progress: dispute resolved, work resumes
            -- disputed -> completed: dispute resolved, all terminal
            -- disputed -> cancelled: full refund, project abandoned
        WHEN 'completed' THEN false  -- terminal
        WHEN 'cancelled' THEN false  -- terminal
        WHEN 'expired' THEN p_new_status IN ('open')
        ELSE false
    END;

    IF NOT v_valid THEN
        RAISE EXCEPTION 'Invalid transition: % -> %', v_job.status, p_new_status;
    END IF;

    UPDATE public.jobs
    SET status = p_new_status,
        completed_at = CASE WHEN p_new_status = 'completed' THEN now() ELSE completed_at END
    WHERE id = p_job_id
    RETURNING * INTO v_job;

    RETURN v_job;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.4 Dispute State Machine

```
    +------+
    | open |  (filed by either party)
    +--+---+
       |
   both parties notified,
   7-day evidence window
       |
    +--v-------+
    | evidence  |  (both parties submit statements + files)
    +--+--------+
       |
   evidence window closes or admin pulls in
       |
    +--v-----------+
    | admin_review  |  (admin evaluates evidence + messages)
    +--+---------+--+
       |         |
   resolvable   unresolvable after 30 days
       |              |
    +--v------+  +----v------+
    | resolved |  | escalated |  (inform about ARN)
    +---------+  +-----------+
```

**Transition Rules:**
- `open -> evidence`: Automatic. 7 calendar days for both parties to submit.
- `evidence -> admin_review`: After 7 days or when both parties mark evidence complete.
- `admin_review -> resolved`: Admin makes decision. Resolution recorded.
- `admin_review -> escalated`: 30-day deadline hit, or admin determines external resolution needed.

**Dispute Timeline:**
- Day 0: Dispute opened. Both parties notified.
- Day 0-7: Evidence submission window.
- Day 7-30: Admin review period.
- Day 30: Hard deadline. Must resolve or escalate.
- Post-escalation: Platform informs about ARN (Allmanna Reklamationsnamnden). Funds remain held until ARN ruling or mutual agreement.

---

## 3. Stripe Connect Architecture

### 3.1 Account Type: Express

**Decision:** Stripe Connect Express. Not Standard, not Custom.

**Rationale:**
- Express: Stripe handles onboarding UI, identity verification, compliance. We get a managed dashboard per builder.
- Standard: Builder has full Stripe dashboard. Too much surface area, we lose control.
- Custom: We build all onboarding UI. Massive scope. Not worth it for MVP.
- Express is the only legally safe option for PSD2 compliance at our scale.

### 3.2 Charge Type: Destination Charges

**Decision:** Destination charges, not separate charges and transfers.

**Rationale:**
- Destination charges: Client pays The Shipyard, Stripe automatically splits commission to us and remainder to builder's Connect account.
- Separate charges + transfers: We charge the client, then manually transfer to builder. More control but more liability and reconciliation work.
- Destination charges handle the money flow atomically. Commission is deducted before the builder ever sees the funds.

**Flow:**
```typescript
// When client funds a milestone
const paymentIntent = await stripe.paymentIntents.create({
    amount: milestone.amount_cents,
    currency: milestone.currency.toLowerCase(),
    payment_method: clientPaymentMethodId,
    customer: clientStripeCustomerId,
    transfer_data: {
        destination: builderStripeAccountId,
    },
    application_fee_amount: Math.round(milestone.amount_cents * commissionRate),
    metadata: {
        milestone_id: milestone.id,
        job_id: milestone.job_id,
        shipyard_type: 'milestone_funding',
    },
    // Hold funds -- do not transfer until milestone approved
    capture_method: 'automatic',  // capture immediately, hold via on_behalf_of
});
```

**Key design choice:** We capture payment immediately (funds move from client's card to Stripe) but do NOT release to builder until milestone is approved. Stripe holds the funds. When approved, we create an explicit Transfer.

Actually, correcting this -- destination charges with manual payouts work differently. The clean pattern for milestone escrow:

```typescript
// Step 1: Client funds milestone (payment captured, held by platform)
const paymentIntent = await stripe.paymentIntents.create({
    amount: milestone.amount_cents,
    currency: milestone.currency.toLowerCase(),
    customer: clientStripeCustomerId,
    payment_method: clientPaymentMethodId,
    confirm: true,
    // No transfer_data yet -- we hold the funds
    metadata: {
        milestone_id: milestone.id,
        job_id: milestone.job_id,
        type: 'milestone_funding',
    },
});

// Step 2: When milestone approved, transfer to builder
const transfer = await stripe.transfers.create({
    amount: milestone.amount_cents - commissionCents,
    currency: milestone.currency.toLowerCase(),
    destination: builderStripeAccountId,
    source_transaction: paymentIntent.latest_charge,
    metadata: {
        milestone_id: milestone.id,
        job_id: milestone.job_id,
        type: 'milestone_payout',
    },
});
```

**This is actually "separate charges and transfers" -- and it is the correct pattern for escrow.**

**Revised decision:** Separate charges and transfers. Destination charges auto-transfer immediately, which breaks the escrow model. We need the funds to sit on our platform account until milestone approval.

### 3.3 Commission

- Default rate: 10% (1000 basis points)
- Stored in config, not hardcoded: `platform_commission_rate_bps INTEGER` in a `platform_config` table or environment variable.
- Commission calculated at payout time, not charge time. Client pays the milestone amount. Builder receives amount minus commission.
- Commission is the `application_fee_amount` on the transfer (or just the difference between charge and transfer amounts).
- All commission amounts stored in `transactions.commission_cents` for DAC7 and accounting.

### 3.4 Required Stripe Webhooks

```typescript
// lib/stripe/webhook-handler.ts

const REQUIRED_WEBHOOKS = [
    // Payment lifecycle
    'payment_intent.succeeded',          // milestone funded successfully
    'payment_intent.payment_failed',     // funding failed
    'payment_intent.canceled',           // payment cancelled

    // Transfer lifecycle
    'transfer.created',                  // payout to builder initiated
    'transfer.reversed',                 // payout reversed (dispute/fraud)

    // Refund lifecycle
    'charge.refunded',                   // refund processed
    'charge.refund.updated',             // refund status change

    // Connect account lifecycle
    'account.updated',                   // builder's Stripe status changed
    'account.application.deauthorized',  // builder disconnected

    // Dispute lifecycle (Stripe-level, not our milestone disputes)
    'charge.dispute.created',            // chargeback opened
    'charge.dispute.closed',             // chargeback resolved

    // Payout lifecycle
    'payout.paid',                       // money hit builder's bank
    'payout.failed',                     // payout to bank failed
];
```

### 3.5 Webhook Handler with Idempotency (Pessimist Finding #8)

```typescript
// lib/stripe/webhook-handler.ts

import Stripe from 'stripe';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function handleStripeWebhook(event: Stripe.Event): Promise<void> {
    // Step 1: Check if already processed (idempotency)
    const { data: existing } = await supabaseAdmin
        .from('stripe_webhook_events')
        .select('id, processed')
        .eq('stripe_event_id', event.id)
        .maybeSingle();

    if (existing?.processed) {
        // Already processed. Return 200 to Stripe. No-op.
        return;
    }

    // Step 2: Insert event (or update if exists but failed before)
    if (!existing) {
        await supabaseAdmin.from('stripe_webhook_events').insert({
            stripe_event_id: event.id,
            event_type: event.type,
            raw_event: event as unknown as Record<string, unknown>,
            processing_started_at: new Date().toISOString(),
        });
    } else {
        await supabaseAdmin.from('stripe_webhook_events').update({
            processing_started_at: new Date().toISOString(),
            error: null,
        }).eq('id', existing.id);
    }

    // Step 3: Process based on event type
    try {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
                break;
            case 'payment_intent.payment_failed':
                await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
                break;
            case 'account.updated':
                await handleAccountUpdated(event.data.object as Stripe.Account);
                break;
            case 'transfer.created':
                await handleTransferCreated(event.data.object as Stripe.Transfer);
                break;
            case 'transfer.reversed':
                await handleTransferReversed(event.data.object as Stripe.Transfer);
                break;
            case 'charge.refunded':
                await handleChargeRefunded(event.data.object as Stripe.Charge);
                break;
            case 'charge.dispute.created':
                await handleChargeDisputeCreated(event.data.object as Stripe.Dispute);
                break;
            case 'payout.failed':
                await handlePayoutFailed(event.data.object as Stripe.Payout);
                break;
            default:
                // Log unhandled event type but don't fail
                break;
        }

        // Step 4: Mark as processed
        await supabaseAdmin.from('stripe_webhook_events').update({
            processed: true,
            processing_completed_at: new Date().toISOString(),
        }).eq('stripe_event_id', event.id);

    } catch (error) {
        // Log error but still return 200 to Stripe (we have the raw event for replay)
        await supabaseAdmin.from('stripe_webhook_events').update({
            error: error instanceof Error ? error.message : 'Unknown error',
        }).eq('stripe_event_id', event.id);

        // Re-throw so the API route can log to audit_log
        throw error;
    }
}
```

### 3.6 Nightly Reconciliation Job

```typescript
// lib/stripe/reconciliation.ts
// Runs as cron job (Vercel Cron or external scheduler)

// 1. Fetch all milestones in 'funded' status where funded_at > 24h ago
//    and no matching payment_intent.succeeded webhook event exists.
//    Flag these for manual review.

// 2. Fetch all milestones in 'approved' status where approved_at > 1h ago
//    and no transfer has been created.
//    Attempt to create the transfer. Log result.

// 3. Fetch all stripe_webhook_events where processed = false
//    and created_at > 1h ago.
//    Replay these events through the handler.

// 4. Compare Stripe balance transactions (last 24h) against our
//    transactions table. Flag discrepancies.
```

---

## 4. Stripe Account Deactivation Handling (Pessimist Scenario #5)

### Detection

Listen to `account.updated` webhook. Check `charges_enabled` and `payouts_enabled` on every event.

```typescript
async function handleAccountUpdated(account: Stripe.Account): Promise<void> {
    const { data: stripeAccount } = await supabaseAdmin
        .from('builder_stripe_accounts')
        .select('*, builder_profiles!inner(user_id)')
        .eq('stripe_account_id', account.id)
        .single();

    if (!stripeAccount) return;

    const wasActive = stripeAccount.charges_enabled && stripeAccount.payouts_enabled;
    const isActive = account.charges_enabled && account.payouts_enabled;

    // Update local record
    await supabaseAdmin.from('builder_stripe_accounts').update({
        charges_enabled: account.charges_enabled ?? false,
        payouts_enabled: account.payouts_enabled ?? false,
        onboarding_status: determineOnboardingStatus(account),
        requirements_due: account.requirements?.currently_due ?? [],
        disabled_reason: account.requirements?.disabled_reason ?? null,
        last_webhook_at: new Date().toISOString(),
    }).eq('stripe_account_id', account.id);

    // Transition: active -> deactivated
    if (wasActive && !isActive) {
        await handleDeactivation(stripeAccount, account);
    }

    // Transition: deactivated -> reactivated
    if (!wasActive && isActive) {
        await handleReactivation(stripeAccount);
    }
}
```

### Recovery Flow

When a builder's Connect account is deactivated mid-project:

1. **Immediate:** Flag builder's `builder_stripe_accounts.onboarding_status` to `restricted` or `disabled`.
2. **Immediate:** Email builder: "Your Stripe account needs attention. Please update your information at [Stripe Express dashboard link]."
3. **For active jobs:** Do NOT pause the job. Work can continue. Only payouts are blocked.
4. **For pending payouts (milestones in `approved` status):**
   - Transfer will fail. Catch the Stripe error.
   - Set transaction status to `pending` with a note.
   - Email builder: "Your payout for [job title] is on hold until your Stripe account is restored."
   - Email client: "Payout to your builder is temporarily on hold due to a payment account issue. No action needed from you."
5. **Grace period:** 14 days. Check `account.updated` webhooks for reactivation.
6. **After 14 days without resolution:**
   - Admin notification: "Builder X has a disabled Stripe account with pending payouts."
   - Builder notified: "If your Stripe account isn't restored within 7 more days, we'll need to discuss alternatives."
7. **After 21 days:**
   - Suspend builder from accepting new jobs.
   - Active jobs continue but no new milestone funding allowed.
   - Admin makes manual decision: wait, refund client, or assist builder.
8. **Reactivation:** When `account.updated` fires with `charges_enabled=true` and `payouts_enabled=true`:
   - Process all pending transfers.
   - Unsuspend builder.
   - Notify both parties.

### Business Rule

Builder cannot apply to new jobs if `builder_stripe_accounts.onboarding_status` is NOT `active`. This is checked alongside the existing `builder_tax_profiles.verification_status = 'verified'` check.

---

## 5. Dispute Resolution Flow

### Who Can Initiate

- **Client:** Can dispute a `submitted` milestone within 7 days of `submitted_at`.
- **Builder:** Can dispute if client doesn't respond to submission within 14 days (auto-escalation, not yet -- Phase 2 uses manual dispute).
- **Either party:** Can dispute for communication failure or scope disagreement at any time while milestone is in `funded`, `submitted`, or `revision_requested` state.

### Evidence Collection

When a dispute is opened:
1. System automatically pulls: all messages from the job thread, milestone descriptions, original job posting, application/proposal.
2. Both parties have 7 days to submit additional evidence: written statements, screenshots, file uploads, external links.
3. Evidence is immutable once submitted. No edits, no deletions.
4. Max 10 evidence items per party per dispute.
5. Max file size: 10MB per attachment. Stored in Supabase Storage under `disputes/{dispute_id}/`.

### Stripe Fund Holds

- Funds are already on the platform (we charge upfront, transfer on approval).
- During a dispute, the funds sit in our Stripe account. No special Stripe "hold" needed.
- The hold is enforced by our application logic: milestone in `disputed` status means no Transfer is created.
- Max hold duration: 30 days from dispute open. After that, must resolve or escalate.
- If escalated to ARN: funds remain held until ARN ruling. Typical ARN timeline is 3-6 months. This is documented in ToS.

### Resolution Options

| Resolution | Client Gets | Builder Gets | When |
|------------|-------------|-------------|------|
| Released to builder | Nothing | Full milestone amount minus commission | Clear delivery, client unreasonable |
| Refunded to client | Full milestone amount | Nothing | Non-delivery or gross quality failure |
| Partial split | Negotiated amount | Remainder minus commission | Partial delivery or scope disagreement |
| Escalated to ARN | Funds held pending ruling | Funds held pending ruling | Unresolvable after 30 days |

### Admin Resolution Endpoint

Admin reviews: messages, evidence, milestone description, original job scope. Makes a decision. The decision is final on the platform level but does not prevent ARN filing by either party.

---

## 6. Messaging Architecture

### Thread Model

- One thread per job. Created automatically when an application is accepted.
- Thread participants: job client + accepted builder. No third parties (admin reads threads only for disputes).
- Thread is the single communication channel. No DMs outside of job context.

### Pre-Acceptance Messaging

- Before acceptance, messaging is intentionally limited to prevent off-platform deals.
- Client can see builder's application (cover letter, price, timeline). This IS the pre-acceptance communication.
- No direct messaging before acceptance in Phase 2. This is a deliberate product decision.
- If we see demand for pre-acceptance Q&A, we add it in a later phase with rate limiting and monitoring.

### Post-Acceptance

- Full text messaging.
- File attachments for deliverables (Supabase Storage, max 50MB per file, 500MB per thread).
- System messages for milestone state changes: "Milestone 'Homepage Design' has been submitted for review."
- Messages are append-only. No editing, no deleting. This is for dispute evidence integrity.

### Supabase Integration

- Messages stored in `messages` table with RLS.
- File uploads go to Supabase Storage bucket `job-files/{thread_id}/`.
- **Realtime at launch: YES.** Supabase Realtime is already in the stack. Use it for new message notifications.
  - Subscribe to `messages` table filtered by `thread_id`.
  - RLS ensures only thread participants see messages.
  - Fallback: polling every 10 seconds if Realtime connection drops.
- **Read receipts:** Update `messages.read_at` when recipient views the message. Not critical but useful for "awaiting response" UX.

### RLS Policies

```sql
-- Messages: thread participants only
CREATE POLICY "messages_select_thread_participant" ON public.messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.message_threads mt
            WHERE mt.id = messages.thread_id
            AND (mt.client_id = auth.uid() OR mt.builder_id = auth.uid())
        )
    );
CREATE POLICY "messages_insert_thread_participant" ON public.messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id
        AND EXISTS (
            SELECT 1 FROM public.message_threads mt
            WHERE mt.id = messages.thread_id
            AND (mt.client_id = auth.uid() OR mt.builder_id = auth.uid())
            AND mt.status = 'active'
        )
    );
-- No UPDATE or DELETE policies. Messages are immutable.

-- Admin can read messages for dispute resolution
CREATE POLICY "messages_select_admin" ON public.messages
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Message threads
CREATE POLICY "threads_select_participant" ON public.message_threads
    FOR SELECT USING (client_id = auth.uid() OR builder_id = auth.uid());
CREATE POLICY "threads_select_admin" ON public.message_threads
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
-- INSERT only via service role (created on application acceptance)
CREATE POLICY "threads_insert_blocked" ON public.message_threads
    FOR INSERT WITH CHECK (false);
```

---

## 7. Review System

### Flow

1. Job reaches `completed` status (all milestones in terminal state, at least one paid).
2. Both parties receive email: "Your project is complete! Leave a review within 14 days."
3. Each party submits their review independently. Neither can see the other's review until both are submitted OR 14 days pass.
4. Reviews enter a 24-hour hold period before publishing (`visible = false`, `published_at` scheduled).
5. During the 24-hour hold, automated fraud checks run.
6. After hold, reviews become visible. Builder's `rating_avg` and `rating_count` updated via trigger.
7. Reviewed party can add one response within 14 days of publication.

### Fraud Prevention (Pessimist Finding #13)

**Self-review detection (role=both attack):**
- DB trigger: `check_review_eligibility()` rejects `reviewer_id = reviewee_id`.
- Application-level check: If `profiles.role = 'both'`, verify that the reviewer was actually the CLIENT on this job (via `jobs.client_id`) or the BUILDER (via `jobs.hired_builder_id -> builder_profiles.user_id`). A user with `role=both` who was the client cannot also review as the builder.
- Admin flag: Any review where the reviewer has `role=both` AND has both a client job and a builder job with the same counterparty gets `fraud_flagged = true` for admin review.

**Sybil detection (fake accounts reviewing each other):**
- Flag reviews where client + builder accounts were created within 7 days of each other.
- Flag reviews where the job had only 1 application (no competition = possible colluding).
- Flag reviews where the same client-builder pair has reviewed each other more than 3 times.
- All flags go to admin queue. No auto-rejection -- humans decide.

**24-hour hold:**
- All reviews sit for 24 hours before `visible` becomes `true`.
- During this window, the fraud detection job runs.
- If flagged, review stays `visible = false` until admin reviews.

### Admin Queue

Admin sees flagged reviews with:
- The review text and rating.
- The job details, milestone payment amounts.
- Message thread summary (were they actually working together?).
- Account creation dates for both parties.
- Review history for both parties.
- One-click: "Approve" (set `visible = true`) or "Reject" (set `visible = false`, notify reviewer).

---

## 8. Search and Discovery

### Job Search

```
GET /api/jobs/search?q=landing+page&category=web_app&budget_min=5000&budget_max=50000
    &skills=react,nextjs&deadline_before=2026-06-01&sort=newest&cursor=xxx&limit=20
```

**Implementation:**
- Full-text search uses `pg_trgm` GIN indexes on `jobs.title` and `jobs.description`.
- Query: `WHERE (title ILIKE '%' || $query || '%' OR description ILIKE '%' || $query || '%')`
- Category filter: exact match on `category_id`.
- Budget filter: `budget_min_cents >= $min AND budget_max_cents <= $max` (or `budget_min_cents` only for single-bound).
- Skills filter: `skills_required && ARRAY[$skills]` (GIN index, array overlap).
- Deadline filter: `deadline <= $date`.
- Status filter: only `open` jobs in public search. Clients see all statuses on their own jobs.
- Sort: `created_at DESC` (newest), `budget_max_cents DESC` (highest budget), `deadline ASC` (soonest deadline).
- Cursor-based pagination as established in Phase 1.

### Builder Search

```
GET /api/builders/search?q=react+developer&skills=react,typescript
    &rating_min=4&availability=available&rate_min=500&rate_max=2000
    &sort=rating&cursor=xxx&limit=20
```

- Full-text on `builder_profiles.headline`.
- Skills filter: `skills && ARRAY[$skills]`.
- Rating filter: `rating_avg >= $min`.
- Availability filter: exact match.
- Rate filter: `hourly_rate_min >= $min AND hourly_rate_max <= $max`.
- Sort: `rating_avg DESC` (rating), `total_jobs_completed DESC` (experience), `created_at DESC` (newest).
- Only verified builders: `verification_status = 'verified'` AND active Stripe account.

### Bilateral Matching (Peak Architect Ceiling)

Rule-based push matching. No ML. Simple overlap scoring.

**When a new job is published (`draft -> open`):**
1. Query builders where `skills && job.skills_required` has 2+ overlapping skills.
2. Filter to `availability = 'available'` AND `verification_status = 'verified'`.
3. Filter to rate compatibility: builder's `hourly_rate_min` within job's budget range (rough heuristic).
4. Send email to top 10 matches: "A new job matching your skills was just posted: [title]."
5. Log in `email_notifications` table.
6. Rate limit: max 3 match emails per builder per day.

**Not in Phase 2:** Smart ranking, ML-based matching, builder preference learning.

---

## 9. DAC7 Quarterly Aggregation

### Automated Aggregation

Runs as cron job on the 1st of January, April, July, October.

```typescript
// lib/dac7/quarterly-aggregation.ts

async function aggregateQuarter(year: number, quarter: number): Promise<void> {
    const startDate = getQuarterStart(year, quarter);
    const endDate = getQuarterEnd(year, quarter);

    // Get ECB exchange rate for SEK->EUR (use rate from last business day of quarter)
    const exchangeRate = await fetchEcbExchangeRate('SEK', 'EUR', endDate);

    // Aggregate per builder
    const builders = await supabaseAdmin
        .from('transactions')
        .select('builder_id, gross_amount_cents, commission_cents, net_amount_cents')
        .eq('status', 'completed')
        .gte('created_at', startDate)
        .lt('created_at', endDate);

    // Group by builder
    const builderTotals = groupByBuilder(builders.data);

    for (const [builderId, totals] of Object.entries(builderTotals)) {
        const grossEur = Math.round(totals.gross * exchangeRate);
        const reportable = totals.count >= 30 || grossEur >= 200000; // EUR 2000 in cents

        await supabaseAdmin.from('dac7_quarterly_aggregations').upsert({
            builder_profile_id: builderId,
            year,
            quarter,
            transaction_count: totals.count,
            gross_amount_cents: totals.gross,
            commission_cents: totals.commission,
            net_amount_cents: totals.net,
            currency: 'EUR',
            exchange_rate_used: exchangeRate,
            reportable,
        }, { onConflict: 'builder_profile_id,year,quarter' });
    }

    // Audit log
    await logAudit({
        event_type: 'dac7.quarterly_aggregation',
        actor_type: 'cron',
        metadata: { year, quarter, builder_count: Object.keys(builderTotals).length },
    });
}
```

### Threshold Tracking

- Reportable = 30+ transactions OR EUR 2000+ gross consideration in the calendar year (cumulative across quarters).
- Admin dashboard view: all builders approaching threshold (> 20 tx or > EUR 1500).
- Pre-report validation: test-decrypt all reportable builders' TINs (from Phase 1 encryption strategy).

---

## 10. Manual Scan Beta (Peak Architect Ceiling Finding)

### Purpose

Validate that clients will pay for code scans BEFORE building the automated Phase 3 infrastructure. If nobody buys manual scans at full price, the automation is wasted.

### Flow

1. Client sees upsell at milestone approval: "Want to verify this code before signing off? Order a code scan."
2. Client can also order standalone (not tied to a job).
3. Client selects tier (Quick $49 / Deep $149 / Certification $299).
4. **Cooling-off consent:** "By confirming this order, you consent to immediate processing and waive your 14-day withdrawal right under Distansavtalslagen." Checkbox required.
5. Client pays via Stripe (regular payment, not Connect -- this is platform revenue).
6. `manual_scan_orders.status` = `paid`.
7. Admin receives notification: "New scan order. Tier: Deep. Job: [title]. Code: [repo URL]."
8. Admin manually dispatches character panel agents (using existing sig.py dispatch infrastructure).
9. Characters produce findings. Admin compiles report into PDF.
10. Admin uploads PDF to Supabase Storage, sets `report_url` and `status = 'delivered'`.
11. Client receives email: "Your scan report is ready."
12. Client views/downloads report.

### Pricing

Same as Phase 3 planned prices. Full price from day one. If people pay the full price for manual delivery, they will definitely pay for instant automated delivery later.

| Tier | Price (SEK) | Price (USD) |
|------|-------------|-------------|
| Quick Scan | 490 | $49 |
| Deep Scan | 1490 | $149 |
| Ship Certification | 2990 | $299 |

### Tracking

- `manual_scan_orders` table tracks everything.
- Admin dashboard: pending orders, in-progress, delivered, revenue.
- Key metrics to validate Phase 3: conversion rate at upsell moment, standalone vs job-linked ratio, repeat purchase rate, tier preference.
- Target: if 10%+ of completed jobs result in a scan purchase, Phase 3 is justified.

---

## 11. API Routes (Phase 2)

### Stripe Connect
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/stripe/connect/onboard` | Create Express account + return onboarding URL | 3/min/user |
| GET | `/api/stripe/connect/status` | Check builder's Connect account status | 60/min/user |
| POST | `/api/stripe/connect/dashboard` | Generate Stripe Express dashboard login link | 5/min/user |
| POST | `/api/stripe/webhooks` | Stripe webhook receiver (no auth -- verified by signature) | Stripe-controlled |

### Milestones
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/jobs/[id]/milestones` | Create milestones (client, during job creation or after) | 5/min/user |
| GET | `/api/jobs/[id]/milestones` | List milestones for job | 60/min/user |
| PATCH | `/api/milestones/[id]` | Edit milestone (client, only pending status) | 10/min/user |
| POST | `/api/milestones/[id]/fund` | Client pays for milestone | 3/min/user |
| POST | `/api/milestones/[id]/submit` | Builder marks deliverable complete | 5/min/user |
| POST | `/api/milestones/[id]/request-revision` | Client requests revision | 5/min/user |
| POST | `/api/milestones/[id]/approve` | Client approves delivery (triggers payout) | 3/min/user |
| DELETE | `/api/milestones/[id]` | Cancel unfunded milestone | 5/min/user |

### Disputes
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/milestones/[id]/dispute` | Open dispute on milestone | 3/min/user |
| GET | `/api/disputes/[id]` | Get dispute details | 60/min/user |
| POST | `/api/disputes/[id]/evidence` | Submit evidence | 5/min/user |
| GET | `/api/disputes/[id]/evidence` | List evidence for dispute | 60/min/user |

### Dispute Admin
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/admin/disputes` | List open disputes | 60/min/admin |
| POST | `/api/admin/disputes/[id]/resolve` | Resolve dispute with decision | 5/min/admin |
| POST | `/api/admin/disputes/[id]/escalate` | Escalate to ARN | 5/min/admin |

### Messaging
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/messages/threads` | List my message threads | 60/min/user |
| GET | `/api/messages/threads/[id]` | Get messages in thread (paginated) | 60/min/user |
| POST | `/api/messages/threads/[id]` | Send message | 30/min/user |
| POST | `/api/messages/threads/[id]/upload` | Upload file attachment | 10/min/user |
| PATCH | `/api/messages/[id]/read` | Mark message as read | 60/min/user |

### Reviews
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/jobs/[id]/reviews` | Submit review for completed job | 3/min/user |
| GET | `/api/profiles/[id]/reviews` | Get reviews for a user | 60/min/user |
| POST | `/api/reviews/[id]/respond` | Add response to a review | 3/min/user |
| GET | `/api/reviews/pending` | My reviews awaiting submission | 60/min/user |

### Review Admin
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/admin/reviews/flagged` | Flagged reviews queue | 60/min/admin |
| POST | `/api/admin/reviews/[id]/approve` | Approve flagged review | 10/min/admin |
| POST | `/api/admin/reviews/[id]/reject` | Reject flagged review | 10/min/admin |

### Search
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/jobs/search` | Full-text job search with filters | 60/min/user |
| GET | `/api/builders/search` | Builder discovery with filters | 60/min/user |

### Email Notifications
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/notifications/preferences` | Get notification preferences | 60/min/user |
| PATCH | `/api/notifications/preferences` | Update notification preferences | 10/min/user |

### DAC7 Admin
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/admin/dac7/quarterly` | View quarterly aggregations | 60/min/admin |
| POST | `/api/admin/dac7/aggregate` | Trigger manual aggregation | 3/min/admin |
| GET | `/api/admin/dac7/approaching-threshold` | Builders near threshold | 60/min/admin |

### Manual Scans
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/scans/order` | Order a manual scan | 3/min/user |
| GET | `/api/scans/my` | My scan orders | 60/min/user |
| GET | `/api/scans/[id]` | Scan order details + report | 60/min/user |

### Manual Scan Admin
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/admin/scans/pending` | Pending scan orders | 60/min/admin |
| PATCH | `/api/admin/scans/[id]` | Update scan status/notes | 10/min/admin |
| POST | `/api/admin/scans/[id]/deliver` | Upload report + mark delivered | 5/min/admin |

---

## 12. Email Notifications

### Event-Triggered Emails

| Event | Recipient | Template |
|-------|-----------|----------|
| Application received | Client | "New application on [job title] from [builder name]" |
| Application accepted | Builder | "Great news! You've been hired for [job title]" |
| Application rejected | Builder | "Update on your application for [job title]" |
| Milestone funded | Builder | "Milestone '[title]' has been funded -- ready to start" |
| Milestone submitted | Client | "[Builder name] submitted work for review on [milestone]" |
| Revision requested | Builder | "Revision requested on [milestone] -- [client name]" |
| Milestone approved | Builder | "Milestone approved! Payment of [amount] is on its way" |
| Milestone paid (payout) | Builder | "Payment received: [amount] for [milestone]" |
| Dispute opened | Both | "A dispute has been opened on [milestone]" |
| Dispute resolved | Both | "Dispute resolved on [milestone]" |
| Job completed | Both | "Project complete! Leave a review within 14 days" |
| Review received | Reviewee | "You received a new review on [job title]" |
| Stripe account issue | Builder | "Action needed: your payment account requires attention" |
| Scan report ready | Client | "Your code scan report is ready" |
| Job match | Builder | "New job matching your skills: [job title]" |

### Implementation

- Use Resend or Postmark (EU-friendly, transactional).
- Every email logged in `email_notifications` table.
- Unsubscribe link on every email (even transactional -- GDPR).
- Transactional emails (payment, disputes) cannot be unsubscribed from -- they are contract-basis.
- Marketing emails (job matching) can be unsubscribed.

---

## 13. Business Rules

### Payment Rules
1. **Builder must have active Stripe Connect account to accept jobs.** Checked at application acceptance.
2. **Client pays milestone upfront.** Funds captured immediately, held on platform.
3. **Builder receives payout only after client approves milestone.** No auto-release.
4. **Commission deducted at payout.** 10% default. Stored per-transaction.
5. **If builder's Stripe account is deactivated mid-project:** payouts queued, not lost. See Section 4.
6. **Refunds on disputes:** full or partial. Processed via Stripe Refund API.

### Milestone Rules
7. **Simple jobs:** Client can skip milestones. System creates a single milestone equal to the accepted application price.
8. **Complex jobs:** Client defines milestones. Sum of milestones must equal total job price.
9. **Milestones must be funded in order.** Cannot fund milestone 3 before milestone 1.
10. **Max 2 revision requests per milestone.** After that, open a dispute.
11. **Milestone amounts are immutable once funded.** Only unfunded milestones can be edited.

### Review Rules
12. **Reviews only after at least one paid milestone.** No reviews on cancelled jobs.
13. **14-day window to submit review.** After that, window closes.
14. **24-hour hold before publication.** Fraud checks run during hold.
15. **One response per review.** No back-and-forth.
16. **Reviews are immutable.** No editing after submission.

### Messaging Rules
17. **No messaging before application acceptance.** Application cover letter is the communication.
18. **Messages are immutable.** No edit or delete.
19. **Thread suspended during dispute.** Parties communicate via dispute evidence only.
20. **File size limit: 50MB per file, 500MB per thread.**

### Search Rules
21. **Only open jobs appear in public search.** Clients see all statuses on their own jobs.
22. **Only verified builders appear in builder search.** Active Stripe + verified tax profile.

---

## 14. Failure Modes

| # | Failure | Detection | Impact | Mitigation |
|---|---------|-----------|--------|------------|
| 1 | Webhook delivery fails | Stripe retries for 72h. Nightly reconciliation catches gaps. | Milestone stuck in wrong state | stripe_webhook_events table + reconciliation cron |
| 2 | Transfer fails (builder Stripe disabled) | transfer.reversed webhook or API error | Builder doesn't get paid | Queue transfer, notify both parties, 21-day grace |
| 3 | Double-transfer on milestone | Two concurrent approve requests | Builder paid twice | Idempotency: check milestone status + transfer_id before creating transfer |
| 4 | Client disputes on Stripe directly (chargeback) | charge.dispute.created webhook | Funds clawed back from platform | Flag milestone, pause payout, provide evidence to Stripe |
| 5 | Race condition: two dispute opens on same milestone | Concurrent HTTP requests | Two dispute records | UNIQUE constraint on `disputes(milestone_id)` where status not resolved + FOR UPDATE lock |
| 6 | Reviewer submits review after 14-day window | API allows it | Stale review | Enforce window in API route: reject if `job.completed_at + 14 days < now()` |
| 7 | File upload to non-existent thread | Thread not created yet | 500 error | Check thread exists and user is participant before upload |
| 8 | DAC7 aggregation fails mid-run | Cron error | Incomplete quarterly data | Idempotent upsert. Re-run safe. Admin alert on failure. |
| 9 | Exchange rate API unavailable for DAC7 | ECB API down | Can't calculate EUR amounts | Cache last known rate. Flag aggregation as "estimated rate." Manual correction later. |
| 10 | Builder and client are same person (role=both creating fake jobs) | Fraud detection queries | Fake reviews, fake completed jobs | Flag + admin queue. Check shared IP, creation date proximity, single-application jobs. |
| 11 | Message thread Realtime subscription leaks | Supabase Realtime bug | User sees messages from wrong thread | RLS enforced at DB level. Even if subscription is wrong, RLS blocks data. |
| 12 | Stripe Express onboarding abandoned | Builder starts but doesn't finish | Account stuck in 'onboarding' | Email reminder after 48h. Check on next login. Don't block other activity. |
| 13 | Manual scan order paid but admin misses notification | Email delivery failure | Scan not delivered | Admin dashboard shows pending scans. Daily digest email if pending > 0. |

---

## 15. Typed Audit Events (Phase 2 Additions)

```typescript
// Extend types/audit-events.ts

export type AuditEventType =
    // ... Phase 1 events ...

    // Phase 2: Payments
    | 'stripe.account_created'
    | 'stripe.onboarding_completed'
    | 'stripe.account_deactivated'
    | 'stripe.account_reactivated'
    | 'stripe.webhook_received'          // { event_type, event_id }
    | 'stripe.webhook_processing_failed' // { event_type, event_id, error }

    // Phase 2: Milestones
    | 'milestone.created'
    | 'milestone.funded'                 // { payment_intent_id, amount_cents }
    | 'milestone.submitted'
    | 'milestone.revision_requested'     // { revision_number }
    | 'milestone.approved'
    | 'milestone.paid'                   // { transfer_id, net_amount_cents, commission_cents }
    | 'milestone.cancelled'
    | 'milestone.refunded'               // { refund_id, amount_cents }

    // Phase 2: Disputes
    | 'dispute.opened'                   // { milestone_id, reason }
    | 'dispute.evidence_submitted'       // { party: 'client'|'builder', item_count }
    | 'dispute.admin_review_started'
    | 'dispute.resolved'                 // { resolution, builder_amount, client_amount }
    | 'dispute.escalated'

    // Phase 2: Messaging
    | 'message.sent'                     // { thread_id, has_attachment }
    | 'message.file_uploaded'            // { thread_id, file_size_bytes }

    // Phase 2: Reviews
    | 'review.submitted'                 // { job_id, rating, reviewer_role }
    | 'review.fraud_flagged'             // { reason }
    | 'review.published'
    | 'review.rejected_by_admin'         // { reason }
    | 'review.response_added'

    // Phase 2: DAC7
    | 'dac7.quarterly_aggregation'       // { year, quarter, builder_count }

    // Phase 2: Manual Scans
    | 'scan.ordered'                     // { tier, price_cents }
    | 'scan.delivered'                   // { order_id }

    // Phase 2: Matching
    | 'matching.job_notifications_sent'  // { job_id, builder_count }
    ;
```

---

## 16. Migration Order (Phase 2)

```
009_stripe_accounts.sql         -- builder_stripe_accounts table
010_milestones.sql              -- milestones table + triggers
011_transactions.sql            -- transactions table
012_disputes.sql                -- disputes + dispute_evidence tables
013_messaging.sql               -- message_threads + messages tables + RLS
014_reviews.sql                 -- reviews table + triggers + fraud check function
015_stripe_webhook_events.sql   -- idempotency layer
016_dac7_aggregations.sql       -- dac7_quarterly_aggregations table
017_email_notifications.sql     -- email_notifications table
018_manual_scan_orders.sql      -- manual_scan_orders table
019_phase2_job_columns.sql      -- add disputed status, has_milestones, dispute flag to jobs
020_phase2_builder_columns.sql  -- add rating_avg, rating_count, total_jobs_completed, total_earnings_cents
021_phase2_indexes.sql          -- all Phase 2 indexes (full-text search, etc.)
022_phase2_functions.sql        -- transition_milestone_status, reconcile_job_from_milestones,
                                -- update_builder_reputation, check_review_eligibility
023_phase2_rls.sql              -- all Phase 2 RLS policies
```

---

## 17. Definition of Done

### Core Payment Flow
- [ ] Builder completes Stripe Connect Express onboarding via API
- [ ] Client funds a milestone (Stripe PaymentIntent succeeds)
- [ ] Builder submits deliverable, client approves
- [ ] Transfer created to builder's Connect account with correct commission deduction
- [ ] Transaction record created with all amounts (gross, commission, net)
- [ ] Nightly reconciliation job runs without false positives on test data

### Milestones
- [ ] Single-milestone jobs work (auto-created milestone)
- [ ] Multi-milestone jobs work (client defines milestones, funds in order)
- [ ] Revision request flow works (max 2 per milestone enforced)
- [ ] Milestone state machine enforced at DB level (function + trigger)
- [ ] Job status correctly derived from milestone states

### Disputes
- [ ] Either party can open dispute on submitted milestone
- [ ] Evidence submission works (text + file uploads)
- [ ] Admin can resolve dispute (3 resolution types)
- [ ] Funds correctly distributed on resolution (refund or transfer)
- [ ] 30-day deadline enforced, escalation path to ARN documented
- [ ] Dispute evidence preserved immutably

### Messaging
- [ ] Message thread auto-created on application acceptance
- [ ] Text messages sent and received
- [ ] File attachments uploaded and downloadable
- [ ] System messages appear on milestone state changes
- [ ] Supabase Realtime delivers new messages to subscribed clients
- [ ] RLS prevents cross-thread access
- [ ] No messaging before application acceptance

### Reviews
- [ ] Both parties can submit review after job completion
- [ ] 14-day window enforced
- [ ] 24-hour hold before publication
- [ ] Self-review blocked (DB trigger)
- [ ] Fraud detection flags suspicious reviews
- [ ] Builder reputation (rating_avg, rating_count) updated by trigger
- [ ] Response mechanism works (one response per review)

### Search
- [ ] Full-text search on jobs returns relevant results
- [ ] All filters work: category, budget, skills, deadline
- [ ] Builder search works with rating, skills, availability filters
- [ ] Cursor-based pagination on all search endpoints

### Webhook Handling
- [ ] All required Stripe webhooks handled
- [ ] Idempotency layer prevents duplicate processing
- [ ] Failed webhook processing logged with raw event for replay
- [ ] Stripe account deactivation detected and handled (notifications + payout queue)

### DAC7
- [ ] Quarterly aggregation produces correct totals per builder
- [ ] Reportable threshold (30 tx / EUR 2000) correctly flagged
- [ ] Exchange rate fetched and stored
- [ ] Admin can view aggregations and approaching-threshold builders

### Manual Scans
- [ ] Client can order manual scan (with cooling-off consent)
- [ ] Payment processed via Stripe
- [ ] Admin sees pending orders in dashboard
- [ ] Admin can upload report and deliver to client
- [ ] Client can view/download report

### Email
- [ ] All event-triggered emails sent correctly
- [ ] Emails logged in email_notifications table
- [ ] Unsubscribe works for marketing emails
- [ ] Transactional emails delivered regardless of preferences

### Stripe Account Deactivation
- [ ] Detection via account.updated webhook
- [ ] Builder notified
- [ ] Active job clients notified
- [ ] Pending payouts queued (not lost)
- [ ] Reactivation processes queued payouts
- [ ] 21-day escalation path to admin

---

## 18. Character Panel Review Targets

**Pre-build panel should specifically verify:**
1. The separate charges + transfers pattern (not destination charges) for milestone escrow
2. The job/milestone state reconciliation logic (Finding #15 solution)
3. Stripe webhook idempotency implementation (Finding #8 solution)
4. Self-review detection for role=both users (Finding #13 solution)
5. The manual scan beta flow (is it minimal enough? too much scope?)
6. DAC7 exchange rate handling (ECB rate, caching, estimated fallback)
7. Message immutability enforcement (no UPDATE/DELETE RLS + no API endpoints)
8. Dispute evidence preservation (does it survive account deletion?)
9. The 24-hour review hold timing (is this enough for fraud detection?)
10. Billing: are manual scans billed to platform (not Connect)? Confirm Stripe integration split.
