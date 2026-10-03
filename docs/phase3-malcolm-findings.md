# Phase 3 (Scan Packages) — Ian Malcolm Premise Audit
**Status:** FAILS premise check. Four premises need re-framing before build.

---

## SEVERITY 1: Structural Premise Failures (BLOCK BUILD)

### 1. Code Scanning Assumes Safety It Cannot Guarantee
**Premise:** "We can scan source code safely."
**Reality:** PII auto-detection + 30-day deletion are tactics, not solutions. Characters will quote code in findings. Private keys, credentials, business logic leakage is inevitable.
**Failure mode:** Client posts proprietary code → scan report includes quoted snippets → competitors buy scans → IP theft.
**Recommendation:** REFRAME as document-based scanning (architecture sketches, README, schema diagrams) OR move code scanning to Phase 4 after designing a real compliance model (encrypted transmission, sandboxed character access, no output quoting).
**Current state:** Unresolved. Spec says "PII auto-detection" but includes "code submission" without solving the contradiction.

### 2. Upsell Timing Inverts the Decision Point
**Premise:** "Scan at job completion as upsell."
**Reality:** If scan creates trust, it must run BEFORE accepting a builder (hiring decision). If it runs after, it's retrospective insurance — different product, different value prop.
**Failure mode:** Two incompatible use cases in one feature. Builder feels scanned retroactively. Client can't retroactively un-accept someone.
**Recommendation:** Choose one: (A) Pre-acceptance scan → part of hiring flow, or (B) Post-completion insurance scan → separate product for Phase 4. Do not build both.
**Current state:** Unresolved. Spec says "upsell moment at job completion" but contradicts moat premise.

### 3. Standalone Scan Flow Lacks Demand Validation
**Premise:** "Builders will buy scans without posting jobs."
**Reality:** Job flow validates demand. Standalone assumes builders self-audit for portfolio value. No evidence Phase 2 beta showed this demand.
**Failure mode:** Resource cost for a product generating 5% of scan revenue. Dilutes focus.
**Recommendation:** Remove from Phase 3 scope. Phase 3 = job-linked scans only. If standalone demand surfaces in Phase 2 beta, Phase 4 adds it.
**Current state:** Listed in scope but not validated. Recovery doc says "Manual scan demand validated during Phase 2 beta" — but Phase 2 hasn't shipped yet.

---

## SEVERITY 2: Report Architecture Built Backward

### 4. Dimension Vectors Without Character Missions
**Premise:** "Characters will provide meaningful scan insights via dimension vectors."
**Reality:** No spec defines what characters search for, what they output, why builders pay $299 for opinion over $50/hr human review, or how outputs combine into a health score.
**Failure mode:** Report format designed, character behavior undefined. "Dimension vector" becomes UX wrapper around unstructured opinions.
**Recommendation:** BEFORE designing scan tiers and report format, define: (A) What problem does each character solve? (B) Output shape? (C) How do outputs combine into credibility signal? (D) Cost model per character? Then price accordingly.
**Current state:** Entirely unresolved. "Character scan orchestration" listed with no orchestration logic.

---

## SEVERITY 3: Already-Decided Changes Not Yet Locked Into Spec

### 5. Subscription Model (Shipyard Shield) — Flagged for Removal
**Decision:** Remove $99/mo subscription from Phase 3 scope.
**Action:** Update spec. Confirm per-scan pricing only.

### 6. "Ship Certification" → "Shipyard Scan Pass" Rename
**Decision:** Avoid regulatory confusion (certification implies compliance, scan implies assessment).
**Action:** Update spec. Verify legal review approves.

### 7. Cost Model + Queue Architecture Missing
**Decision:** Previous session identified need for both.
**Action:** Define: How much does a Deep scan cost to run? Queue strategy? Timeout behavior? Refund trigger?

---

## SEVERITY 4: Pre-Requisite Not Met

### 8. Scanner Boundary Contract Undefined
**Spec states:** "Scanner boundary contract must be defined BEFORE this spec is written."
**Current state:** Contract does not exist. Peak Architect was supposed to write this.
**Blocker:** Cannot finalize character orchestration, dedup logic, or failure modes without interface spec.

---

## PHASE 3 BUILD READINESS: NO

**Resolve Severity 1 & 2 before build.** Move standalone scans to Phase 4. Reframe code scanning or move to Phase 4 with compliance layer. Lock upsell timing. Define character missions + output shapes + cost model.

**Updated scope after fixes:**
- Scan tiers: Quick ($49), Deep ($149), Scan Pass ($299) — per-scan pricing, no subscription
- Code OR document submission flow (choose one; code requires Phase 4 compliance)
- Character scan orchestration (boundary contract required)
- Report generation with validated character outputs
- Cooling-off consent flow
- 30-day data deletion
- Queue architecture with timeout + refund handling
- Job-linked scan flow only (standalone deferred)

*Audit by Ian Malcolm. 8 premises, 4 blocking. Do not proceed to code until Severity 1 and 2 resolved.*
