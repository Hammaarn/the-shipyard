# Phases 3-5 Pessimist Failure Modes
**31 scenarios | 91% overall incident probability in first month**

---

## PHASE 3: Scan Packages (89% incident rate)

### 1. Scan Orchestration Race Condition
**Failure:** scan_orders row created, characters assigned in parallel. Orchestrator crashes mid-insertion. Status='processing' but character_jobs empty.
**Trigger:** 500 error from character API after scan_orders commit.
**Blast radius:** Infinite spinner, duplicate charges if idempotency missing.
**Survivability:** 1/5
**Fix:** Transactional (scan_orders + ALL character_jobs) or saga with compensation.

### 2. Upload Timeout + Orphaned Storage
**Failure:** 480MB repo upload takes 35s, endpoint timeout 30s. Request killed mid-stream. Orphaned blob. User retries 5x = 2.4GB junk.
**Trigger:** Slow network × large file × undersized timeout.
**Survivability:** 2/5
**Fix:** Streaming upload with checksums, timeout >= estimated transfer time.

### 3. Cache Key Collision → Wrong Findings
**Failure:** Two clients submit identical code. Cache by code_hash only. Second client gets first client's findings with wrong context.
**Trigger:** Cache key doesn't include client_id or scan context.
**Survivability:** 1/5 — silent data corruption.
**Fix:** Cache key = (code_hash, client_id, scan_tier).

### 4. Partial Character Failure
**Failure:** Deep Scan needs 7 characters. 4th times out. scan_orders stuck in 'processing', partial report written. No fallback.
**Trigger:** Cascading timeout from character service.
**Survivability:** 2/5
**Fix:** Separate required_characters from optional_characters. Define fallback per tier.

### 5. PII Leakage in Report Output
**Failure:** Character mentions database credentials in plain text. Report stored with credentials visible.
**Trigger:** No output-level PII detection.
**Survivability:** 1/5 — silent security breach.
**Fix:** Post-processor redacts detected PII before report storage.

### 6. Cooling-Off Refund State Machine Incomplete
**Failure:** Cooling-off initiated, refund_status='pending'. Stripe refund API times out. Record stuck forever.
**Trigger:** Stripe API failure mid-refund.
**Survivability:** 1/5
**Fix:** Separate refund_requests table, webhook-driven completion, idempotency key.

### 7. Scan Data Lifecycle Cascade Deletion
**Failure:** Cron deletes code after 30 days, but findings table still references it. Report re-request on day 31 → 404.
**Trigger:** Lifecycle boundary ambiguity.
**Survivability:** 2/5 — data lost.
**Fix:** Explicit scan states (active, archived, deleted). Separate report and code lifecycle.

### 8. Upsell Timing Race at Job Completion
**Failure:** Job complete triggers scan upsell email AND payment completion in parallel. Upsell queues slowly. Payment before offer shown.
**Trigger:** Async message queueing delay.
**Survivability:** 3/5
**Fix:** Upsell shown synchronously, email AFTER user decision.

### 9. Pricing Tier Denormalization Failure
**Failure:** Admin updates pricing_tiers, deletes tier_id=5, recreates. In-flight scan_orders.tier_id=5 now references new row with different price.
**Trigger:** Pricing FK lookup at charge time instead of order creation.
**Survivability:** 2/5
**Fix:** Denormalize price_usd at scan_orders creation. Never lookup at payment time.

---

## PHASE 4: Compliance Hardening (94% incident rate)

### 10. DAC7 Silent TIN Corruption
**Failure:** Builder TIN encrypted with old key, skipped during rotation. Decryption returns garbage. DAC7 XML contains wrong TIN.
**Trigger:** Encryption key rotation incomplete.
**Survivability:** 1/5 — regulatory violation.
**Fix:** Pre-DAC7 validation: decrypt-test ALL reportable TINs 1 week before filing.

### 11. F-skatt Re-verification API Timeout → Builder Blocking
**Failure:** Cron calls Creditsafe, timeout. f_skatt_status='pending_verification'. Builder blocked mid-job OR silently unverified.
**Trigger:** External API down.
**Survivability:** 2/5
**Fix:** Separate f_skatt_last_verified_at (audit) from f_skatt_status (blocking). Block only on explicit failure.

### 12. GDPR Deletion Pipeline Partial Failure
**Failure:** Deletion saga: user → profiles → transactions → tax records. Job 3 fails (FK constraint). User partially deleted, recreates, conflicts.
**Trigger:** Concurrent transaction during deletion.
**Survivability:** 1/5
**Fix:** Transactional deletion per entity type OR soft deletes + archive tables.

### 13. Encryption Key Rotation → Orphaned Encrypted Fields
**Failure:** Rotation script re-encrypts tax_profiles but misses builder_tax_profiles.encrypted_tin. Decryption fails silently on access.
**Trigger:** Incomplete field inventory.
**Survivability:** 2/5
**Fix:** Inventory all encrypted fields before rotation. Test on staging backup.

### 14. Consent Withdrawal During Active Dispute
**Failure:** Builder files dispute. Client withdraws consent mid-dispute. GDPR satisfied but legal conflict.
**Trigger:** Concurrent withdrawal + transaction state change.
**Survivability:** 2/5
**Fix:** Contract-basis transactions block consent withdrawal until completion.

### 15. DSA Transparency Report Threshold Ambiguity
**Failure:** "Small enterprise" threshold undefined — cumulative or sliding window? Crossed mid-month, reporting deadline missed.
**Survivability:** 2/5
**Fix:** Explicit threshold definition, automated monitoring, 30-day buffer.

### 16. DPIA Stale Before Launch
**Failure:** DPIA written June 2024, Phase 3 launches November 2024 with different character set and 2x volume. Audit finds mismatch.
**Survivability:** 2/5
**Fix:** DPIA as code artifact, regenerated at deployment.

### 17. Admin Dashboard Query Timeout at Scale
**Failure:** Dashboard loads verification queue from raw SQL. 10K open disputes. Query timeout. Admin blind.
**Survivability:** 3/5
**Fix:** Pagination + async loading, indexed queries.

### 18. Scan Analytics Aggregation Dedup Failure
**Failure:** Aggregation counts cancelled/retake scans. Builder ranking wrong, moat signal corrupted.
**Survivability:** 2/5
**Fix:** Aggregate from explicit scan state machine (final_status only).

---

## PHASE 5: Frontend & Design (72% incident rate)

### 19. Bundle Size Spiral, No CI Gate
**Failure:** Components added without size enforcement. Chart library +150KB, design system +200KB. JS now 450KB. LCP 5.2s.
**Survivability:** 3/5
**Fix:** CI gate: warn at 150KB, fail at 200KB.

### 20. KYC Form State Loss on Stripe OAuth Redirect
**Failure:** Builder fills 5 KYC fields, clicks "Connect Stripe." Returns. Form reset. Abandons.
**Survivability:** 3/5
**Fix:** Save draft to localStorage/DB before redirect, restore on return.

### 21. SSR HTML Bloat + Slow TTFB
**Failure:** Job detail SSR renders 20 schema.org tags inline. Single page 450KB. 1000 concurrent users, TTFB spikes.
**Survivability:** 2/5
**Fix:** Stream SSR, gzip, defer non-critical schema.

### 22. Mobile Thumb-Zone Button Placement
**Failure:** Button top-right at 32px. Thumb reach 160px from bottom. Miss-clicks on mobile.
**Survivability:** 4/5
**Fix:** Thumb-zone heatmap validation, real device testing.

### 23. Accessibility WCAG 2.1 AA False Positive
**Failure:** Automated tests pass. Real screen reader finds missing context on "Continue" button.
**Survivability:** 2/5
**Fix:** Manual audit with actual assistive tech users.

### 24. SEO Schema Markup Duplication
**Failure:** Builder with 50 jobs, schema.org/Job repeated 50x. Search engine confused.
**Survivability:** 3/5
**Fix:** Use schema.org/AggregateOffer for bulk listings.

### 25. Email Template Inconsistency
**Failure:** 20 transactional emails, unsubscribe link missing in 3. Legal issue.
**Survivability:** 2/5
**Fix:** Single template system, mandatory unsubscribe footer.

### 26. Dark Mode Contrast Failure on Data Tables
**Failure:** Dark background + dark text. Contrast ratio 1.2:1 (need 4.5:1). Admin can't read.
**Survivability:** 2/5
**Fix:** Contrast testing in CI, 4.5:1 mandatory.

### 27. CLS from Lazy-Loaded Images
**Failure:** Images lazy-loaded without height reservation. CLS 0.25 (need <0.1). SEO penalizes.
**Survivability:** 3/5
**Fix:** aspect-ratio CSS before image load.

### 28. Payment Modal Mobile Viewport
**Failure:** Stripe modal 500px wide, mobile 375px. Buttons hidden. Conversion drops.
**Survivability:** 3/5
**Fix:** Mobile-first design, responsive modal, real device testing.

---

## CROSS-PHASE CASCADES

### 29. Scan Failure → Analytics NULL Cascade
Scan orchestration fails (#1). No findings. Phase 4 aggregation sums NULL. Builder ranking breaks.

### 30. Webhook Idempotency × DAC7 Double Reporting
Stripe webhook fires twice (no idempotency key). Charge recorded twice. DAC7 reports $100 as $200.

### 31. Frontend CDN Geo-Blocking vs GDPR
Phase 5 CDN in US. Phase 4 requires EU data residency. EU users load from US = GDPR gap.

---

## TOP 3 PRIORITIES
1. **Auto-approve timer on milestones** — prevents webhook cascade
2. **Stripe webhook idempotency via separate events table** — prevents double-billing + DAC7 corruption
3. **Bundle size CI gate before first component** — prevents performance spiral

*Audit by Pessimist. 31 scenarios. At least one triggers within 30 days of launch.*
