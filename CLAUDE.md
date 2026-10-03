# The Shipyard — OpenSverige Matchmaking & Member Profiles (v2)

Community matchmaking, member profiles, and hackathon crew builder for the Swedish developer ecosystem (OpenSverige).
Operated in partnership with non-profit community associations.

## The Core Metaphor & Theme
- **The Shipyard (Varvet):** The harbor where AI builders gather to build and assist each other on projects.
- **A Boat is a Project (Skeppet):** Every project or hackathon build is a vessel in the dry dock being assembled.
- **Crew (Besättningen):** Builders finding their teammates (frontend, backend, design, AI/systems).
- **Setting Sail (Sätt segel!):** When a project is completed and shipped, the vessel launches and sets sail across the ocean.
- **Vibe:** Clean, vibrant, warm Scandinavian maritime craft with delightful, memorable nautical micro-interactions.

## Stack & Design Arsenal
- **Framework:** Next.js 15/16 (App Router), React 19, TypeScript strict
- **Styling & Kinetic UI:** Tailwind CSS v4, Motion (motion.dev), ReactBits (reactbits.dev), KokonutUI (kokonutui.com), 21st.dev
- **Primitives & Components:** shadcn/ui (ui.shadcn.com), Radix UI (radix-ui.com), Tabler Icons (tabler.io/icons), Uiverse (uiverse.io)
- **3D & Water Engine:** vgpu.sh (WebGPU inverse FFT volumetric water & particle waves), Three.js / R3F fallback, Meshy AI (meshy.ai) 3D vessel models
- **Database & Auth:** PostgreSQL (Supabase / Postgres), Discord OAuth2 + Discord Bot Interactions API
- **MCP Tooling:** vgpu MCP configured in `mcp_config.json` for WebGPU docs and verified shader examples

## Strategic Pillars & Compliance (Non-Negotiable)
1. **Strict Opt-In & Privacy First:** Inga profiler skapas automatiskt. Medlemmen väljer själv vad som visas och var (Discord eller publikt).
2. **GDPR Brandvägg:** Föreningens medlemsregister (bokföring, legala medlemmar) hålls fysiskt och logiskt separerat från profildatabasen utan separat samtycke.
3. **1-Klick Radering:** Komplett rätt till radering (GDPR Article 17) för användaren direkt i profilstudion.
4. **Community Sync:** Automatisk synkronisering av Discord-roller för teknikområden och "Öppen för samarbete".

## Core Commands & Routes
- Web Directory: `/medlemmar` (Varvskatalogen — faceted search by skill & crew status)
- Member Profile: `/u/[username]` (Skepparens profil)
- Profile Studio: `/profil/installningar` (Båtbyggarstudion + GDPR privacy center)
- Hackathon Matchmaking: `/hackathons` (Kölhalning & Teammatching)
- Discord Slash Commands: `/hitta <teknik> [söker]`, `/profil`

## Roadmap
```
plans/
├── 06-community-matchmaking-profiles.md — Primary active roadmap & implementation plan
├── PARKED_FEATURES.md                   — Archived pirate raids, 7-character scanners & marketplace escrow
└── ... legacy plans (00-05) archived
```
