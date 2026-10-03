# Phase 2 Architecture Review — Payments, Communication & Trust
**Review Date:** 2026-04-02 | **Reviewer:** Backend Architect | **Findings:** 12 severity-ranked issues

---

## CRITICAL (Deploy Blockers)

### 1. Webhook Idempotency — Broken Duplicate Protection
**Issue:** `stripe_webhook_events` table is idempotent by `stripe_event_id` UNIQUE, BUT the handler updates `processing_started_at` before processing. If handler crashes mid-payload (after DB insert, before marking `processed=true`), retry will skip the event because it now exists in DB. This creates a phantom: event recorded but never processed.

**Risk:** Milestone payment recorded once, webhook retried, second retry skipped → second payout never sent. Builder never paid. Dispute claim opens.

**Fix:** Change workflow:
- Check `processed = true` only for 200 fast-path return.
- If event exists with `processed = false` and `processing_started_at` is NULL, begin processing.
- If `processing_started_at` is not NULL and > 60s old, THEN replay (crash detection).
- Mark `processed=true` **only after all side effects commit** (transaction boundary: DB update + Stripe transfer both succeed, or both rollback).

**Lines:** 869-951

---

### 2. Commission Split Race Condition — Double Commission Deduction
**Issue:** Commission is calculated at **payout time** (line 812: `milestone.amount_cents - commissionCents`). But `commissionCents` is computed from `commission_rate_bps` at the time of transfer creation. If a cron job or manual retry recalculates and applies a *changed rate* (admin tuned 10% → 15%), a second transfer with higher commission is created. No idempotency on the transfer itself.

**Risk:** High. Builder transfer recorded twice with different commission amounts → DAC7 reports wrong totals. Client may be charged again.

**Fix:** Denormalize commission at **milestone funding time**, not payout time. Store `commission_cents INTEGER` directly on `milestones` table (or embed in transaction at creation). Transfer uses this fixed amount. Line 832 states "Commission calculated at payout time" — reverse this decision.

**Lines:** 828-834, 810-821

---

### 3. Milestone State Machine — Revision Loop Without Max Enforcement
**Issue:** Revision counter (line 531-539) counts audit log events. But if the audit log for revision_requested is not persisted **before** the DB update completes, the count is stale. Two revisions could be requested in rapid succession (same transaction window) and both pass the max=2 check.

**Risk:** Unlimited revision loops. Builder stuck in approval purgatory.

**Fix:** Add `revisions_requested_count INTEGER DEFAULT 0` to `milestones` table. Increment atomically as part of the `UPDATE` statement (line 543-549), not via audit_log post-hoc. Audit log records the fact, but enforcement uses the denormalized counter.

**Lines:** 531-539

---

### 4. Dispute Evidence Maximum Not Enforced at Fetch
**Issue:** Schema allows max 10 evidence items per party (line 1065). **No database constraint exists.** Only application-level validation. If this check is missing or bypassed, dispute_evidence table grows unbounded. Rendering 100+ items on the admin dashboard causes query timeout (Pessimist Finding #17).

**Risk:** Admin blind during large disputes.

**Fix:** Add CHECK constraint at table level: `CREATE CONSTRAINT check_dispute_evidence_count ... FILTER (WHERE submitted_by = ...) COUNT(*) <= 10`. OR add a trigger that rejects INSERT if count >= 10.

**Lines:** 137-149

---

## HIGH (Pre-Launch)

### 5. Message Thread RLS Assumes No Future Participants
**Issue:** RLS policies (line 1127-1145) check `mt.client_id = auth.uid() OR mt.builder_id = auth.uid()`. This works for 1:1 messaging. But if dispute resolution *adds an admin observer* to a thread in Phase 2.5, the RLS policy doesn't include `admin_role`, only checks equality with the two parties. Admin can't view the thread they're managing.

**Risk:** Medium. Admin can still read messages via service-role override (line 1149), but this creates a policy inconsistency that fails when scaling.

**Fix:** Future-proof RLS: `(mt.client_id = auth.uid() OR mt.builder_id = auth.uid() OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')`.

**Lines:** 1127-1145

---

### 6. DAC7 Quarterly Aggregation — Denormalization Sync Gap
**Issue:** DAC7 aggregations (table at line 220-237) are computed once at quarter-end snapshot. But transactions can still be recorded/corrected after snapshot (dispute reversal, manual refund). No trigger reconciles DAC7 row when a new transaction posts. If a builder is at €1,999, below the €2,000 reportable threshold, and then a manual scan sale posts for €100 after quarter close, DAC7 row is stale and unreportable.

**Risk:** Regulatory. Missing DAC7 filings.

**Fix:** Add trigger on `transactions` table: when a `completed` transaction is inserted with `builder_id` in a past-quarter aggregation, update the DAC7 row's `reportable` flag and sums. OR add a `refresh_dac7_aggregation(year, quarter)` cron job that runs monthly (not just quarterly).

**Lines:** 220-237

---

### 7. Stripe Connect Account Deactivation — Missing Async Queue for Refunds
**Issue:** Lines 1022-1043 describe recovery flow, but no async mechanism to *automatically process pending refunds* if deactivation lasts > 21 days. The spec says "Admin makes manual decision" but provides no job, trigger, or queue to automate the most common case: refund to client if builder's payout failed 3x.

**Risk:** Stranded funds. Manual backlog grows unbounded.

**Fix:** Cron job: Every 6 hours, check for milestones in `approved` status where transfer_id IS NULL and builder's stripe account has been `disabled` for > 14 days. Auto-refund to client (or escalate to admin if partial dispute). Sends notifications to both parties.

**Lines:** 1022-1043

---

### 8. Message Pagination Missing — N+1 Risk
**Issue:** API contract for fetching messages is not specified. Line 1121 mentions "Supabase Realtime" but does not define paginated list endpoint. Without pagination, a 3-month job thread with 500+ messages loads all in one query. Index `idx_messages_thread` helps, but no cursor-based pagination pattern documented.

**Risk:** TTFB spike. Mobile clients hang loading threads.

**Fix:** Document API contract: `GET /api/threads/{id}/messages?limit=50&cursor=<msg_id>`. Index is sufficient, add implementation spec.

**Lines:** 1113-1121

---

## MEDIUM (Before Beta)

### 9. Review Fraud Detection — Sybil Flag Threshold Too Loose
**Issue:** Line 1183 flags reviews when "client + builder accounts created within 7 days." During launch week, many sign-ups overlap. False positive rate will be high. Admin spends time reviewing legitimate reviews.

**Risk:** Operational load. Trust erosion if legitimate reviews are held.

**Fix:** Tighten threshold: "within 24 hours **and both accounts have only 1 job together**." Require 2+ independent signals (creation window + same counterparty + only 1 job) before flagging.

**Lines:** 1183-1185

---

### 10. Milestone Auto-Completion Edge Case — Revision Resets Approval
**Issue:** Job → milestones state machine assumes a milestone, once `approved`, automatically transitions to `paid` on transfer success (line 518). But if a transfer fails and we retry, the milestone is stuck in `approved` state. No automatic re-transition on transfer retry. Admin must manually re-transition to trigger transfer attempt again.

**Risk:** Low probability but high impact. Orphaned approved milestones.

**Fix:** Add a separate column `transfer_retry_count INT DEFAULT 0` to milestones. Cron job queries milestones WHERE status = 'approved' AND transfer_id IS NULL AND transfer_retry_count < 3. Attempts transfer again. Increments counter. After 3 failures, escalates to admin.

**Lines:** 518, 810-821

---

### 11. Job Status Reconciliation — Stale Computed View
**Issue:** `job_milestone_summary` view (line 577-594) is computed on read, not materialized. A job with 100 milestones will scan the entire milestones table on every read. During job listing, this multiplies the cost: N jobs × 100 milestones = 10K rows scanned per page load.

**Risk:** Query timeout at scale (1000+ active jobs).

**Fix:** Materialize view or denormalize: `milestones_paid_count`, `milestones_disputed_count` on `jobs` table, updated via triggers. Recompute on-demand (hourly cron) for consistency.

**Lines:** 577-594

---

### 12. DAC7 Currency Exchange — No Stale Rate Detection
**Issue:** `dac7_quarterly_aggregations.exchange_rate_used` is stored but never validated. If the cron job that computes DAC7 at quarter-end uses a cached exchange rate from 24h prior (due to external API lag), and the rate moved 5%, DAC7 could report incorrect EUR amounts.

**Risk:** Tax audit flag. Minor but plausible.

**Fix:** Store `exchange_rate_source` and `exchange_rate_fetched_at` alongside rate. Verify rate is < 24h old. If older, reject aggregation and alert admin to manual intervention.

**Lines:** 231, 227-229

---

## SUMMARY

**Critical (3):** Idempotency, Commission Double-Deduction, Revision Max Unenforced — **MUST FIX before stripe integration testing**

**High (4):** RLS scaling, DAC7 desync, Deactivation Async, Message Pagination — **MUST FIX before beta**

**Medium (5):** Fraud flag loose, Approval Orphan, Stale View, Exchange Rate stale — **MUST FIX before launch**

**Top 3 Pre-Deploy Priorities** (aligns with Pessimist #29-31):
1. Fix webhook idempotency: add replay detection + atomic commit boundary.
2. Denormalize commission to milestones table; remove rate-at-payout logic.
3. Add transfer retry queue with 3x backoff for deactivated accounts.

**Spec Status:** Architecturally sound for MVP. Payment flow is correct (separate charges + transfers, not destination charges). State machines are well-designed. Issues are implementation gaps, not design flaws.
