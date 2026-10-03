# The Shipyard — Phase 1 Spec: Core Engine (v2 — Panel Reviewed)

> Function first. Every endpoint wired and tested. No CSS. No design.
> Backend only. API-driven. Ready for any frontend later.
> Reviewed by: Backend Architect, Supabase Architect, Peak Architect, Pessimist.
> All 42 findings incorporated. See `docs/phase-1-review-synthesis.md` for raw findings.

---

## Stack Decision

- **Runtime:** Next.js 15 (App Router) — API routes + future frontend in one repo
- **Database:** Supabase (PostgreSQL + Auth + RLS)
- **ORM:** Raw SQL via Supabase client (Drizzle optional later)
- **Auth:** Supabase Auth (email + BankID later)
- **Hosting:** Vercel (deploy when frontend ready, local dev until then)
- **Language:** TypeScript strict mode
- **Encryption:** Application-level AES-256-GCM (key in Vercel env, never in Supabase)

> Stack rationale: Same stack as Faver — Erik knows it, we know the gotchas, Supabase handles auth + RLS + realtime. No learning curve tax.

### Architecture Convention (Peak Architect)
Every API route file follows this pattern — zero business logic in route files:
```
auth check → input validation → one lib/ function call → response mapping
```
All domain logic lives in `src/lib/`. Routes are thin wires.

---

## Supabase Client Convention (Supabase Architect)

Two clients, never mixed:
```typescript
// lib/supabase/client.ts — browser/user context, RLS applies
export const supabase = createBrowserClient(...)

// lib/supabase/server.ts — server context, RLS applies via user JWT
export const createServerClient = (...)

// lib/supabase/admin.ts — service role, bypasses RLS
// ONLY used for: audit_log writes, tax profile encryption, admin operations
// NEVER exposed to client. Key is NOT NEXT_PUBLIC_ prefixed.
export const supabaseAdmin = createClient(url, SUPABASE_SERVICE_ROLE_KEY)
```

---

## Encryption Strategy (Supabase Architect + Pessimist)

### Application-Level AES-256-GCM
Encrypt in API route BEFORE data hits Supabase. Decrypt in API route when reading.
Key lives in Vercel environment variables only. Even a full DB dump is useless.

```typescript
// lib/encryption.ts
// AES-256-GCM with random IV
// Format: IV (16 bytes) || ciphertext || auth tag (16 bytes) — packed into single BYTEA
// tax_id_hash: SHA-256 for dedup/lookup without decryption
```

### Key Versioning (Pessimist finding — CRITICAL)
Envelope encryption scheme:
- Each value encrypted with a data encryption key (DEK)
- DEK encrypted with a key encryption key (KEK) stored in secrets manager
- `encryption_key_version INTEGER` column on builder_tax_profiles
- NEVER rotate keys without re-encrypting all existing data
- Pre-DAC7-report validation: test-decrypt every reportable builder's TIN one week before filing

---

## Data Model (Compliance-First Schema — v2)

### Changes from v1 (panel findings applied):
- ✅ ON DELETE CASCADE → RESTRICT on compliance tables (Finding #1)
- ✅ Soft deletes via deleted_at on profiles (Finding #1)
- ✅ Removed disputed from job status (Finding #6)
- ✅ Added expired to job status (Finding #25)
- ✅ Removed Phase 2 placeholder columns from builder_profiles (Finding #9)
- ✅ Added partial unique index for one accepted app per job (Finding #2)
- ✅ proposed_timeline as INTEGER days + TEXT note (Finding #10)
- ✅ categories reference table (Finding #11)
- ✅ content_snapshot JSONB on content_reports (Finding #18)
- ✅ Budget validation constraint (Finding from Backend Arch)
- ✅ email mirrored on profiles (Finding #27)
- ✅ encryption_key_version on tax profiles (Finding #4)
- ✅ accepted_application_id on jobs (Finding from Backend Arch)
- ✅ legal_basis on user_consents (Finding #35)

### Extensions

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;  -- for future text search
```

### Categories Reference Table

```sql
CREATE TABLE public.categories (
    id TEXT PRIMARY KEY,               -- 'landing_page', 'mvp', etc.
    display_name TEXT NOT NULL,        -- 'Landing Page', 'MVP', etc.
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed data
INSERT INTO public.categories (id, display_name, sort_order) VALUES
    ('landing_page', 'Landing Page', 1),
    ('mvp', 'MVP / Prototype', 2),
    ('web_app', 'Web Application', 3),
    ('mobile_app', 'Mobile App', 4),
    ('automation', 'Automation / Scripts', 5),
    ('api_backend', 'API / Backend', 6),
    ('design_to_code', 'Design to Code', 7),
    ('bug_fix', 'Bug Fix / Debugging', 8),
    ('other', 'Other', 99);
```

### Core Tables

```sql
-- USERS (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
    email TEXT NOT NULL,               -- mirrored from auth.users via trigger (Finding #27)
    role TEXT NOT NULL CHECK (role IN ('client', 'builder', 'both')),
    display_name TEXT NOT NULL,
    legal_first_name TEXT,
    legal_last_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    country TEXT NOT NULL DEFAULT 'SE',
    deleted_at TIMESTAMPTZ,            -- soft delete, NOT cascade (Finding #1)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- BUILDER-SPECIFIC PROFILE
CREATE TABLE public.builder_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    headline TEXT,
    skills TEXT[] DEFAULT '{}',
    portfolio_urls TEXT[] DEFAULT '{}',
    hourly_rate_min INTEGER,           -- builder sets own price (legally required)
    hourly_rate_max INTEGER,
    availability TEXT CHECK (availability IN ('available', 'busy', 'unavailable')),
    verification_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected', 'suspended')),
    verified_at TIMESTAMPTZ,
    -- NOTE: rating_avg, rating_count, total_jobs_completed, total_earnings_cents
    -- deliberately omitted. Added in Phase 2 migration alongside reviews/transactions.
    -- scan_jobs_count, scan_pass_count added in Phase 3 (Peak Architect ceiling finding).
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id)
);
ALTER TABLE public.builder_profiles ENABLE ROW LEVEL SECURITY;

-- TAX COMPLIANCE (DAC7 + F-skatt)
-- SENSITIVE: application-level AES-256-GCM encryption. Key in Vercel env only.
-- Tax profile writes go through API route → encrypt → service role insert.
-- RLS blocks direct client INSERT to prevent unencrypted writes.
CREATE TABLE public.builder_tax_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    builder_profile_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE RESTRICT,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('individual', 'sole_trader', 'company')),
    tax_id_encrypted BYTEA,            -- AES-256-GCM: IV (16) || ciphertext || tag (16)
    tax_id_hash TEXT,                  -- SHA-256 for dedup/lookup without decryption
    tax_id_type TEXT CHECK (tax_id_type IN ('personnummer', 'org_number', 'foreign_tin')),
    tax_id_country TEXT NOT NULL DEFAULT 'SE',
    encryption_key_version INTEGER NOT NULL DEFAULT 1,  -- for key rotation (Finding #4)
    vat_number TEXT,
    entity_name TEXT,
    org_number_encrypted BYTEA,
    address_street TEXT NOT NULL,
    address_city TEXT NOT NULL,
    address_postal TEXT NOT NULL,
    address_country TEXT NOT NULL DEFAULT 'SE',
    date_of_birth DATE,
    fskatt_status TEXT CHECK (fskatt_status IN ('verified', 'not_verified', 'revoked', 'not_applicable')),
    fskatt_verified_at TIMESTAMPTZ,
    verification_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'failed_attempt_1', 'failed_attempt_2', 'blocked', 'reported')),
    verification_method TEXT,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(builder_profile_id)
);
ALTER TABLE public.builder_tax_profiles ENABLE ROW LEVEL SECURITY;

-- JOBS
CREATE TABLE public.jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category_id TEXT NOT NULL REFERENCES public.categories(id),  -- FK to categories (Finding #11)
    budget_type TEXT NOT NULL CHECK (budget_type IN ('fixed', 'hourly', 'negotiable')),
    budget_min_cents INTEGER,
    budget_max_cents INTEGER,
    currency TEXT NOT NULL DEFAULT 'SEK',
    deadline DATE,
    skills_required TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'open', 'in_progress', 'completed', 'cancelled', 'expired')),
        -- NOTE: 'disputed' deliberately removed (Finding #6). Added in Phase 2
        -- alongside milestone-level dispute resolution.
        -- 'expired' added (Finding #25) — set by cron when deadline passes with no accepted app.
    visibility TEXT NOT NULL DEFAULT 'public'
        CHECK (visibility IN ('public', 'invite_only', 'unlisted')),
    applications_count INTEGER NOT NULL DEFAULT 0,  -- maintained by trigger (Finding #17)
    hired_builder_id UUID REFERENCES public.builder_profiles(id),
    accepted_application_id UUID,      -- set on accept, FK added after applications table
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Budget validation: non-negotiable jobs must have at least min budget (Backend Arch)
    CHECK (budget_type = 'negotiable' OR budget_min_cents IS NOT NULL)
);
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- APPLICATIONS (builder applies to job)
CREATE TABLE public.applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE RESTRICT,
    builder_id UUID NOT NULL REFERENCES public.builder_profiles(id) ON DELETE RESTRICT,
    cover_letter TEXT NOT NULL,
    proposed_price_cents INTEGER NOT NULL,     -- builder sets own price (legal requirement)
    proposed_currency TEXT NOT NULL DEFAULT 'SEK',
    proposed_timeline_days INTEGER,            -- sortable/filterable (Finding #10)
    proposed_timeline_note TEXT,               -- human-readable: "About 2 weeks"
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(job_id, builder_id)
);
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Add deferred FK from jobs to applications (circular reference)
ALTER TABLE public.jobs
    ADD CONSTRAINT fk_jobs_accepted_application
    FOREIGN KEY (accepted_application_id) REFERENCES public.applications(id);

-- CRITICAL: Only ONE accepted application per job (Finding #2 — Pessimist race condition fix)
CREATE UNIQUE INDEX idx_one_accepted_per_job
    ON public.applications(job_id) WHERE status = 'accepted';

-- CONSENT MANAGEMENT (GDPR)
CREATE TABLE public.user_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    consent_type TEXT NOT NULL
        CHECK (consent_type IN ('terms_of_service', 'privacy_policy', 'marketing_email', 'analytics_cookies', 'scan_processing')),
    legal_basis TEXT NOT NULL DEFAULT 'consent'
        CHECK (legal_basis IN ('consent', 'contract', 'legal_obligation')),
        -- Finding #35: ToS/privacy = 'contract' basis, marketing = 'consent' basis
        -- Contract-basis consents cannot be withdrawn while active transactions exist
    granted BOOLEAN NOT NULL,
    granted_at TIMESTAMPTZ,
    withdrawn_at TIMESTAMPTZ,
    consent_method TEXT NOT NULL,
    consent_version TEXT NOT NULL,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.user_consents ENABLE ROW LEVEL SECURITY;

-- CONTENT REPORTS (DSA)
CREATE TABLE public.content_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID REFERENCES public.profiles(id),
    content_type TEXT NOT NULL CHECK (content_type IN ('job', 'application', 'builder_profile', 'review', 'other')),
    content_id UUID NOT NULL,          -- polymorphic, no FK (validated in app layer)
    content_snapshot JSONB,            -- snapshot of reported content at time of report (Finding #18)
                                       -- preserves DSA audit trail even if content is later deleted
    reason TEXT NOT NULL,
    evidence TEXT,
    status TEXT NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'under_review', 'resolved_action', 'resolved_no_action', 'appealed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.content_report_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.content_reports(id) ON DELETE RESTRICT,
    decision TEXT NOT NULL CHECK (decision IN ('content_removed', 'user_warned', 'user_suspended', 'no_action')),
    rationale TEXT NOT NULL,
    decided_by UUID NOT NULL,
    decided_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.content_report_decisions ENABLE ROW LEVEL SECURITY;

-- AUDIT LOG (append-only, never delete, never update)
CREATE TABLE public.audit_log (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,
    actor_id UUID,
    actor_type TEXT NOT NULL DEFAULT 'user'
        CHECK (actor_type IN ('user', 'system', 'admin', 'cron')),
    target_type TEXT,
    target_id UUID,
    metadata JSONB DEFAULT '{}',       -- typed per event_type (see types/audit-events.ts)
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
-- NOTE: Realtime MUST be disabled on audit_log and builder_tax_profiles (Finding #26)
```

### Indexes

```sql
-- Jobs
CREATE INDEX idx_jobs_open_category_created ON public.jobs(category_id, created_at DESC)
    WHERE status = 'open';                                    -- compound for main browse query
CREATE INDEX idx_jobs_client ON public.jobs(client_id);
CREATE INDEX idx_jobs_budget ON public.jobs(budget_min_cents, budget_max_cents)
    WHERE status = 'open';                                    -- Phase 2 budget filtering
CREATE INDEX idx_jobs_skills ON public.jobs USING GIN(skills_required)
    WHERE status = 'open';                                    -- Finding #16: skill matching

-- Applications
CREATE INDEX idx_applications_job ON public.applications(job_id);
CREATE INDEX idx_applications_builder ON public.applications(builder_id);
CREATE INDEX idx_applications_status ON public.applications(status);

-- Builder profiles
CREATE INDEX idx_builder_skills ON public.builder_profiles USING GIN(skills);  -- Finding #16

-- Audit log
CREATE INDEX idx_audit_log_event ON public.audit_log(event_type);
CREATE INDEX idx_audit_log_actor ON public.audit_log(actor_id);
CREATE INDEX idx_audit_log_created ON public.audit_log(created_at);
CREATE INDEX idx_audit_log_target ON public.audit_log(target_type, target_id, created_at DESC);

-- Compliance
CREATE INDEX idx_content_reports_status ON public.content_reports(status);
CREATE INDEX idx_content_reports_queue ON public.content_reports(status, created_at)
    WHERE status IN ('open', 'under_review');                 -- admin queue
CREATE INDEX idx_user_consents_user ON public.user_consents(user_id);
CREATE INDEX idx_user_consents_user_type ON public.user_consents(user_id, consent_type, created_at DESC);
CREATE INDEX idx_builder_tax_hash ON public.builder_tax_profiles(tax_id_hash);

-- Soft delete filter (used in most queries)
CREATE INDEX idx_profiles_active ON public.profiles(id) WHERE deleted_at IS NULL;
```

---

## Functions & Triggers

### Auto-update timestamps (Supabase Architect)
```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

-- Applied to all mutable tables
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.builder_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.builder_tax_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### Auto-create profile on signup (Supabase Architect)
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, role, display_name, country)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(
            NULLIF(NEW.raw_user_meta_data ->> 'role', 'admin'),  -- reject admin role
            'client'
        ),
        COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)),
        COALESCE(NEW.raw_user_meta_data ->> 'country', 'SE')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Prevent self-application (Supabase Architect)
```sql
CREATE OR REPLACE FUNCTION check_no_self_application()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.jobs j
        JOIN public.builder_profiles bp ON bp.id = NEW.builder_id
        WHERE j.id = NEW.job_id AND j.client_id = bp.user_id
    ) THEN
        RAISE EXCEPTION 'Cannot apply to your own job';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER prevent_self_application
    BEFORE INSERT ON public.applications
    FOR EACH ROW EXECUTE FUNCTION check_no_self_application();
```

### Application counter (atomic, trigger-based — Finding #17)
```sql
CREATE OR REPLACE FUNCTION update_application_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.jobs SET applications_count = applications_count + 1
        WHERE id = NEW.job_id;
    ELSIF TG_OP = 'UPDATE' AND OLD.status != 'withdrawn' AND NEW.status = 'withdrawn' THEN
        UPDATE public.jobs SET applications_count = applications_count - 1
        WHERE id = NEW.job_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_job_application_count
    AFTER INSERT OR UPDATE ON public.applications
    FOR EACH ROW EXECUTE FUNCTION update_application_count();
```

### Job status state machine (Peak Architect — CRITICAL Finding #3)
```sql
-- All status changes MUST go through this function. Never direct UPDATE.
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
    -- Lock the row to prevent concurrent transitions (Finding #19)
    SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Job not found: %', p_job_id;
    END IF;

    -- Validate transition
    v_valid := CASE v_job.status
        WHEN 'draft' THEN p_new_status IN ('open', 'cancelled')
        WHEN 'open' THEN p_new_status IN ('in_progress', 'cancelled', 'expired')
        WHEN 'in_progress' THEN p_new_status IN ('completed', 'cancelled')
        WHEN 'completed' THEN false  -- terminal
        WHEN 'cancelled' THEN false  -- terminal
        WHEN 'expired' THEN p_new_status IN ('open')  -- can reopen expired jobs
        ELSE false
    END;

    IF NOT v_valid THEN
        RAISE EXCEPTION 'Invalid transition: % → %', v_job.status, p_new_status;
    END IF;

    -- Apply transition
    UPDATE public.jobs
    SET status = p_new_status,
        completed_at = CASE WHEN p_new_status = 'completed' THEN now() ELSE completed_at END
    WHERE id = p_job_id
    RETURNING * INTO v_job;

    -- Audit log (via service role, called from app layer)
    -- The calling API route is responsible for audit logging.

    RETURN v_job;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Audit log immutability (Supabase Architect — 3-layer protection)
```sql
-- Layer 1: RLS (see RLS section)
-- Layer 2: REVOKE
REVOKE DELETE ON public.audit_log FROM public;
REVOKE DELETE ON public.audit_log FROM authenticated;
REVOKE DELETE ON public.audit_log FROM anon;
REVOKE UPDATE ON public.audit_log FROM public;
REVOKE UPDATE ON public.audit_log FROM authenticated;
REVOKE UPDATE ON public.audit_log FROM anon;

-- Layer 3: Trigger (the real guard — works even against service_role)
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit log records cannot be modified or deleted';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER no_update_audit_log BEFORE UPDATE ON public.audit_log
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
CREATE TRIGGER no_delete_audit_log BEFORE DELETE ON public.audit_log
    FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
```

---

## RLS Policies (Supabase Architect — complete SQL)

> Admin role checked via `(auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'`
> Admin role MUST be set via app_metadata (not raw_user_meta_data — users can self-edit that).
> Set via: `supabase.auth.admin.updateUserById(id, { app_metadata: { role: 'admin' } })`

### profiles
```sql
CREATE POLICY "profiles_select_public" ON public.profiles
    FOR SELECT USING (deleted_at IS NULL);  -- hide soft-deleted
CREATE POLICY "profiles_select_own_deleted" ON public.profiles
    FOR SELECT USING (auth.uid() = id);     -- owner sees own even if deleted
CREATE POLICY "profiles_insert_self" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id AND deleted_at IS NULL);
-- No DELETE policy — soft delete only via PATCH deleted_at
```

### builder_profiles
```sql
CREATE POLICY "builder_profiles_select_public" ON public.builder_profiles
    FOR SELECT USING (true);
CREATE POLICY "builder_profiles_insert_own" ON public.builder_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "builder_profiles_update_own" ON public.builder_profiles
    FOR UPDATE USING (auth.uid() = user_id);
```

### builder_tax_profiles (SENSITIVE)
```sql
-- Builder reads own (decrypted via API route, not raw BYTEA)
CREATE POLICY "tax_profiles_select_own" ON public.builder_tax_profiles
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.builder_profiles bp
                WHERE bp.id = builder_tax_profiles.builder_profile_id
                AND bp.user_id = auth.uid())
    );
-- Admin reads all (for verification queue)
CREATE POLICY "tax_profiles_select_admin" ON public.builder_tax_profiles
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
-- Admin updates verification status
CREATE POLICY "tax_profiles_update_admin" ON public.builder_tax_profiles
    FOR UPDATE USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
-- INSERT blocked at RLS — all inserts go through service role (encryption required)
CREATE POLICY "tax_profiles_insert_blocked" ON public.builder_tax_profiles
    FOR INSERT WITH CHECK (false);
```

### jobs
```sql
CREATE POLICY "jobs_select_public" ON public.jobs
    FOR SELECT USING (visibility = 'public' AND status IN ('open', 'in_progress', 'completed'));
CREATE POLICY "jobs_select_own" ON public.jobs
    FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "jobs_select_hired_builder" ON public.jobs
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.builder_profiles bp
                WHERE bp.id = jobs.hired_builder_id AND bp.user_id = auth.uid())
    );
CREATE POLICY "jobs_select_admin" ON public.jobs
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "jobs_insert_client" ON public.jobs
    FOR INSERT WITH CHECK (
        auth.uid() = client_id
        AND EXISTS (SELECT 1 FROM public.profiles p
                    WHERE p.id = auth.uid() AND p.role IN ('client', 'both')
                    AND p.deleted_at IS NULL)
    );
CREATE POLICY "jobs_update_own" ON public.jobs
    FOR UPDATE USING (auth.uid() = client_id);
```

### applications
```sql
CREATE POLICY "applications_select_job_owner" ON public.applications
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.jobs j
                WHERE j.id = applications.job_id AND j.client_id = auth.uid())
    );
CREATE POLICY "applications_select_own" ON public.applications
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.builder_profiles bp
                WHERE bp.id = applications.builder_id AND bp.user_id = auth.uid())
    );
CREATE POLICY "applications_insert_builder" ON public.applications
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM public.builder_profiles bp
                WHERE bp.id = applications.builder_id AND bp.user_id = auth.uid())
    );
CREATE POLICY "applications_update_job_owner" ON public.applications
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.jobs j
                WHERE j.id = applications.job_id AND j.client_id = auth.uid())
    );
CREATE POLICY "applications_update_own" ON public.applications
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM public.builder_profiles bp
                WHERE bp.id = applications.builder_id AND bp.user_id = auth.uid())
    );
CREATE POLICY "applications_select_admin" ON public.applications
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

### user_consents
```sql
CREATE POLICY "consents_select_own" ON public.user_consents
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "consents_insert_own" ON public.user_consents
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "consents_update_own" ON public.user_consents
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "consents_select_admin" ON public.user_consents
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

### content_reports + decisions
```sql
CREATE POLICY "reports_select_own" ON public.content_reports
    FOR SELECT USING (auth.uid() = reporter_id);
CREATE POLICY "reports_insert_auth" ON public.content_reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id OR reporter_id IS NULL);
CREATE POLICY "reports_select_admin" ON public.content_reports
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "report_decisions_admin_select" ON public.content_report_decisions
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "report_decisions_admin_insert" ON public.content_report_decisions
    FOR INSERT WITH CHECK (
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
        AND auth.uid() = decided_by
    );
-- DSA transparency: reporter can see decisions on their own reports
CREATE POLICY "report_decisions_select_reporter" ON public.content_report_decisions
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.content_reports cr
                WHERE cr.id = content_report_decisions.report_id
                AND cr.reporter_id = auth.uid())
    );
```

### audit_log
```sql
CREATE POLICY "audit_log_select_admin" ON public.audit_log
    FOR SELECT USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
CREATE POLICY "audit_log_insert_blocked" ON public.audit_log
    FOR INSERT WITH CHECK (false);  -- all inserts via service role (bypasses RLS)
```

---

## Typed Audit Events (Peak Architect — Finding #34)

Define expected metadata shapes per event type in `src/types/audit-events.ts`:

```typescript
export type AuditEventType =
    | 'user.signup'
    | 'user.signin'
    | 'user.signout'
    | 'user.profile_updated'
    | 'user.deletion_requested'
    | 'user.deletion_blocked'         // active jobs prevent deletion
    | 'builder.profile_created'
    | 'builder.tax_profile_submitted'
    | 'builder.tax_profile_verified'  // by admin
    | 'builder.tax_profile_rejected'
    | 'builder.fskatt_checked'
    | 'job.created'
    | 'job.published'                 // draft → open
    | 'job.status_changed'           // { from: string, to: string, reason?: string }
    | 'job.edited'                   // { fields_changed: string[] }
    | 'application.submitted'
    | 'application.shortlisted'
    | 'application.accepted'         // { rejected_count: number }
    | 'application.rejected'
    | 'application.withdrawn'
    | 'consent.granted'              // { type: string, version: string }
    | 'consent.withdrawn'            // { type: string }
    | 'report.filed'                 // { content_type: string, content_id: string }
    | 'report.decided'               // { decision: string }
    | 'admin.builder_verified'
    | 'admin.builder_rejected'
    | 'admin.report_decided';

export interface AuditEventMetadata {
    'job.status_changed': { from: string; to: string; reason?: string };
    'job.edited': { fields_changed: string[] };
    'application.accepted': { rejected_count: number };
    'consent.granted': { type: string; version: string };
    'consent.withdrawn': { type: string; blocked_reason?: string };
    'report.filed': { content_type: string; content_id: string };
    'report.decided': { decision: string; rationale_preview: string };
    // ... extend per event type
}
```

---

## API Routes (Phase 1 Scope — v2)

### Auth
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/auth/signup` | Create account with role | 5/min/IP |
| POST | `/api/auth/signin` | Email + password sign in | 5/min/IP |
| POST | `/api/auth/signout` | Sign out | 10/min/user |
| GET | `/api/auth/me` | Current user profile | 60/min/user |

### Profiles
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/profiles/[id]` | Public profile view | 60/min/user |
| PATCH | `/api/profiles/me` | Update own profile | 10/min/user |
| POST | `/api/builder-profiles` | Create builder profile | 5/min/user |
| PATCH | `/api/builder-profiles/me` | Update builder profile | 10/min/user |
| GET | `/api/builder-profiles/[id]` | Public builder profile | 60/min/user |

### Builder KYC / Tax
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/builder/tax-profile` | Submit tax info (encrypted at rest) | 3/min/user |
| GET | `/api/builder/tax-profile/status` | Check verification status | 60/min/user |
| POST | `/api/builder/verify-fskatt` | Trigger F-skatt verification | 3/min/user |

### Jobs
| Method | Route | Description | Pagination | Rate Limit |
|--------|-------|-------------|------------|------------|
| POST | `/api/jobs` | Create job (client only) | — | 5/min/user |
| GET | `/api/jobs` | List open jobs (filter: category, budget, skills) | cursor+limit | 60/min/user |
| GET | `/api/jobs/[id]` | Job detail | — | 60/min/user |
| PATCH | `/api/jobs/[id]` | Edit job (owner only, draft/open only) | — | 10/min/user |
| POST | `/api/jobs/[id]/publish` | Publish: draft → open | — | 5/min/user |
| POST | `/api/jobs/[id]/cancel` | Cancel job (Finding #8: not DELETE) | — | 5/min/user |
| POST | `/api/jobs/[id]/complete` | Mark completed (triggers state machine) | — | 5/min/user |
| GET | `/api/jobs/my` | My posted jobs (client) | cursor+limit | 60/min/user |

### Applications
| Method | Route | Description | Pagination | Rate Limit |
|--------|-------|-------------|------------|------------|
| POST | `/api/jobs/[id]/apply` | Apply (builder only, verified only) | — | 5/min/user |
| GET | `/api/jobs/[id]/applications` | List apps (job owner only) | cursor+limit | 60/min/user |
| PATCH | `/api/applications/[id]` | Shortlist OR reject ONLY (Finding #22) | — | 10/min/user |
| POST | `/api/applications/[id]/accept` | Accept (side effects: reject others, update job) | — | 5/min/user |
| POST | `/api/applications/[id]/withdraw` | Withdraw (Finding #8: not DELETE) | — | 5/min/user |
| GET | `/api/applications/my` | My applications (builder) | cursor+limit | 60/min/user |

### Content Reports (DSA)
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/reports` | File a content report (with snapshot) | 5/min/user |
| GET | `/api/reports/my` | My filed reports + status | 60/min/user |

### Consent
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| POST | `/api/consent` | Record consent (type + version + legal_basis) | 10/min/user |
| GET | `/api/consent/my` | My consent records | 60/min/user |
| POST | `/api/consent/withdraw` | Withdraw (blocked for contract-basis during active tx) | 5/min/user |

### Admin (Finding #5)
| Method | Route | Description | Rate Limit |
|--------|-------|-------------|------------|
| GET | `/api/admin/audit-log` | Query audit log (paginated, filterable) | 60/min/admin |
| GET | `/api/admin/builders/pending` | List builders awaiting KYC verification | 60/min/admin |
| POST | `/api/admin/builders/[id]/verify` | Approve builder verification | 10/min/admin |
| POST | `/api/admin/builders/[id]/reject` | Reject builder verification | 10/min/admin |
| GET | `/api/admin/reports` | List open content reports | 60/min/admin |
| POST | `/api/admin/reports/[id]/decide` | Record decision on report | 10/min/admin |

---

## Business Rules (Enforced in Backend + Database)

1. **Builder can't apply without verified tax profile** — check `builder_tax_profiles.verification_status = 'verified'` in API route
2. **Builder can't apply to own jobs** — DB trigger `check_no_self_application()` (Finding #13)
3. **One application per builder per job** — unique constraint `(job_id, builder_id)`
4. **Only ONE accepted application per job** — partial unique index (Finding #2)
5. **Job status transitions enforced by `transition_job_status()` function** — not prose (Finding #3)
6. **Only draft/open jobs can be edited** — reject PATCH on in_progress/completed/cancelled/expired
7. **Accepting an application** wraps in transaction with `SELECT ... FOR UPDATE`:
   - Check app status is `pending` or `shortlisted` (Finding #21)
   - Set app to `accepted`, set job.accepted_application_id
   - Transition job to `in_progress` via state machine function
   - Reject all other pending/shortlisted applications
   - All or nothing — atomic
8. **Builder sets own price** — `proposed_price_cents` is builder-controlled (legal requirement)
9. **Every state change → audit_log** — via `logAudit()` helper using service role
10. **Consent for ToS + privacy policy required at signup** — block account creation without it
11. **Marketing consent is separate, opt-in, unchecked by default**
12. **Account deletion blocked while jobs are `in_progress`** — return clear error (Finding from Pessimist #4)
13. **Content reports include snapshot** of reported content at filing time (Finding #18)
14. **PATCH on applications only allows `shortlisted` and `rejected`** — accept is a separate endpoint (Finding #22)
15. **Soft deletes on profiles** — set `deleted_at`, never hard delete in Phase 1 (Finding #1)

---

## Rate Limiting Strategy (Finding #20)

Implement via Vercel Edge Middleware or `next-rate-limit`:
- **Auth endpoints:** 5 requests/min per IP
- **Write endpoints:** 5-10 requests/min per authenticated user
- **Read endpoints:** 60 requests/min per authenticated user
- **Admin endpoints:** 60 requests/min per admin user

---

## Migration File Order (Supabase Architect)

```
supabase/migrations/
├── 20260402000001_extensions.sql              — pgcrypto, pg_trgm
├── 20260402000002_core_tables.sql             — profiles, builder_profiles, builder_tax_profiles
│                                                 (ENABLE RLS inline, ON DELETE RESTRICT)
├── 20260402000003_categories_seed.sql         — categories table + seed data
├── 20260402000004_marketplace_tables.sql      — jobs, applications, partial unique index
│                                                 (deferred FK for accepted_application_id)
├── 20260402000005_compliance_tables.sql       — user_consents, content_reports, decisions, audit_log
├── 20260402000006_indexes.sql                 — all indexes including GIN on skills
├── 20260402000007_rls_policies.sql            — all RLS policies
├── 20260402000008_functions_triggers.sql      — handle_new_user, update_updated_at,
│                                                 check_no_self_application, update_application_count,
│                                                 transition_job_status, prevent_audit_log_mutation
└── 20260402000009_audit_log_protection.sql    — REVOKE DELETE/UPDATE on audit_log
```

**Critical rule:** `ENABLE ROW LEVEL SECURITY` goes in the same migration as `CREATE TABLE`.

---

## Phase 1 Character Dispatch Plan (updated)

**Pre-build review: COMPLETED ✅**

| Character | Status | Key Findings |
|-----------|--------|-------------|
| Backend Architect | ✅ Done | Cascade delete, missing admin endpoints, pagination, state gaps |
| Supabase Architect | ✅ Done | Full RLS SQL, encryption strategy, auth trigger, admin role security |
| Peak Architect | ✅ Done | Health score vector, manual scan validation, moat layers, state machine |
| Pessimist | ✅ Done | 16 failure scenarios, race conditions, compliance bombs |

**Post-build review (after implementation):**

| Character | Role | What They Check |
|-----------|------|-----------------|
| **Elliot Alderson** | Security audit | Auth bypass, injection, broken access control, RLS leaks |
| **Paragraf-Ryttaren** | Legal compliance | Does the code match what the law requires? |

---

## Phase 1 Definition of Done

- [ ] All tables created in Supabase with proper constraints + RESTRICT (not CASCADE)
- [ ] RLS policies active on all tables (from Supabase Architect's complete SQL)
- [ ] All triggers operational: updated_at, handle_new_user, self-application prevention, application counter, audit log immutability
- [ ] State machine function enforces valid transitions (not just CHECK constraint)
- [ ] Application-level AES-256-GCM encryption working for tax IDs
- [ ] Encryption key versioning strategy implemented
- [ ] All API routes wired and returning correct responses
- [ ] Cursor-based pagination on all list endpoints
- [ ] Rate limiting active on all endpoint classes
- [ ] Auth flow works: signup → signin → protected routes → role assignment
- [ ] Admin role assignment via app_metadata (never raw_user_meta_data)
- [ ] Builder KYC flow: submit → encrypt → store → admin verifies → status update
- [ ] Admin verification queue: list pending → approve/reject → audit log
- [ ] Job lifecycle: create → publish → apply → accept (atomic) → in_progress → complete
- [ ] Accept is atomic: locks row, validates state, rejects others, transitions job
- [ ] Partial unique index prevents double-accept race condition
- [ ] Soft delete on profiles: blocks deletion during active jobs
- [ ] Audit log captures every state change with typed metadata
- [ ] Consent recorded at signup (ToS/privacy = contract basis, marketing = consent basis)
- [ ] Content reports include content snapshot for DSA trail
- [ ] Admin report queue: list open → decide → audit log
- [ ] Typed audit event schemas in types/audit-events.ts
- [ ] No frontend — all tested via API calls / curl / Postman
- [ ] Post-build: Elliot Alderson security audit passed
- [ ] Post-build: Paragraf-Ryttaren legal compliance audit passed

---

## What Phase 1 Does NOT Include

- No payment/billing (Phase 2)
- No scan packages (Phase 3)
- No frontend/design (Phase 5)
- No BankID integration (Phase 2 — use ID upload for now)
- No automated F-skatt API check (manual verification for now, automated in Phase 4)
- No email notifications (Phase 2)
- No rating/review system (Phase 2)
- No search beyond basic category/skills/budget filtering (Phase 2)
- No messaging (Phase 2)
- No dispute resolution (Phase 2 — `disputed` status deliberately excluded)
- No automated data retention/deletion (Phase 4)

---

## Forward-Compatibility Notes (for future phases)

These decisions are made now to avoid breaking migrations later:

| Decision | Phase It Serves | Why Now |
|----------|----------------|---------|
| `deleted_at` on profiles | Phase 4 (GDPR deletion) | Avoids CASCADE → RESTRICT migration on live data |
| `accepted_application_id` on jobs | Phase 2 (milestones reference the accepted app) | Avoids backfill |
| `encryption_key_version` on tax profiles | Phase 4 (key rotation) | Cannot add versioning after encryption without re-encrypting everything |
| `legal_basis` on user_consents | Phase 4 (consent withdrawal logic) | Avoids consent type reclassification migration |
| `content_snapshot` on content_reports | Phase 4 (DSA transparency) | Cannot reconstruct snapshots after content is deleted |
| Categories reference table | Phase 5 (SEO category landing pages) | Free-text categories can't power SEO |
| GIN indexes on skills | Phase 2 (skill-based matching) | Index on empty table is instant; on 10K rows it locks |
| Typed audit events | Phase 4 (admin dashboard queries) | Untyped JSONB becomes archaeology |
