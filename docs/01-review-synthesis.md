# Phase 1 Review Panel Synthesis

> 4 agents, 4 angles, 1 consolidated action list.
> Every finding either fixed in spec or documented as future-phase concern.

## Review Panel
- **Backend Architect** — Schema + API design, future-proofing
- **Supabase Architect** — RLS policies, encryption, Supabase patterns
- **Peak Architect** — Floor/ceiling analysis, product design gaps
- **Pessimist** — 16 failure scenarios across all phases

---

## CRITICAL: Fix Before Writing Phase 1 Code

### 1. Replace ON DELETE CASCADE with soft deletes
**Found by:** Backend Architect, Pessimist (Scenarios 4, 14), Peak Architect
**Problem:** CASCADE from profiles → jobs → applications destroys legally required data. A user deleting their account wipes tax records (5yr retention) and transaction records (7yr retention).
**Fix:** Add `deleted_at TIMESTAMPTZ` to profiles. Change all compliance-critical FKs to `ON DELETE RESTRICT`. Deletion handled explicitly in application layer. Block deletion while jobs are `in_progress`.

### 2. Partial unique index: one accepted application per job
**Found by:** Pessimist (Scenarios 1, 2)
**Problem:** Two concurrent accept requests can both succeed. No DB-level guard. Two builders think they have the job.
**Fix:** `CREATE UNIQUE INDEX idx_one_accepted_per_job ON applications(job_id) WHERE status = 'accepted';`

### 3. State machine enforcement as Postgres function
**Found by:** Peak Architect, Backend Architect (state machine gaps)
**Problem:** CHECK constraint validates values, not transitions. `draft → completed` is valid under current schema.
**Fix:** Create `transition_job_status(job_id, new_status)` function that validates transition legality. All status changes go through this function.

### 4. Encryption key versioning strategy
**Found by:** Pessimist (Scenario 9)
**Problem:** Key rotation without re-encryption = unrecoverable data loss. DAC7 filing fails because TINs can't be decrypted.
**Fix:** Envelope encryption: DEK per value, KEK in secrets manager. Store key version alongside encrypted data. Never rotate without re-encrypting. Pre-filing validation job that test-decrypts all reportable TINs.

### 5. Admin endpoints for KYC verification + content reports
**Found by:** Backend Architect
**Problem:** Data goes in (tax profiles, reports) but no admin API to act on them. Dead ends.
**Fix:** Add 4 admin endpoints:
- `GET /api/admin/builders/pending` — list builders awaiting verification
- `POST /api/admin/builders/[id]/verify` — approve/reject verification
- `GET /api/admin/reports` — list open content reports
- `POST /api/admin/reports/[id]/decide` — record decision

### 6. Remove `disputed` from Phase 1 job status
**Found by:** Backend Architect, Pessimist (Scenario 15)
**Problem:** `disputed` has no exit path in Phase 1. Phase 2 adds milestone-level disputes which conflict with job-level disputed state. Dead end that becomes breaking debt.
**Fix:** Remove `disputed` from Phase 1 CHECK constraint. Add in Phase 2 alongside dispute resolution, reconciled with milestone states.

---

## HIGH: Fix in Spec Before Build

### 7. Pagination on all list endpoints
**Found by:** Backend Architect
**Fix:** Cursor-based pagination (`?cursor=<uuid>&limit=20`) on: GET /api/jobs, GET /api/jobs/[id]/applications, GET /api/applications/my, GET /api/jobs/my

### 8. DELETE /api/jobs/[id] → POST /api/jobs/[id]/cancel
**Found by:** Backend Architect
**Fix:** Don't delete job records. Transition to `cancelled`. Keep for audit trail. `DELETE` only for drafts that were never published.

### 9. Remove Phase 2 placeholder columns
**Found by:** Backend Architect, Peak Architect
**Fix:** Remove `rating_avg`, `rating_count`, `total_jobs_completed`, `total_earnings_cents` from Phase 1 builder_profiles. Add in Phase 2 migration alongside reviews/transactions tables.

### 10. proposed_timeline as INTEGER days
**Found by:** Backend Architect
**Fix:** `proposed_timeline_days INTEGER` + `proposed_timeline_note TEXT` for human-readable version. Enables sorting/filtering.

### 11. Category constraint
**Found by:** Backend Architect, Peak Architect
**Fix:** Create `categories` seed table. CHECK constraint or FK on jobs.category. Required for Phase 5 SEO category landing pages.

### 12. updated_at auto-trigger
**Found by:** Backend Architect, Supabase Architect
**Fix:** Reusable `update_updated_at()` trigger function applied to all mutable tables.

### 13. Self-application prevention trigger
**Found by:** Supabase Architect
**Fix:** `check_no_self_application()` trigger on applications INSERT. RLS alone can't cross-reference builder.user_id against job.client_id.

### 14. Application-level encryption (AES-256-GCM)
**Found by:** Supabase Architect
**Fix:** Encrypt in API route before Supabase insert. Key in Vercel env only. Store IV+tag in same BYTEA column. `tax_id_hash` for lookup without decryption.

### 15. Admin role in app_metadata ONLY
**Found by:** Supabase Architect
**Fix:** Users can modify `raw_user_meta_data`. Admin role MUST be in `app_metadata`, set only via `supabase.auth.admin.updateUserById()` from server-side.

### 16. GIN indexes on skills arrays
**Found by:** Backend Architect, Supabase Architect
**Fix:** `CREATE INDEX idx_jobs_skills ON jobs USING GIN(skills_required) WHERE status = 'open';` and `CREATE INDEX idx_builder_skills ON builder_profiles USING GIN(skills);`

### 17. applications_count via atomic increment or computed
**Found by:** Pessimist (Scenario 12), Peak Architect
**Fix:** Either use `UPDATE jobs SET applications_count = applications_count + 1` (atomic, via trigger) or remove denormalized counter and use `COUNT(*)` with index. Trigger approach preferred.

### 18. Content report snapshot pattern
**Found by:** Peak Architect
**Fix:** When report is filed, copy content title/URL into report record. If content later deleted, DSA audit trail survives. Add `content_snapshot JSONB` to content_reports.

### 19. Idempotency on state transitions
**Found by:** Backend Architect, Pessimist (Scenarios 1-3)
**Fix:** Wrap accept/cancel/close in `SELECT ... FOR UPDATE` transactions. Check current state before transitioning. Return clear error on stale state.

### 20. Rate limiting strategy
**Found by:** Backend Architect
**Fix:** Document per-endpoint class limits. Auth: 5/min/IP. Write: 10/min/user. Read: 60/min/user. Implement via Vercel Edge Middleware.

### 21. Accept endpoint must check application status
**Found by:** Pessimist (Scenario 3)
**Fix:** Accept only works on `status IN ('pending', 'shortlisted')`. Return human-readable error: "This application was withdrawn before you accepted it."

### 22. PATCH/accept endpoint separation
**Found by:** Backend Architect
**Fix:** PATCH handles `shortlisted` and `rejected` only. POST .../accept handles acceptance with side effects. `accepted` removed from PATCH allowed values.

### 23. Profile auth trigger with role validation
**Found by:** Supabase Architect
**Fix:** `handle_new_user()` trigger on auth.users INSERT. Reject `admin` from user-supplied metadata. Default to `client`.

### 24. Audit log append-only enforcement
**Found by:** Supabase Architect
**Fix:** Three layers: RLS (admin SELECT only), REVOKE DELETE/UPDATE, trigger that raises exception on mutation attempt.

### 25. Missing `expired` job state
**Found by:** Backend Architect
**Fix:** Add `expired` to job status. Cron or application-level check: jobs past deadline with no accepted application → `expired`.

### 26. Disable Realtime on sensitive tables
**Found by:** Supabase Architect
**Fix:** Never enable Realtime on builder_tax_profiles or audit_log.

### 27. Email column on profiles
**Found by:** Backend Architect
**Fix:** Mirror email from auth.users to profiles via trigger. Avoids cross-schema joins in Phase 2 notifications.

---

## PRODUCT CEILING: Design Now, Build Later

### 28. Health score as dimension vector (Phase 3)
**Found by:** Peak Architect
**Impact:** The multi-perspective scan IS the product. Collapsing to one letter defeats the differentiator.
**Fix:** Store per-dimension scores in `summary JSONB`: `{security: "B", architecture: "A", maintainability: "C", performance: "A"}`. Overall grade optional.

### 29. Character framing field on scan_findings (Phase 3)
**Found by:** Peak Architect
**Impact:** "Elliot found SQL injection" vs "Elliot (adversarial perspective): This is the vector an attacker exploits first, not last" — the difference between automation and expertise.
**Fix:** Add `character_framing TEXT` to scan_findings schema.

### 30. Manual scan validation during Phase 2
**Found by:** Peak Architect
**Impact:** De-risks Phase 3 automation spend. If nobody pays for a manual scan, the automation is wasted.
**Fix:** Offer manual character panel scans during Phase 2 beta. Full price, manual delivery, PDF report.

### 31. Scanner boundary contract before Phase 3
**Found by:** Peak Architect
**Impact:** Every other component has clean interfaces. The scanner has a placeholder directory and no interface contract.
**Fix:** Define interface contract in Phase 2: what scan_orders passes to orchestrator, what characters return, what deduplication expects.

### 32. Moat Layer 2: scan analytics aggregation (Phase 4)
**Found by:** Peak Architect
**Impact:** After 1000 scans, data compounds: which categories fail, which characters find what. Can't be copied.
**Fix:** `scan_analytics_aggregations` table. Cron-aggregated like DAC7.

### 33. Bilateral job matching (Phase 2)
**Found by:** Peak Architect
**Impact:** Push matching jobs to builders via notification, don't just wait for browse.
**Fix:** Rule-based matching: skills overlap + budget compatibility + availability. Wire into Phase 2 email notifications.

### 34. Typed audit event schemas
**Found by:** Peak Architect
**Impact:** Catch-all JSONB becomes archaeology in Phase 4. Typed schemas make audit log queryable.
**Fix:** `types/audit-events.ts` defining expected metadata shape per event_type.

### 35. Consent legal basis distinction (Phase 4)
**Found by:** Pessimist (Scenario 16)
**Impact:** Withdrawing ToS consent mid-transaction creates impossible legal state.
**Fix:** Add `legal_basis` column: `consent`, `contract`, `legal_obligation`. Block withdrawal of contract-basis consents while active.

### 36. Stripe webhook idempotency layer (Phase 2)
**Found by:** Pessimist (Scenario 8)
**Impact:** Serverless timeout mid-write = payment recorded in Stripe but not platform. No retry because 200 was sent.
**Fix:** Idempotency by `stripe_event_id`. Nightly reconciliation job. Store raw event JSON for replay.

### 37. F-skatt revocation → notify active job clients (Phase 4)
**Found by:** Pessimist (Scenario 10)
**Impact:** Client has potential tax liability they don't know about.
**Fix:** On revocation, notify both parties. Record `fskatt_at_contract_time` on accepted application.

### 38. Scan input size validation (Phase 3)
**Found by:** Pessimist (Scenario 7)
**Fix:** Check repo size via GitHub API before cloning. Hard limit 500MB. Watchdog for stuck scans.

### 39. Scan partial completion handling (Phase 3)
**Found by:** Pessimist (Scenario 6)
**Fix:** Required-character list per tier. Scan can't complete without all characters reporting. Timeouts produce explicit records. Re-queue or label gaps.

### 40. Scan PII in output (Phase 3)
**Found by:** Pessimist (Scenario 11)
**Fix:** PII detection at character OUTPUT level, not just input. Post-process findings to redact. Client checkbox: "code contains no production personal data."

### 41. Review fraud detection (Phase 2)
**Found by:** Pessimist (Scenario 13)
**Fix:** Reviews only after paid transaction. Flag self-review via `role=both`. 24hr hold before publish. Evidence surfacing in admin queue.

### 42. Builder scan verification on profile (Phase 3+)
**Found by:** Peak Architect
**Fix:** Add `scan_jobs_count`, `scan_pass_count` to builder_profiles. Updated when scan results finalize. Verified signal compounds with reviews.

---

## Migration Order (Revised)

```
001_extensions.sql           — pgcrypto, pg_trgm
002_core_tables.sql          — profiles (with deleted_at), builder_profiles, builder_tax_profiles
                               + ENABLE RLS inline
003_categories_seed.sql      — categories reference table
004_marketplace_tables.sql   — jobs (no disputed state), applications (with partial unique index)
005_compliance_tables.sql    — user_consents, content_reports (with snapshot), content_report_decisions, audit_log
006_indexes.sql              — all indexes including GIN on skills
007_rls_policies.sql         — all policies (from Supabase Architect's SQL)
008_functions_triggers.sql   — handle_new_user, update_updated_at, check_no_self_application,
                               update_application_count, prevent_audit_log_mutation,
                               transition_job_status
```

---

## Pessimist's Priority List (The 5 Things That Can't Wait)

1. Partial unique index for one accepted application per job
2. Change ON DELETE CASCADE to RESTRICT on compliance tables
3. Design encryption key management before storing first personnummer
4. Stripe webhook idempotency before opening payment flow (Phase 2)
5. Job-state vs milestone-state reconciliation before Phase 2 spec

---

## Character Panel Score

| Agent | Pre-Review | Post-Review | Key Contribution |
|-------|-----------|-------------|------------------|
| Backend Architect | 7/10 | 9/10 | Cascade delete catch, missing admin endpoints, pagination |
| Supabase Architect | 6/10 | 9/10 | Complete RLS SQL, encryption strategy, auth trigger |
| Peak Architect | 7/10 | 9/10 | Health score vector, manual scan validation, moat layers |
| Pessimist | 5/10 | 8/10 | 16 failure scenarios, race conditions, compliance bombs |

Average: 6.25 → 8.75 after review. The panel raised the spec by 2.5 points.
