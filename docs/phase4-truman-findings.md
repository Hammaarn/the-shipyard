# Phase 4 (Compliance Hardening) — Truman Audit: Measurement vs Reality

## The Pattern
Every automated compliance check in Phase 4 measures whether it ran, not whether it succeeded. Metrics are green because the system executed what it was designed to execute. The system was designed to measure itself, not external law.

---

## Six Self-Referencing Loops

### 1. DAC7 Annual Reporting
**Metric:** "Pre-DAC7 validation: test-decrypt all reportable TINs 1 week before filing"
**Measures:** Whether decrypt functions execute
**Does not measure:** Data correctness per Skatteverket 2024 MSS spec
**Seahaven:** Builder TIN miscategorized at import? Test still passes. Skatteverket filing rejected. System was green because it checked the wrong dimension.

### 2. F-skatt Quarterly Re-verification
**Metric:** "Automated quarterly re-verification (Skatteverket API/registry)"
**Reality:** Paragraf-Ryttaren: "Skatteverket has NO open API for this."
**Measures:** Whether a workaround (Creditsafe) was called
**Does not measure:** Whether builder F-skatt is still valid or revoked mid-quarter
**Seahaven:** System logs "F-skatt verification passed" quarterly. Three builders have revoked status. System detects nothing until next check — which only verifies the call succeeded, not the outcome.

### 3. GDPR Deletion Pipeline
**Metric:** "Delete records older than retention threshold"
**Measures:** Rows deleted from live schema
**Does not measure:** Whether deletion was legally required (spec cites no law), whether deletion cascaded, whether backups were scrubbed
**Seahaven:** Monthly log: "12,847 records deleted." Green. Backup recovery test finds 2015 builder data still in archives.

### 4. Encryption Key Rotation
**Metric:** "Re-encryption job completed: X records processed"
**Measures:** Whether scheduled job executed
**Does not measure:** Whether all records re-encrypted, whether old key destroyed, whether data still encrypted post-rotation
**Seahaven:** Logs green. Auditor finds 127 records still encrypted with 2024 key.

### 5. DSA Transparency Reporting
**Metric:** "Report when exceeding small enterprise threshold"
**Paragraf found:** Already mandatory at all scales, not conditional.
**Measures:** Whether threshold was checked
**Does not measure:** Whether decision log is complete
**Seahaven:** 12 moderation decisions in month 1. No report generated. User complains about removal. Platform cannot produce decision log.

### 6. Data Retention Cron
**Metric:** "Cron job executed successfully; X records processed"
**Measures:** Job completion
**Does not measure:** Whether retention periods are legally correct
**Seahaven:** Cron runs for 3 years. Builder transactions deleted after 6 years instead of required 7. System working perfectly — spec was wrong.

---

## The Silent Dimension

| System | Measures | Does Not Measure |
|--------|----------|------------------|
| DAC7 | Decrypt works | Data correct per Skatteverket |
| F-skatt | Call succeeds | Builder still eligible |
| GDPR delete | Delete runs | Data gone from all layers |
| Key rotation | Job completes | Keys actually rotated |
| DSA report | Threshold hit | Decision log complete |
| Retention | Cron success | Periods legally correct |

**What measures:** System's own behavior.
**What doesn't:** External reality. Skatteverket requirements. Actual eligibility. Real deletion. Actual law.

---

## Recovery: What Human Review Must Check

1. Test DAC7 filing with Skatteverket (pre-live, 2025 test cycle)
2. Creditsafe integration with documented freshness SLA
3. Backup recovery test — verify deletion cascades across all copies
4. HSM audit for key rotation — verify old keys destroyed
5. Log all moderation decisions from day 1, not conditionally
6. Cite retention laws in spec — align cron to actual legal requirements

---

Phase 4 cannot self-verify compliance. Every verification chain becomes self-referencing at "Is this correct?" The green is real on the metric's own terms. It was designed to measure itself, not reality.

*Audit by Truman Burbank.*
