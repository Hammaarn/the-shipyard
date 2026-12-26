# The Shipyard (Varvet) — Web Application

The web application for **The Shipyard (Varvet)** in partnership with **OpenSverige** — a Swedish developer harbor for bidirectional knowledge exchange, AI workflow matching, and co-founder/team formation.

---

## Quick Start

```bash
# Install dependencies
npm install

# Start local development server (port 3000)
npm run dev

# Or build and run production server
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Vercel

1. Import the `the-shipyard` repository in Vercel.
2. Set **Root Directory** to `site`.
3. Leave Build Command (`npm run build`) and Output Directory (`.next`) as defaults.
4. No environment variables are required for the interactive 3D harbor, matchmaking workbench, builder onboarding, and catalog.
5. Optional production env vars (for Discord slash commands): `DISCORD_PUBLIC_KEY`.

---

## Core Modules

### 1. Interactive 3D Harbor & Sailing Ships (`src/components/ocean/`)
- **WebGPU Engine (`fft-ocean-scene.ts`, `ship-mesh.ts`, `shaders/ship-surface.wgsl`):** Full 3D Gerstner/FFT ocean surface with sculpted procedural 3D vessels (`sloop`, `schooner`, `galleon`) pitching smoothly on live waves with depth testing and sail subsurface lighting.
- **WebGL Fallback (`webgl-harbor-fallback.tsx`):** Automatic Three.js / React Three Fiber fallback with custom GLSL ocean shaders when WebGPU is unavailable.
- **Project Pins & Inspection Modal (`sailing-ships-fleet.tsx`):** Projected 3D masthead labels and hull hit targets synced at display refresh rate, opening a Radix portal modal with project stack and shipwright details.

### 2. Bidirectional Knowledge & Partner Matchmaker (`src/components/matchmaking/knowledge-partner-matcher.tsx`, `src/lib/matching.ts`)
- Interactive two-pane workbench scoring builders on mutual skill coverage, desired learning areas, AI model alignment, commitment tempo, and collaboration intent.
- Supports quick rig presets, live filtering, builder inspection drawer, and persistent match proposals (`sendMatchProposal`).

### 3. Missions & Samarbetsbörs (`src/app/(community)/uppdrag/page.tsx`)
- Multi-dimensional filtering across categories, collaboration types (`Efterlysning`, `Erbjudande`, `Medgrundare`), late-2026 LLMs (`Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-6 Astra`, `Gemini 4 Neon`, `DeepSeek-V4.1`, `Qwen4-Max`, `Llama 4 Scout`, `Mistral Large 4`, `Ollama / Lokalt`), and compensation including `Kunskapsutbyte / Sparring`.

### 4. Onboarding, Profiles & Verification (`(auth)/sign-in`, `profil/installningar`, `u/[username]`, `/api/backlink/check`)
- Self-service builder onboarding (`/sign-in`) to publish skills, knowledge-swap topics, availability, and AI stack.
- Shareable public profiles at `/u/[username]`.
- Real SSRF-hardened backlink crawler at `POST /api/backlink/check` powering the Seaworthy brass seal.
- GDPR Article 17 deletion and Article 20 JSON export.

---

## Quality Gates

```bash
npx vgpu check ./src/components/ocean/shaders/ship-surface.wgsl --require-validation
npx tsc --noEmit
npm run lint
npm run build
```
