# Phase 3 Architecture Review: Scan Packages — Peak Architect

## Activation Notice
MedStream echo (event-sourced platform failure pattern) detected. Phase 3 includes partial completion retry and concurrent duplicate detection. Severity assessment for cascade scenarios may be elevated by wound activation. All findings trace explicit blast radius.

---

## FLOOR: Three Critical Gaps

### 1. Scanner Boundary Contract (Undefined Interface) — 3/10
**The gap:**
- `scan_orders.submit()` → input spec missing (code format, size validation, metadata)
- Character orchestrator → return contract missing (individual findings vs synthesis, voice framing, error handling)
- Dedup input (what makes two scans "duplicate"?) — undefined

**Why it matters:** Phase 2 established webhook idempotency via `stripe_webhook_events(event_id UNIQUE)`. Phase 3 needs parallel pattern: what uniquely identifies a scan? Without this, characters receive duplicate inputs, producing redundant findings. Partial completion retry re-runs characters without idempotency markers.

**Structural fix — scan_orders table:**
```
scan_order_id (PK), user_id (FK), input_hash (SHA256(repo_url + branch + commit_sha)),
status ('queued'|'running'|'completed'|'failed_partial'), submitted_at, completed_at
```

**Character orchestrator contract:**
```
input: { scan_order_id, code_bundle, scan_type, required_characters }
output: { character_name, findings[], synthesis, dimension_vector, errors[] }
error: if required_character fails → mark scan as failed_partial (not completed)
```

### 2. Dedup Strategy & Queue Architecture — 4/10
**The gap:** How to detect duplicate submissions? What happens on match? How to handle partial retries?

**Risk:** Query-before-write WITHOUT lock → concurrent submissions both pass dedup, both queue, both run. Non-deterministic character outputs merged silently. Character A's findings appear twice without character-level idempotency.

**Structural fix — two tables:**
```
scan_dedup_keys (
  dedup_key TEXT PRIMARY KEY,  -- SHA256(input_hash + scan_type)
  scan_order_id UUID FK, checked_at, created_at
)
character_results (
  id UUID PK, scan_order_id UUID FK, character_name TEXT NOT NULL,
  findings JSONB, created_at,
  UNIQUE(scan_order_id, character_name)  -- Prevents duplicate character runs
)
```

**Dedup query:** Acquire advisory lock on dedup_key → check existing scan_order → if running/completed return cached → else proceed to queue.

### 3. Character Voice Architecture & Synthesis — 5/10
**The gap:** Do characters produce individual findings or does system synthesize? How is voice framed in report? How is dimension_vector calculated?

**Risk:** "Voice architecture" is load-bearing. Without defined output structure, Character A's format influences report generation. Adding Character B later breaks rendering. Synthesis undefined = merged silently (loses voice) or concatenated (loses granularity).

**Structural fix — character output contract:**
```typescript
interface CharacterFinding {
  character_name: string;
  dimension: 'architecture' | 'security' | 'performance' | 'compliance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string; evidence: string[]; recommendation: string;
  voice: string;  // "Peak Architect says: this pattern..."
}
interface ScanReport {
  scan_order_id: string;
  character_findings: CharacterFinding[];
  synthesis: {
    dimension_vector: { architecture: 0-100, security: 0-100, ... };
    overall_health: 0-100;
    gaps_requiring_character_sync: string[];
  };
}
```

---

## CEILING: Three Design Opportunities

### 1. Async Queue as Load Boundary — 7/10
Priority queue (not FIFO). Deep scans ($149) = 15 min, Quick ($49) = 3 min. Without prioritization, Deep blocks Quick.
```
scan_queue (scan_order_id FK, scan_type, priority INT, estimated_cost_cents INT, queued_at, started_at, completed_at)
-- Quick=10, Deep=5, Ship=1 (lower runs first). Economic signals shape execution.
```

### 2. Character Result Cache — 6/10
If character is deterministic, cache by character + input_hash. Characters declare determinism level. Peak Architect = deterministic. Elliot = non-deterministic (bypass cache).

### 3. Scan Completion Webhook — 8/10
Mirror Phase 2 pattern. Emit `scan.completed`/`scan.failed` events. Decouple orchestrator from report storage. Same team patterns → less cognitive load.

---

## BLIND SPOT
Does NOT audit: cost model accuracy, character agent cost, client demand elasticity, performance under concurrent load. Novel territory — explicit validation required.

## BEFORE WRITING CODE
1. Write scan_orders table schema + dedup key strategy
2. Define character output contract
3. Define report synthesis algorithm
4. Design queue priority formula

**Floor distance:** 4/10 | **Ceiling distance:** 7/10 | **Gap:** 3 points (error-handling complexity)

*The moat is in character depth, not queue cleverness.*
