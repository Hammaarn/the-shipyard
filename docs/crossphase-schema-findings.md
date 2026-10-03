# The Shipyard: Cross-Phase Schema Review (Phases 1-3)
**Peak Architect | Compass: MedStream echo activated on concurrent dedup patterns**

---

## CRITICAL FINDINGS

### 1. Enum Domain Collision (HIGH)
Multiple tables use identical status names with different semantics:
- `jobs.status`: draft|open|in_progress|completed|cancelled|expired|disputed
- `milestones.status`: pending|funded|submitted|revision_requested|approved|paid|disputed|refunded|cancelled
- `builder_stripe_accounts.onboarding_status`: pending|onboarding|active|restricted|disabled|rejected
- `manual_scan_orders.status`: pending_payment|paid|in_progress|delivered|refunded

**Risk:** Query `WHERE status='active'` produces different meaning across tables.
**Fix:** Namespace statuses: jobs_status, milestone_status, stripe_onboarding_status.

### 2. Soft Delete Inconsistency (CRITICAL)
Phase 1 uses `profiles.deleted_at`. Phase 2 adds NO soft-delete to transactions, disputes, reviews, messages, milestones.

**Risk:** If profile deleted, FK children (disputes.opened_by, disputes.resolved_by) orphan without audit.
**Fix:** Add `deleted_at TIMESTAMPTZ` to all Phase 2 tables. Update FK checks in triggers.

### 3. Scan Dedup Undefined (CRITICAL — WOUND ACTIVATED)
Phase 2 establishes `stripe_webhook_events(stripe_event_id UNIQUE)` idempotency. Phase 3 proposes character orchestration WITHOUT equivalent dedup contract.

**Risk:** Concurrent submissions both pass dedup → both queue → both run. Duplicate character outputs merged silently.
**Evidence:** Phase 3 Peak Architect notes scanner boundary undefined (floor 4/10, ceiling 7/10).
**Before Code:** Phase 3 requires `scan_orders.input_hash + scan_dedup_keys` table.

### 4. Message Thread Denormalization (MEDIUM)
`message_threads` carries client_id, builder_id directly. Relationship exists via jobs table.

**Risk:** Redundant FK. Future schema evolution (multiple builders) makes thread stale.
**Fix:** Remove direct FKs. Query through jobs table. Add index: `idx_message_threads_job`.

### 5. Missing Audit Trail Triggers (MEDIUM)
Phase 1 defines audit_log table. Phase 2 doesn't wire triggers for milestone/dispute/transaction mutations.

**Risk:** Financial state changes leave no audit trail. Mutations silent.
**Fix:** Add triggers to milestones, disputes, transactions; emit audit events on status change.

---

## CLEAN PATTERNS

- **FK References:** All Phase 2 FKs correctly reference Phase 1 PKs. No circular deps.
- **Naming Consistency:** snake_case uniform. Enum pattern consistent.
- **Index Coverage:** All FK columns indexed. idx_milestones_job, idx_transactions_builder, idx_disputes_milestone all present.
- **Migration Order:** Phase 2 tables can be created after Phase 1 without conflicts.

---

## BLIND SPOT
Cannot audit: cost model accuracy, character agent concurrency, scan queue performance (novel patterns).

## GATE
- **Phase 1 → 2:** Ready after Item 2 fix (soft delete columns).
- **Phase 2 → 3:** BLOCKED until Item 3 resolved (scan dedup contract).

*Cross-phase review by Peak Architect. Wound activations flagged explicitly.*
