# The Shipyard — Architecture & Engineering Guide

Community matchmaking, builder harbor, and 3D WebGPU showcase for **OpenSverige** (`site/` Next.js 16 App Router workspace).

---

## 1. Typography & Visual Direction
- **Fonts:** Editorial serif `Newsreader` (`.font-display`) for monumental display headings, `Plus Jakarta Sans` (`--font-heading` & `--font-body`) for clean scannable headings and body text, and `JetBrains Mono` (`--font-mono`) for telemetry, coordinates, and model tags.
- **Palette (`site/src/styles/tokens.css`):** Tinted midnight void (`#050912` / `#0a1120`), brass gold (`#d49b35`), fjord emerald (`#10b981`), and ocean cyan (`#0ea5e9`).

## 2. Architecture Overview
- **3D WebGPU / WebGL Ocean (`site/src/components/ocean/`):**
  - `fft-ocean-scene.ts`, `ship-mesh.ts`, `shaders/ship-surface.wgsl`: WebGPU FFT/Gerstner ocean with procedural 3D ships (`sloop`, `schooner`, `galleon`), depth testing, and camera projection pins.
  - `webgl-harbor-fallback.tsx`: Three.js + React Three Fiber WebGL fallback for non-WebGPU browsers.
- **Matchmaking Engine (`site/src/lib/matching.ts`, `knowledge-partner-matcher.tsx`):**
  - Computes mutual complementary skill coverage, desired learning overlap, shared AI models, commitment tempo, and collaboration intent.
- **State Persistence (`site/src/lib/store.ts`):**
  - Zustand v5 (`the-shipyard-community-v6` localStorage key) with SSR hydration guard (`use-has-hydrated.ts`), persistent match connections, self-service builder upsert (`upsertBuilderProfile`), and live `/api/backlink/check` verification.

## 3. Canonical Late-2026 Models (`CANONICAL_LLMS`)
- `Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-6 Astra`, `Gemini 4 Neon`, `DeepSeek-V4.1`, `Qwen4-Max`, `Llama 4 Scout`, `Mistral Large 4`, `Ollama / Lokalt`.

## 4. Routes
| Route | Purpose |
| :--- | :--- |
| `/home` | 3D WebGPU harbor, Knowledge & Partner Matchmaker, featured missions, Harbor Bridge |
| `/uppdrag` | Multi-filter developer missions, co-founder searches & knowledge swaps |
| `/medlemmar` | Match-sorted builder directory + manifest view + `BuilderDrawer` |
| `/sign-in` | Self-service builder onboarding (`displayName`, availability, exchange topics, AI stack) |
| `/profil/installningar` | Profile, skills/LLM/commitment/exchange studio, ship drydock, seaworthy check & GDPR |
| `/u/[username]` | Shareable public builder showcase & vessel blueprint |
| `/om-integritet` | GDPR Article 17 / 20 transparency policy |
| `/api/backlink/check` | SSRF-hardened website backlink checker |
| `/api/discord/interactions` | Ed25519 Discord slash command handler |

## 5. Verification & Vercel Hosting
- Vercel Root Directory: `site`
- Required local verification in `site/`:
  - `npx vgpu check ./src/components/ocean/shaders/ship-surface.wgsl --require-validation`
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run build`
