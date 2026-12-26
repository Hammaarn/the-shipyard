# The Shipyard (Varvet) — Marketplace & Sailing Fleet (v3 Blueprint)
## Master Product & Architectural Specification

> **Document Version:** 3.0.0-ENTERPRISE  
> **Status:** Implemented & Verified (Exit Code 0)  
> **Owners:** Erik & Community Engineering Team  
> **Target Entity:** OpenSverige Ecosystem (`opensverige.se`)  
> **Date:** 2026-10-09  

---

## 1. Executive Summary & Problem-Solution Fit

### 1.1 The Pivot from Mock Fabrications to Direct Utility
Earlier iterations of community directories suffered from common pitfalls:
1. **Opaque Value Proposition:** Landing on the site did not immediately communicate what was happening or what the platform was for.
2. **Fabricated / Stale Mock Data:** Fake user profiles (`erik_dev`) and made-up hackathons created cognitive dissonance and undermined developer trust.
3. **Passive Directories vs. Active Collaboration:** Standard directories list people, but builders don't just want a list of names—they have immediate, concrete needs: *"I need an engineer skilled in DeepSeek-R1 to review my agent loop"*, or *"I want to team up with a frontend designer for a Swedish legal-tech tool"*.

### 1.2 The Scandinavian Utility Model (Blocket / Tradera / Fiverr)
Sweden's most effective collaboration and commerce hubs (Blocket, Tradera) succeed because of:
- **High Information Density & Instant Scannability:** Compact cards, clear categorization, relative timestamps, and immediate tags.
- **Bi-Directional Listings:** Söker (seeking assistance/co-founders) vs. Erbjuder (offering skills/bounties).
- **Zero-Friction Contact:** One click connects you directly to the builder without convoluted escrow barriers or corporate forms.

### 1.3 The Visual Storytelling Anchor (Sailing Ships Fleet)
To honor the core nautical metaphor ("The Shipyard", building software vessels), we introduced the **Sailing Ships Fleet** directly on the WebGPU ocean horizon:
- Shipped projects (*sjösatta skepp*) physically sail across the sea.
- Each ship displays a mast pennant identifying the project, tech stack, and primary LLM model.
- Within 1 second of landing on the site, any visitor intuitively understands: **You build your ship in the yard, and when it's done, it sails the open seas.**

---

## 2. Core Functional Specifications

### 2.1 The Developer Marketplace (`/uppdrag`)

#### Architecture & Data Flow
- **Data Entity (`MissionListing`):**
  ```typescript
  export interface MissionListing {
    id: string;
    title: string;
    description: string;
    category: 'ai_agents' | 'development' | 'design_ux' | 'cofounder' | 'code_review';
    type: 'efterlysning' | 'erbjudande' | 'medgrundare';
    compensation: 'bounty' | 'equity' | 'open_source' | 'revshare';
    budget?: string;
    author: {
      id: string;
      displayName: string;
      discordUsername: string;
      avatarUrl?: string;
    };
    tags: string[];
    llms: string[];
    createdAt: string;
    status: 'open' | 'in_progress' | 'completed';
    applicantCount: number;
  }
  ```
- **Filter Engine:**
  - Multi-tag query: title, description, tags, LLMs, author name.
  - Category Pills: `Alla`, `🤖 AI & Agenter`, `💻 Utveckling`, `🎨 Design & UX`, `🤝 Medgrundare`, `🔍 Kodgranskning`.
  - Type Segment: `Alla typer`, `Efterlysningar`, `Erbjudanden`, `Medgrundare & Team`.
  - Canonical LLM Chips: `Claude 3.7 Sonnet`, `DeepSeek-R1`, `GPT-4o`, `Llama 3.3`, `Ollama / Lokalt`, `Gemini 2.0 Flash`, `Qwen 2.5 Coder`, `Mistral Large`.
  - Compensation Dropdown: Bounties, Equity, Open Source, Revenue Share.

#### User Interactions
1. **"Mönstra på" (1-Click Application):**
   - Opens an application modal detailing the mission, author, and requirements.
   - Provides a one-click copyable Discord handle (`@username`) and direct Discord join bridge.
   - Records the application count in local state.
2. **"+ Lägg in uppdrag / efterlysning" (Listing Creation):**
   - Modal form validating title, category, type, compensation, description, stack tags, and targeted LLMs.
   - Publishes instantly into the Zustand store and persists across browser refreshes.

---

### 2.2 Hero Sailing Ships Fleet (`sailing-ships-fleet.tsx`)

#### Hydrodynamics & Animation Mechanics
- **Hull Profiles:** SVG vector silhouettes for Sloop (fast, single mast), Schooner (two masts), and Galleon (three masts, multiple sail banks).
- **Horizontal Fairway:** Positioned within the horizon corridor (`top: 36px` to `top: 92px`) to ensure zero collision with the monumental `BYGG DITT SKEPP` headline.
- **Kinetic Physics:**
  - `sail-ltr`: 38s–52s linear translation across `[105vw, -15vw]`.
  - `sail-rtl`: 44s–60s translation in reverse direction.
  - `ship-bobbing`: 3.2s–4.6s ease-in-out sinusoidal rotation (`-1.8deg` to `+1.8deg`) and vertical bob (`-4px` to `+4px`).
- **Interactive Telemetry:**
  - Floating mast pennants rendered in `JetBrains Mono` with tech badge and LLM chip.
  - Clicking a ship displays a tactical glass popover with full vessel specs and builder contact.

---

### 2.3 LLM Model & Technical Proficiency Taxonomy

#### The Canonical Model Matrix
```typescript
export const CANONICAL_LLMS = [
  'Claude 3.7 Sonnet',
  'DeepSeek-R1',
  'GPT-4o',
  'Llama 3.3',
  'Ollama / Lokalt',
  'Gemini 2.0 Flash',
  'Qwen 2.5 Coder',
  'Mistral Large',
] as const;
```

#### Integration Touchpoints
1. **Settings Studio (`/profil/installningar`):** Multi-select interactive chip grid under the *Färdigheter & Samarbete* tab.
2. **Builder Directory (`/medlemmar`):** Model chips rendered on each member card; instant filter matching against `member.llms`.
3. **Builder Drawer (`builder-drawer.tsx`):** Model chips listed alongside languages and frameworks.
4. **Public Profile (`/u/[username]`):** Dedicated *LLM- & AI-modeller* card in the telemetry sidebar.
5. **Marketplace Listings (`/uppdrag`):** Target model tags displayed on mission cards.

---

## 3. Deprecation & Cleanup Inventory

| Deprecated Item | Reason | Replacement / Resolution |
| :--- | :--- | :--- |
| `erik_dev` mock profile | Hardcoded fake persona | `m-current` template (*"Min Profil (Skeppare)"*) with user-configurable Discord & GitHub inputs |
| Mock Hackathons (`/hackathons`) | Made-up event dates ("Hack for Sweden 2026") | Clean 307 redirect to `/uppdrag` |
| Mock Jobs (`/jobs`) | Generic fake job listings | Clean 307 redirect to `/uppdrag` |
| `the-shipyard-community-v3` | Stale cache key containing mock data | Upgraded to `the-shipyard-community-v4` |

---

## 4. Verification Evidence & Quality Assurance

- **Turbopack Build:** 17/17 routes compiled cleanly (`npm run build`).
- **TypeScript Compiler:** 0 errors under `strict: true` (`npx tsc --noEmit`).
- **ESLint:** Clean, 0 warnings/errors (`npm run lint`).
- **Harness Oracle:** Exit code 0 across all deterministic compiler and lint gates (`python harness.py verify .`).
- **Playwright Visual Audit:** Verified against headless browser rendering across viewport sizes.
- **Production Server:** Live and responding on `http://localhost:3000`.

---

## 5. Future Evolution & Roadmap

1. **URL State Synchronization:** Sync active filter parameters in `/uppdrag` with URL query strings (`?category=ai_agents&llm=DeepSeek-R1`) for frictionless sharing.
2. **Discord Webhook Bridge:** Dispatch notification pings to a configured `#uppdrag` channel when new missions are published.
3. **Subtle Nautical Soundscape (Optional):** Add opt-in ambient telemetry audio (radar blips, wave resonance).
