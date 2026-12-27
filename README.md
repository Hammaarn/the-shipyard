# The Shipyard (Varvet)

> **Nordic Builder Harbor for Knowledge Exchange & Partner Matchmaking**
> **Showcase mode:** the site can be explored, but profiles, ships and missions stay in the visitor's own browser.

[![Next.js 16](https://img.shields.io/badge/Next.js-16%20Turbopack-000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![WebGPU](https://img.shields.io/badge/WebGPU-vgpu%20%2B%20R3F-38bdf8?style=flat-square)](https://www.w3.org/TR/webgpu/)
[![Zustand](https://img.shields.io/badge/State-Zustand%20v5-4338ca?style=flat-square)](https://zustand.js.org/)

---

## 1. Overview & Purpose

**The Shipyard (Varvet)** helps Swedish software engineers, designers, and AI systems builders match complementary expertise, exchange practical knowledge on modern model workflows, and form teams or co-founding partnerships.

- **Drydock & Harbor Metaphor:** Projects progress from exploratory builds in the drydock (`Slup`, `Skonare`, `Galeon`) to shipped vessels sailing across a live 3D ocean horizon.
- **Knowledge & Partner Matching (`/home#matchning`):** A deterministic bidirectional matching engine pairs builders who offer what you want to learn with partners who need what you already know, weighted by shared AI workflows (`Claude Opus 5.6`, `Claude Sonnet 5.6`, `GPT-6 Astra`, `Gemini 4 Neon`, `DeepSeek-V4.1`, `Qwen4-Max`, `Llama 4 Scout`, `Mistral Large 4`, `Ollama / Lokalt`), collaboration commitment, and team goals.
- **Live 3D WebGPU / WebGL Ships (`SailingShipsFleet`):** Procedural 3D ships ride real-time Gerstner/FFT ocean waves with depth testing, sail subsurface lighting, lantern glow, and automatic Three.js/R3F WebGL fallback.

---

## 2. Core Features

1. **Interactive 3D Sailing Fleet (`site/src/components/ocean/`):**
   - `fft-ocean-scene.ts` + `ship-mesh.ts` + WGSL shaders (`ship-surface.wgsl`) render 3D vessels synchronized with ocean waves and wake physics.
   - `webgl-harbor-fallback.tsx` provides automatic WebGL/R3F GLSL wave & ship rendering on browsers without WebGPU.
   - Projected 3D labels allow inspecting each shipped project, tech stack, and captain.
2. **Bidirectional Knowledge & Partner Matchmaker (`knowledge-partner-matcher.tsx` + `matching.ts`):**
   - Interactive two-pane workbench with instant rig presets, complementarity breakdown (*Du tillför partnern* / *Partnern tillför dig*), availability badges, exchange topics, and persistent match proposals.
3. **Missions & Samarbetsbörs (`/uppdrag`):**
   - URL-synced search and multi-dimensional filters for *Efterlysningar*, *Erbjudanden*, *Medgrundare*, compensation models (including *Kunskapsutbyte / Sparring*), and AI models.
4. **Self-Service Builder Onboarding & Public Profiles (`/sign-in`, `/u/[username]`, `/profil/installningar`):**
   - Interactive builder onboarding with availability tempo, mutual exchange topics, AI stack, copyable profile URLs, SSRF-hardened backlink verification (`/api/backlink/check`), and GDPR Article 17 erasure & Article 20 export.
5. **Tactical Harbor Bridge & Discord Slash Commands (`HarborTacticalBridge`, `/api/discord/interactions`):**
   - PPI vector radar of harbor vessels and Discord `/hitta` + `/profil` integration.

---

## 3. Repository Structure

```
the-shipyard/
├── README.md                  # Repository overview & Vercel guide
├── CLAUDE.md                  # Architecture & verification guide
├── PARKED_FEATURES.md         # Archived v1 commercial/escrow notes
├── docs/                      # Concept archive & session logs
├── plans/                     # Feature blueprints
└── site/                      # Next.js 16 web app (Vercel Root Directory)
    ├── next.config.ts         # Turbopack + WGSL loader config
    ├── package.json
    └── src/
        ├── app/               # App Router routes & API endpoints
        ├── components/        # Ocean 3D engine, matchmaking, vessels, nav
        ├── lib/               # Matching engine, Zustand v5 store, seeds
        ├── styles/            # Design tokens (`tokens.css`)
        └── types/             # TypeScript domain models
```

---

## 4. Running Locally & Deploying on Vercel

### Local Development
```bash
cd site
npm install
npm run dev
# -> http://localhost:3000
```

### Production Build & Quality Checks
```bash
cd site
npx vgpu check ./src/components/ocean/shaders/ship-surface.wgsl --require-validation
npx tsc --noEmit
npm run lint
npm run build
npx next start -p 3000
```

### Vercel Hosting
1. Connect this GitHub repository in **Vercel -> Add New Project**.
2. Configure **Root Directory**: `site` (Framework Preset: **Next.js**).
3. Deploy. The UI and the 3D ocean work without any environment variables.

### Showcase mode
`SHOWCASE_MODE` in `site/src/lib/showcase.ts` turns off shared storage, Discord login and the Discord slash commands. `POST /api/community` has no login or ownership check, so leave the switch on until it does. Opening the shared community also needs a Redis store (`KV_REST_API_URL`, `KV_REST_API_TOKEN`), `SESSION_SECRET`, `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` and `DISCORD_PUBLIC_KEY`.

---

## 5. Contributing

Pull requests are welcome. Anything that changes the look, motion or wording must fit the theme: a shipyard in the Swedish archipelago, as a metaphor for shipping real projects. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.
