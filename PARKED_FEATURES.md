# The Shipyard — Parked Features & Assets Archive

This document preserves architectural blueprints, product logic, and design assets for features intentionally parked during the pivot from a commercial freelance marketplace to **OpenSverige Community Matchmaking & Member Profiles**.

---

## 1. Pirate Raids & Adversarial AI Scanning
**Original Status:** Phase 3 Spec complete, pirate characters rendered, 3D landing assets created.

### 1.1 The Moat Concept
Adversarial automated code testing branded as pirate raids. Rather than passive static analysis or linters, the platform deployed persona-driven LLM and heuristic attack agents designed to break code prior to milestone delivery or production shipping.

### 1.2 The 7 Pirate Persona Agents
1. **Blackbeard (Security & Pentesting - Jolly Roger / Critical)**: OWASP Top 10, prompt injection, auth bypass, secret exposure, RCE vulnerabilities.
2. **Bartholomew Roberts (Multi-Vector Synthesis - Black Flag / High)**: Cross-vector coordination, attack paths linking minor issues into catastrophic exploits.
3. **Mary Read (Compliance & Privacy - Black Flag / High)**: GDPR violations, third-party licenses (GPL infection), PII data leaks, DAC7 compliance.
4. **Anne Bonny (Architecture & Clean Code - Red Flag / Medium)**: Circular dependencies, memory leaks, high cyclomatic complexity, tight coupling.
5. **Calico Jack (Performance & Hot Loops - Red Flag / Medium)**: N+1 queries, unindexed queries, blocking I/O, heavy bundle sizes, render thrashing.
6. **Grace O'Malley (Accessibility & Usability - Grey Flag / Low)**: WCAG 2.1 AA/AAA violations, keyboard navigation traps, screen reader missing attributes.
7. **Henry Morgan (Documentation & Tech Debt - Grey Flag / Low)**: Untyped APIs, missing docstrings, dead code paths, brittle regexes.

### 1.3 Scan Tiers & Economics
- **Quick Raid ($49)**: 2 pirate characters (Grace O'Malley + Henry Morgan or Calico Jack), ~3 minute turnaround.
- **Deep Raid ($149)**: 5 pirate characters, ~15 minute turnaround.
- **The Black Flag ($299)**: Full 7-character panel led by Blackbeard, synthesized multi-page audit report.
- **Badge Loop**: "Survived Blackbeard's Raid" badge earned on completion to display on builder profiles.

### 1.4 Technical Architecture
- **Boundary Contract (`scan_orders`)**: Table tracking `builder_profile_id`, nullable `job_id`, `scan_type`, `input_hash` (SHA-256 of git repo, branch, commit), status transitions (`pending_payment` -> `queued` -> `scanning` -> `synthesizing` -> `completed` / `failed`).
- **PII & Secrets Redaction**: Pre-processor and post-processor regex and entropy scanners redacting `.env`, RSA keys, API tokens before persistence.
- **AI Act Article 50 Labeling**: Mandatory watermark declaring machine-generated analytical findings.

### 1.5 Archived UI & Assets
- Avatars: `site/public/pirates/*.png` (Anne Bonny, Bartholomew Roberts, Blackbeard, Calico Jack, Grace O'Malley, Henry Morgan, Mary Read).
- Styles: `site/src/styles/pirate.css`.
- Components: `site/src/components/scan/pirate-card.tsx`, `site/src/app/(scan)/*`.

---

## 2. Nautical 3D Harbor Experience
**Original Status:** Implemented in Three.js / React Three Fiber.
- `site/src/components/ui/harbor-scene.tsx`
- `site/src/components/ui/island-model.tsx`
- `site/src/components/ui/ocean-canvas.tsx`
- `site/src/components/ui/ocean-scene.tsx`
- `site/src/components/ui/ocean-waves.tsx`
- `site/src/components/ui/sailing-ships.tsx`
- `site/src/components/ui/seagulls.tsx`
- `site/src/components/ui/ship-model.tsx`

**Rationale for Parking:**
Heavy WebGL bundle overhead, high GPU draw call footprint, distraction from lightweight community directory lookup and mobile-first Discord interactions.

---

## 3. Commercial Escrow & DAC7 Marketplace Machinery
**Original Status:** Phase 0-2 Architecture specs.
- Stripe Connect Express escrow pipeline.
- DAC7 EU tax reporting & TIN collection with AES-256-GCM application-level encryption.
- Swedish F-skatt quarterly validation routines.
- Client job postings, milestone escrow releases, platform commission fee structures.

**Rationale for Parking:**
The Discord community focus is non-commercial networking, peer collaboration, open-source building, team formation, and mentorship. Commercial escrow pipelines introduced heavy legal, DAC7 tax compliance, and KYC friction.

**Resolution in v3:**
In v3, The Shipyard implemented a lean, Scandinavian-style developer marketplace ([`/uppdrag`](site/src/app/(community)/uppdrag/page.tsx)) allowing lightweight direct listings (bounties, equity, open source, knowledge swaps, co-founder searches) with 1-click Discord communication, bypassing payment processing and DAC7 overhead.

