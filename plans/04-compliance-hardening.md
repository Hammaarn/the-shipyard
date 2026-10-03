# The Shipyard — Phase 4 Spec: Compliance Hardening & Automation

> STATUS: Expanded spec. Decisions locked. Ready for pre-build panel.
> Depends on: Phase 3 complete (scan data needs compliance automation).
> Pre-build panel: Compliance Officer (full walkthrough), Nadia Vasquez (execution verification)
> Post-build panel: Swedish Legal (final review before launch)

---

## Design Principle

Everything manual becomes automated. Everything required becomes provable.
But: automated compliance must verify OUTCOMES, not just EXECUTION (Truman finding).

**Truman's Rule:** Every automated check needs an external reference point. A system that verifies itself is a system that passes itself. Green dashboards built from self-referencing metrics are Seahaven patterns.

---

## Product Decisions (All Resolved — Session #106)

| Decision | Answer | Rationale |
|----------|--------|-----------|
| F-skatt verification | Self-declaration + ToS | Platform is marketplace, not employer. Builder responsible for own tax status. DAC7 = report TIN, not verify F-skatt. |
| DSA transparency | Log from day 1, publish when required | Build real capability (decision logging), not premature reports |
| GDPR DPO | Internal role, not formal DPO | Small team. Document responsible person with contact details |
| Stripe DPA | Confirm standard Stripe Connect DPA | Admin task — accept Stripe's standard agreement, save to compliance register |
| Retention periods | Cite actual law per data type | No guessing — every retention rule references specific SFS/EU article |

---

## Scope

### 1. GDPR Article 30 Processing Register (FOUNDATION — BUILD FIRST)

Before any other compliance feature, document all processing activities:

```sql
CREATE TABLE public.processing_register (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    process_name TEXT NOT NULL,                    -- e.g., 'builder_kyc', 'scan_code_submission'
    data_categories TEXT[] NOT NULL,               -- e.g., {'personnummer', 'email', 'code_files'}
    legal_basis TEXT NOT NULL,                     -- contract|consent|legitimate_interest|legal_obligation
    retention_period TEXT NOT NULL,                -- e.g., '7 years (Bokföringslag 7 kap. 2§)'
    storage_location TEXT NOT NULL,                -- e.g., 'Supabase EU-west, encrypted at rest'
    recipients TEXT[],                             -- e.g., {'Stripe (DPA signed)', 'Skatteverket (DAC7)'}
    security_measures TEXT NOT NULL,               -- e.g., 'AES-256, RLS, audit log'
    dpia_required BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Minimum entries at launch:**
1. Builder KYC + TIN → encrypted, 7 years (Bokföringslag 7 kap. 2§)
2. Client identity → encrypted, contract duration + 3 years
3. Transaction records → encrypted, 7 years (Bokföringslag 7 kap. 2§)
4. Dispute data → encrypted, 3 years (preskriptionstid)
5. Scan code submissions → encrypted, 30 days then deleted
6. Scan reports → encrypted, 1 year or until builder deletes
7. Messages → encrypted, contract duration + 1 year
8. AI scan inputs/outputs → documented per AI Act Article 50

### 2. DAC7 Annual Reporting

**Obligation:** Report all builder transactions to Skatteverket annually (due Jan 31).

**What we collect at onboarding:**
- Builder TIN (personnummer or organisationsnummer)
- Legal name, address
- Self-declaration: "I confirm I am responsible for my own tax obligations" (checkbox + timestamp)

**What we DON'T do:**
- ~~F-skatt verification~~ — builder's responsibility, not ours
- ~~Quarterly re-checks~~ — unnecessary for marketplace platform
- ~~Skatteverket API integration~~ — doesn't exist and isn't needed

**Schema:**
```sql
CREATE TABLE public.dac7_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tax_year INT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'validated', 'submitted', 'accepted', 'rejected')),
    xml_content TEXT,                              -- generated Skatteverket XML
    validation_errors JSONB,
    submitted_at TIMESTAMPTZ,
    skatteverket_response TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.dac7_builder_summaries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dac7_report_id UUID NOT NULL REFERENCES public.dac7_reports(id),
    builder_profile_id UUID NOT NULL REFERENCES public.builder_profiles(id),
    tin_encrypted TEXT NOT NULL,                   -- decrypted only for XML generation
    total_transactions_count INT NOT NULL,
    total_gross_amount_cents BIGINT NOT NULL,
    total_commission_cents BIGINT NOT NULL,
    quarters JSONB NOT NULL,                       -- per-quarter breakdown
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Truman's external reference:** Pre-live DAC7 test filing with Skatteverket (2025 test cycle). Validates format + data correctness against actual Skatteverket spec, not just "decrypt works."

### 3. GDPR Self-Service

**Data export (DSAR):**
- Builder/client can request full data export from settings
- System generates JSON/CSV of all personal data within 30 days (legal max)
- Includes: profile, transactions, messages, scan reports, audit log entries

**Account deletion pipeline:**
```sql
-- Deletion is per-table, NOT cascading. Each table has explicit retention logic.
-- Phase 2 finding: add deleted_at to ALL tables (soft delete consistency)

CREATE TABLE public.deletion_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id),
    status TEXT NOT NULL DEFAULT 'requested'
        CHECK (status IN ('requested', 'processing', 'completed', 'blocked')),
    blocked_reason TEXT,                           -- e.g., 'active_dispute', 'retention_period'
    retention_holds JSONB,                         -- per-table retention status
    requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ
);
```

**Deletion rules by data type:**
| Data | Retention | Law | Action on delete request |
|------|-----------|-----|------------------------|
| Profile | Until deletion | GDPR Art. 17 | Anonymize (hash name, clear PII) |
| TIN/tax data | 7 years from last transaction | Bokföringslag 7 kap. 2§ | Blocked until retention expires |
| Transactions | 7 years | Bokföringslag 7 kap. 2§ | Blocked until retention expires |
| Disputes | 3 years from resolution | Preskriptionslagen | Blocked until retention expires |
| Messages | Contract + 1 year | Legitimate interest | Anonymize sender, keep content for other party |
| Scan code | 30 days | Contract | Delete immediately |
| Scan reports | 1 year or on request | Contract | Delete |

**Truman's external reference:** Backup recovery test quarterly — verify deleted data is actually gone from backups, not just live schema.

### 4. Encryption Key Rotation

```sql
CREATE TABLE public.encryption_key_registry (
    key_id TEXT PRIMARY KEY,
    key_version INT NOT NULL,
    algorithm TEXT NOT NULL DEFAULT 'AES-256-GCM',
    status TEXT NOT NULL CHECK (status IN ('active', 'rotating', 'deprecated', 'destroyed')),
    activated_at TIMESTAMPTZ NOT NULL,
    deprecated_at TIMESTAMPTZ,
    destroyed_at TIMESTAMPTZ
);

-- Every encrypted field stores key_id alongside ciphertext
-- Rotation = re-encrypt all records using new key, then deprecate old key
```

**Field inventory (must be complete before rotation):**
- `builder_profiles.tin_encrypted`
- `dac7_builder_summaries.tin_encrypted`
- `builder_stripe_accounts.stripe_account_id` (if encrypted)
- Any future encrypted fields added in Phase 3+ scans

**Truman's external reference:** Post-rotation audit — decrypt random sample with OLD key (should fail). Verify coverage by querying for any records still referencing deprecated key_id.

### 5. DSA Content Moderation Logging

**Build the logging infrastructure from day 1. Publish reports when required.**

```sql
CREATE TABLE public.moderation_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type TEXT NOT NULL,                    -- job_listing|builder_profile|message|review|scan_report
    content_id UUID NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('approved', 'removed', 'restricted', 'warning')),
    reason_code TEXT NOT NULL,                     -- spam|illegal|harassment|fraud|ip_violation|other
    reason_detail TEXT,
    decided_by TEXT NOT NULL,                      -- admin user_id or 'system_automated'
    appeal_deadline TIMESTAMPTZ,
    appeal_status TEXT CHECK (appeal_status IN ('none', 'pending', 'upheld', 'overturned')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for report generation
CREATE INDEX idx_moderation_monthly ON public.moderation_decisions (created_at, action);
```

**Report generation:** Aggregation query over `moderation_decisions` grouped by month + action + reason_code. Stored in database, exportable as PDF when needed.

### 6. Data Retention Automation

Scheduled cron that enforces retention periods from the processing register.

**Each retention rule cites actual law:**
| Data | Period | Law Reference |
|------|--------|--------------|
| Transaction records | 7 years | Bokföringslag (SFS 1999:1078) 7 kap. 2§ |
| TIN/tax identification | 7 years from last tx | Bokföringslag 7 kap. 2§ |
| Dispute records | 3 years from resolution | Preskriptionslagen (SFS 1981:130) 2§ |
| Scan code submissions | 30 days | Contract basis (GDPR Art. 6.1b) |
| Scan reports | 1 year or on request | Contract basis |
| Messages | Contract duration + 1 year | Legitimate interest (GDPR Art. 6.1f) |
| Audit log | 10 years | Bokföringslag 7 kap. 2§ (financial events) |

**Truman's external reference:** Annual audit — compare cron retention periods against current law. Laws change. Cron config must be updated when they do.

### 7. DPIA Documentation

Required for:
- AI scanning (character agents analyzing code) — AI Act Article 50
- Builder rating system (scan pass count, job completion rate)
- KYC verification (collecting TIN, identity data)

**AI Act Article 50 compliance (blocks Phase 3 launch):**
- All scan reports labeled: "This analysis was generated by AI"
- Builder informed before purchase: "Your code will be analyzed by AI-powered tools"
- Risk classification documented
- Model documentation (which characters, what they analyze, output format)

**DPIA as code artifact:** Regenerated at each deployment. If Phase 3 character set changes, DPIA auto-updates. Not a static PDF that goes stale.

### 8. Cookie Consent

Granular opt-in. Categories:
- Essential (always on — auth, session)
- Analytics (opt-in — usage tracking)
- Marketing (opt-in — if we ever do retargeting)

### 9. Admin Dashboard

Operational views:
- Deletion request queue (status, blocked reasons, age)
- DAC7 preparation status (builder coverage, validation errors)
- Moderation decision log (filterable by type, action, date)
- Encryption key status (active, deprecated, rotation progress)
- Retention cron status (last run, records processed, errors)

---

## Key Findings Incorporated

### From Paragraf-Ryttaren (7 law violations)
- [x] GDPR Art. 30 processing register → Section 1 (build first)
- [x] AI Act Art. 50 → Section 7 (blocks Phase 3)
- [x] F-skatt API doesn't exist → self-declaration approach
- [x] 14-day cooling-off → handled in Phase 3 scan flow
- [x] DSA transparency → Section 5 (log from day 1)
- [x] Builder classification → ToS declares independent contractor
- [x] Stripe DPA → admin task, confirm standard agreement

### From Truman Burbank (6 self-referencing loops)
- [x] DAC7 → pre-live test filing with Skatteverket
- [x] F-skatt → eliminated (self-declaration)
- [x] GDPR deletion → backup recovery test quarterly
- [x] Key rotation → post-rotation decrypt audit
- [x] DSA → log decisions from day 1, not conditionally
- [x] Retention → cite actual law, annual period audit

### From Pessimist (Phase 4 scenarios 10-18)
- DAC7 TIN corruption → pre-filing decrypt-test all TINs
- GDPR partial deletion → per-table explicit handling, not CASCADE
- Key rotation orphans → field inventory mandatory before rotation
- Consent withdrawal during dispute → contract-basis blocks withdrawal
- Admin dashboard timeout → pagination + indexed queries

### From Cross-Phase Schema Review
- [x] Soft delete consistency → `deleted_at` on all Phase 4 tables
- [x] Namespaced status enums → `deletion_status`, `dac7_status`, etc.
- [x] Audit trail triggers on all compliance state changes

---

## Pre-Build Checklist

- [ ] GDPR processing register populated (8 minimum entries)
- [ ] Stripe DPA confirmed and saved to compliance register
- [ ] DPO/data protection responsible person documented
- [ ] DPIA template created for AI scanning
- [ ] DAC7 XML format confirmed against Skatteverket 2025 spec
- [ ] Retention periods validated against current law text
- [ ] Phase 3 complete

## Dependencies
- Phase 3 complete (scan data needs compliance automation)
- Stripe DPA confirmed (admin task, no code needed)
- Skatteverket DAC7 test cycle available
