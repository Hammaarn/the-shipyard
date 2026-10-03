# OpenSverige — Matchmaking & Medlemsprofiler (Shipyard v2)
## Enterprise Master Product Specification & Architecture Blueprint

> **Document Version:** 2.0.0-ENTERPRISE  
> **Status:** Approved for Implementation  
> **Owners:** Erik & Community Engineering Team  
> **Target Entity:** Föreningen OpenSverige (Ideell förening)  
> **Domain:** `opensverige.se` + Discord Ecosystem  

---

## Table of Contents
1. [Executive Summary & Strategic Thesis](#1-executive-summary--strategic-thesis)
2. [Stakeholder Personas & Value Loops](#2-stakeholder-personas--value-loops)
3. [Upstream & Downstream Systems Analysis](#3-upstream--downstream-systems-analysis)
4. [Legal, GDPR & Governance Framework](#4-legal-gdpr--governance-framework)
5. [End-to-End Technical Architecture](#5-end-to-end-technical-architecture)
6. [Data Model & Canonical Taxonomy](#6-data-model--canonical-taxonomy)
7. [Discord Bot & Interactions Engine](#7-discord-bot--interactions-engine)
8. [Web Application & Profile Studio Experience](#8-web-application--profile-studio-experience)
9. [Hackathon & Teammate Matchmaking Engine](#9-hackathon--teammate-matchmaking-engine)
10. [Cross-Community Federation Architecture](#10-cross-community-federation-architecture)
11. [Security, Anti-Abuse & Rate-Limiting](#11-security-anti-abuse--rate-limiting)
12. [Detailed 5-Phase Implementation Roadmap](#12-detailed-5-phase-implementation-roadmap)
13. [Risk Register & Contingency Matrix](#13-risk-register--contingency-matrix)

---

## 1. Executive Summary & Strategic Thesis

### 1.1 The Core Problem
Discord is the de facto headquarters for technical communities, yet its metadata layer is fundamentally impoverished. Members appear merely as arbitrary handles with ephemeral status messages. In an active community of hundreds or thousands of developers, designers, and founders, high-potential collaborations stall because:
1. **Opaque Competencies:** You cannot easily determine who writes Rust, who designs in Figma, or who deploys Kubernetes clusters.
2. **Invisible Intent:** There is no ambient signal indicating whether someone is open to side projects, actively looking for a co-founder, or seeking a hackathon teammate.
3. **Walled Garden Friction:** Portfolios, GitHub repositories, and past projects are buried in fleeting `#introduce-yourself` channel history, never indexed or searchable.

### 1.2 The Strategic Solution
**Shipyard v2 (OpenSverige Matchmaking & Member Profiles)** is a decentralized competence and collaboration protocol designed specifically for Swedish developer communities:
- **Zero Friction Ingestion:** Discord OAuth creates an instant bridge between chat identity and technical portfolio.
- **Bi-Directional State Synchronization:** Web profile changes (skills, open-to-collaborate status) instantly reflect as Discord roles and slash command metadata.
- **Strict Opt-In Privacy & GDPR Firewall:** Zero mandatory profiling, complete member sovereignty, and strict physical separation from the non-profit association’s legal member registry.
- **Actionable Discovery:** Real-time search in Discord (`/hitta rust figma`) and an ultra-fast, keyboard-navigable web catalog at `opensverige.se/medlemmar`.
- **Hackathon Velocity:** Instant teammate pairing based on complementary skill graphs for Swedish and Nordic hackathons.

---

## 2. Stakeholder Personas & Value Loops

```
┌────────────────────────────────────────────────────────────────────────┐
│                        COMMUNITY VALUE FLYWHEEL                        │
│                                                                        │
│    ┌──────────────┐          1. Opt-In & Tag Skills        ┌─────────┐ │
│    │  New Member  │───────────────────────────────────────►│ Discord │ │
│    └──────────────┘                                        │  Roles  │ │
│           ▲                                                └────┬────┘ │
│           │ 4. Successful Collab                                │      │
│           │    & Community Growth                               │ 2. Discovery
│           │                                                     ▼      │
│    ┌──────┴───────┐        3. Match / Teammate Formed     ┌─────────┐  │
│    │  Hackathon / │◄──────────────────────────────────────│ /hitta  │  │
│    │  Side Project│                                       │ Catalog │  │
│    └──────────────┘                                       └─────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Persona Matrix

| Persona | Motivation | Pain Point | Platform Value Driver |
|---|---|---|---|
| **The Solo Builder ("Lukas")** | Wants to participate in Hack for Sweden or build an AI tool; lacks design/frontend skills. | Can't find a reliable designer on Discord; posting in `#general` gets drowned out. | Runs `/hitta ui/ux hackathon` or browses `/medlemmar?skill=Figma&seeking=team`; connects with verified members in 2 minutes. |
| **The Senior Mentor ("Karin")** | Experienced tech lead wanting to give back to Swedish open source. | Doesn't want unsolicited DMs, but wants to mentor serious junior/mid devs. | Toggles `seeking: ['mentee']`, sets visibility to `members_only`, filters incoming requests via Discord profile card. |
| **The Association Member ("Magnus")** | Active supporting member of OpenSverige association. | Wants to support the non-profit ecosystem, build community prestige. | Receives `Föreningsmedlem 🌟` badge, verified backlink showcase, ability to initiate community initiatives. |
| **The Privacy-Conscious Dev ("Elin")** | Works at an enterprise; contributes to open source on weekends. | Reluctant to share full name or employer; terrified of recruiter spam. | Operates under Discord pseudonym, sets visibility to `discord_only`, audits data with 1-click JSON export. |

---

## 3. Upstream & Downstream Systems Analysis

### 3.1 Upstream Impacts (Inputs & Dependencies)
1. **Discord API & Gateway Mechanics:**
   - *Dependency:* Discord Application Bot & OAuth2.
   - *Risk:* Discord Rate Limiting on Guild Member Role Updates (10 operations / 10s per guild bucket).
   - *Mitigation:* Role synchronization cannot be executed synchronously on the web request thread. All role mutations must be dispatched to an asynchronous PostgreSQL-backed job queue (`role_sync_queue`) with exponential backoff and batching.
   - *Scope Limitation:* The bot only requests `identify` and `guilds.members.read` for OAuth; it uses a privileged Gateway Bot token for guild role management.
2. **Discord Username Migration:**
   - Discord phased out 4-digit discriminators (`User#1234`) in favor of global alphanumeric handles (`@username`) and global display names.
   - *Architecture Rule:* Database primary keys must **never** depend on Discord usernames. The sole immutable external identifier is the 64-bit integer Discord Snowflake ID (`discord_user_id` as string/BigInt).

### 3.2 Downstream Impacts (Consumers & Integrations)
1. **Search & Indexing Engine:**
   - Searching `/hitta rust design` in Discord or typing in the web search bar requires tokenized full-text search with typo tolerance.
   - *Implementation:* PostgreSQL GIN indexing over array fields (`skills`, `seeking`, `interests`) combined with `pg_trgm` similarity search for Swedish and English tech vernacular.
2. **Backlink Verification Engine:**
   - Members providing a portfolio URL can claim a "Verified Backlink" badge if their personal site links back to `opensverige.se`.
   - *Security Risk (SSRF & DoS):* Scraping external user URLs can expose internal microservices or hang server threads.
   - *Mitigation:* Isolated SSRF-safe scraping client:
     - Disallow IPv4 private blocks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8`, `169.254.0.0/16`).
     - Hard 3.5s timeout.
     - Maximum 1MB response stream cap.
     - User-Agent header: `OpenSverigeBot/2.0 (+https://opensverige.se/bot)`.
3. **Recruiter Harvesting & Anti-Scraping:**
   - Open directories are vulnerable to commercial recruitment crawlers scraping email and Discord handles.
   - *Mitigation:* Rate limiting on public directory endpoints via Cloudflare / Upstash Redis; obfuscated Discord contact links; no public plaintext email exposures; strict Robots.txt disallowing commercial scraper bots.

---

## 4. Legal, GDPR & Governance Framework

### 4.1 Legal Entity & Roles
- **Personuppgiftsansvarig (Data Controller):** Föreningen OpenSverige (Ideell förening, org.nr registreras i stadgar).
- **Kontaktpunkt för dataskydd:** `dataskydd@opensverige.se`.
- **Tillämplig lagstiftning:** EU Dataskyddsförordning (GDPR), Lag (2018:218) med kompletterande bestämmelser till EU:s dataskyddsförordning, samt e-databaser och upphovsrätt.

### 4.2 Laglig Grund (Legal Basis)
1. **Profilering och Publikation (GDPR Art. 6.1(a) — Samtycke):**
   - Inga profiler genereras automatiskt när en medlem ansluter till Discord.
   - Skapandet av en profil kräver ett aktivt, informerat och explicit samtycke genom en omarkerad kryssruta vid onboarding:
     > *"Jag samtycker till att OpenSverige lagrar och visar mina angivna kompetenser och profiluppgifter i enlighet med mina valda synlighetsinställningar."*
2. **Discord-botens interaktioner (GDPR Art. 6.1(f) — Berättigat intresse):**
   - Behandling av Discord-kommandon (`/hitta`, `/profil`) sker med stöd av berättigat intresse för att tillhandahålla communityfunktioner som medlemmen själv initierar.

### 4.3 Den Absoluta Medlemsregister-Brandväggen (Strict Firewall)
```
┌───────────────────────────────────────┐       FIREWALL        ┌───────────────────────────────────────┐
│     FÖRENINGENS MEDLEMSREGISTER       │     (No Connection)   │       COMMUNITY MATCHMAKING DB        │
│   (Bokföring, Stadgar, Avgifter)      │  ◄═════════════════►  │        (Public / Opt-In)              │
│                                       │                       │                                       │
│ - Fullständigt juridiskt namn         │                       │ - Discord Snowflake ID                │
│ - Personnummer / Födelsedatum         │                       │ - Discord Avatar & Handle             │
│ - Postadress & Telefonnummer          │                       │ - Självrapporterade kompetenser       │
│ - Medlemsavgiftstransaktioner         │                       │ - Samarbetsstatus & GitHub            │
└───────────────────────────────────────┘                       └───────────────────────────────────────┘
```
- **Policy:** Föreningens officiella medlemsförteckning (som regleras av föreningens stadgar och bokföringslagen) får **aldrig** samköras med matchmaking-databasen via automatiska databasrelationer.
- **Föreningsmedlem-verifiering:** Verifiering av att en användare är betalande föreningsmedlem sker uteslutande genom att styrelsen tilldelar rollen `@Föreningsmedlem` i Discord manuellt eller via en engångsverifieringstoken. Databasen sparar endast en boolean flagga `is_association_member: true`, aldrig föreningsregistrets underliggande personnummer eller adress.

### 4.4 Rätten till radering (GDPR Art. 17) & Dataportabilitet (Art. 20)
- **1-Klicks Datadump:** Medlemmen kan i inställningarna ladda ned all lagrad information som `opensverige-data.json`.
- **1-Klicks Total Radering:** Vid klick på "Radera min profil permanent":
  1. Databasraden i `member_profiles` raderas permanent (Hard delete eller anonymiserande kryptografisk purge).
  2. Synkroniseringsjobb triggas till Discord-boten som omedelbart tar bort alla tilldelade teknikroller och samarbetsroller från användarens Discord-konto.
  3. Alla sparade länkar och cachade avatarer raderas omedelbart.

---

## 5. End-to-End Technical Architecture

```
                                  [ DISCORD GUILD ]
                                  - 1,000+ Members
                                  - Managed Roles (@Rust, @Design, @Öppen)
                                         ▲
                                         │ WebSocket / REST API
                                         ▼
                     ┌─────────────────────────────────────────┐
                     │           DISCORD BOT WORKER            │
                     │  - Slash Commands (/hitta, /profil)     │
                     │  - Role Sync Consumer (BullMQ / Queue)  │
                     │  - REST Client (Discord.js / Interactions)
                     └───────────────────▲─────────────────────┘
                                         │
                                         │ Shared Postgres State
                                         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      POSTGRESQL DATABASE (SUPABASE)                    │
│                                                                        │
│  - member_profiles        - hackathons            - audit_consents     │
│  - skill_tags (canonical) - hackathon_teams       - role_sync_jobs     │
└────────────────────────────────────────▲───────────────────────────────┘
                                         │
                                         │ Drizzle ORM / Supabase Client
                                         ▼
                     ┌─────────────────────────────────────────┐
                     │          OPENSVERIGE.SE WEB APP         │
                     │  - Next.js 15 App Router (React 19)     │
                     │  - Discord OAuth2 Provider              │
                     │  - Directory (/medlemmar)               │
                     │  - Profile Studio (/profil/installningar)
                     │  - Hackathons (/hackathons)             │
                     └─────────────────────────────────────────┘
```

### 5.1 Architecture Decision Records (ADRs)

#### ADR 01: Single Source of Truth for Member Profiles
- **Decision:** The web database (`member_profiles`) is the primary source of truth. Discord roles are a downstream cache representation of skills and collaboration status.
- **Rationale:** Discord role names cannot exceed 100 characters, servers have a hard limit of 250 roles, and complex user bios cannot fit in Discord metadata.

#### ADR 02: Hybrid Discord Bot Execution
- **Decision:** Run slash command responses via edge-compatible Next.js API Routes (`/api/discord/interactions`) validating Ed25519 signatures, paired with a lightweight Node.js daemon for background role synchronization.
- **Rationale:** Zero cold-start latency for `/hitta` and `/profil` commands; scalable async queuing for bulk role assignments.

#### ADR 03: Profile Visibility Enforcement
- **Decision:** Three-tier visibility enum:
  1. `public`: Accessible to all internet traffic, indexed by search engines, viewable in `/medlemmar`.
  2. `members_only` (Default): Only accessible to authenticated Discord members logged into `opensverige.se` and via the Discord `/hitta` bot. Blocked from unauthenticated public web traffic.
  3. `hidden`: Profile disabled. Excluded from all search queries, Discord commands, and role synchronization.

---

## 6. Data Model & Canonical Taxonomy

### 6.1 PostgreSQL DDL Schema

```sql
-- Enums
CREATE TYPE profile_visibility AS ENUM ('public', 'members_only', 'hidden');
CREATE TYPE collaboration_intent AS ENUM ('team', 'mentor', 'mentee', 'project', 'co_founder');
CREATE TYPE hackathon_status AS ENUM ('upcoming', 'in_progress', 'completed');
CREATE TYPE team_role_status AS ENUM ('open', 'filled');

-- 1. Member Profiles Table
CREATE TABLE public.member_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discord_user_id TEXT UNIQUE NOT NULL,       -- Discord Snowflake
    discord_username TEXT NOT NULL,              -- e.g. "erikdev"
    discord_global_name TEXT,                    -- e.g. "Erik"
    discord_avatar_hash TEXT,                    -- CDN Hash
    display_name TEXT NOT NULL,
    headline VARCHAR(120),                       -- e.g. "Fullstack & Systems Engineer"
    bio TEXT,                                    -- Markdown supported
    location TEXT,                               -- e.g. "Stockholm / Distans"
    
    -- Status & Matching
    is_open_for_collaboration BOOLEAN NOT NULL DEFAULT false,
    seeking collaboration_intent[] NOT NULL DEFAULT '{}',
    skills TEXT[] NOT NULL DEFAULT '{}',         -- Canonical skill slugs
    interests TEXT[] NOT NULL DEFAULT '{}',
    
    -- Links & Verification
    github_username TEXT,
    website_url TEXT,
    has_verified_backlink BOOLEAN NOT NULL DEFAULT false,
    backlink_checked_at TIMESTAMPTZ,
    
    -- Association & Visibility
    is_association_member BOOLEAN NOT NULL DEFAULT false,
    visibility profile_visibility NOT NULL DEFAULT 'members_only',
    
    -- GDPR & Consent
    gdpr_consent_given BOOLEAN NOT NULL DEFAULT false,
    gdpr_consent_at TIMESTAMPTZ,
    gdpr_consent_ip_hash TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indices for instant search
CREATE INDEX idx_members_discord_id ON public.member_profiles(discord_user_id);
CREATE INDEX idx_members_skills ON public.member_profiles USING GIN (skills);
CREATE INDEX idx_members_seeking ON public.member_profiles USING GIN (seeking);
CREATE INDEX idx_members_collab ON public.member_profiles (is_open_for_collaboration) 
    WHERE is_open_for_collaboration = true;
CREATE INDEX idx_members_visibility ON public.member_profiles (visibility);

-- 2. Canonical Skill Registry
CREATE TABLE public.canonical_skills (
    slug TEXT PRIMARY KEY,                       -- e.g. "rust"
    display_name TEXT NOT NULL,                  -- e.g. "Rust"
    category TEXT NOT NULL,                      -- e.g. "Languages", "Frontend", "Design"
    discord_role_name TEXT,                      -- Role to sync in Discord: "Rust"
    discord_role_id TEXT,                        -- Snowflake ID of the Discord role
    is_top_level BOOLEAN NOT NULL DEFAULT false  -- Show in primary search chips
);

-- 3. Role Sync Queue
CREATE TABLE public.role_sync_queue (
    id BIGSERIAL PRIMARY KEY,
    discord_user_id TEXT NOT NULL,
    roles_to_add TEXT[] NOT NULL DEFAULT '{}',
    roles_to_remove TEXT[] NOT NULL DEFAULT '{}',
    attempts INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Hackathons Table
CREATE TABLE public.hackathons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    organizer TEXT NOT NULL,                     -- e.g. "AI Sweden", "OpenSverige"
    website_url TEXT,
    location TEXT NOT NULL,                      -- "Stockholm / Hybrid"
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    status hackathon_status NOT NULL DEFAULT 'upcoming',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Hackathon Teams & Teammate Requests
CREATE TABLE public.hackathon_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hackathon_id UUID NOT NULL REFERENCES public.hackathons(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
    team_name TEXT NOT NULL,
    pitch TEXT NOT NULL,
    max_members INT NOT NULL DEFAULT 4,
    discord_channel_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.hackathon_team_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL REFERENCES public.hackathon_teams(id) ON DELETE CASCADE,
    role_title TEXT NOT NULL,                    -- e.g. "UI/UX Designer", "Rust Specialist"
    required_skills TEXT[] NOT NULL DEFAULT '{}',
    status team_role_status NOT NULL DEFAULT 'open',
    assigned_member_id UUID REFERENCES public.member_profiles(id) ON DELETE SET NULL
);
```

### 6.2 Canonical Skill Taxonomy Seed
To prevent tag entropy (e.g. `react`, `React.js`, `reactjs`), the system establishes canonical taxonomy mappings:
- **Languages:** `rust` (Rust), `typescript` (TypeScript), `python` (Python), `go` (Go), `csharp` (C# / .NET), `elixir` (Elixir), `swift` (Swift), `cpp` (C++).
- **Frontend & App:** `react` (React / Next.js), `vue` (Vue / Nuxt), `svelte` (Svelte / SvelteKit), `tailwind` (Tailwind CSS), `react-native` (React Native), `flutter` (Flutter).
- **Backend & Data:** `postgres` (PostgreSQL), `graphql` (GraphQL), `nodejs` (Node.js), `docker` (Docker / Containers), `kubernetes` (Kubernetes), `supabase` (Supabase).
- **Design & Product:** `figma` (Figma), `ui-ux` (UI/UX Design), `design-systems` (Design Systems), `product-management` (Product Management).
- **AI & Systems:** `llm-agents` (LLM & Agents), `pytorch` (PyTorch), `embedded` (Embedded / IoT), `robotics` (Robotics).

---

## 7. Discord Bot & Interactions Engine

### 7.1 Slash Commands Specifications

#### Command 1: `/profil`
- **Purpose:** Inspect personal profile state, toggle collaboration readiness, and trigger immediate sync.
- **Output:** Ephemeral or public Rich Discord Embed.
- **Interactive UI Components:**
  - `[ Button: 🟢 Öppen för samarbete ]` (Toggles status on click; updates embed color to green/grey).
  - `[ Button: ✏️ Redigera Profil ]` (Link button opening `https://opensverige.se/profil/installningar`).
  - `[ Button: 🔄 Synka Roller ]` (Dispatches sync job to harmonize Discord roles with profile tags).

```
┌─────────────────────────────────────────────────────────────┐
│ 🟢 Medlemsprofil: Erik Lindström                            │
│                                                             │
│ Fullstack-utvecklare med fokus på Rust och distribuerade    │
│ system. Bygger öppna verktyg för svenska utvecklare.         │
│                                                             │
│ 🛠️ Kompetenser: Rust • TypeScript • Next.js • PostgreSQL    │
│ 🎯 Söker: Lagkamrater till Hackathons • Open source-projekt │
│ 📍 Plats: Stockholm / Distans                               │
│ 🔗 GitHub: github.com/erik • Portfolio: erik.dev (Verifierad)│
│                                                             │
│ [🟢 Ändra till Upptagen]  [✏️ Redigera på webben] [🔄 Synka]  │
└─────────────────────────────────────────────────────────────┘
```

#### Command 2: `/hitta <teknik> [söker]`
- **Purpose:** Fast contextual peer lookup directly in Discord channels.
- **Options:**
  - `teknik` (String, Required, Autocomplete enabled): Primary technical tag (e.g. `rust`, `figma`, `react`).
  - `söker` (String, Optional, Choices: `team`, `mentor`, `mentee`, `projekt`, `alla`): Filter by intent.
- **Execution Logic:**
  1. Queries PostgreSQL for active profiles (`visibility IN ('public', 'members_only')` and `is_open_for_collaboration = true`).
  2. Ranks results by matching tags and association membership status.
  3. Returns a compact multi-card embed with direct Discord mentions (`<@discord_user_id>`), brief bio, and web profile link.

### 7.2 Guild Role Automation Engine
- **Role Hierarchy Enforcement:**
  The OpenSverige bot must sit above the managed community roles in the Discord Server Settings:
  ```
  [ Administrator Roles ]
  [ OpenSverige Bot ] ◄── Bot role position
  ── MANAGED ROLES BELOW ──
  [@Öppen för samarbete 🟢]
  [@Rust]
  [@TypeScript]
  [@Design / UX]
  [@Föreningsmedlem 🌟]
  [@Everyone]
  ```
- **Sync Throttling:** Background worker batches member role updates, respecting Discord's 10 req/10s bucket limit to prevent guild-wide HTTP 429 timeouts.

---

## 8. Web Application, Nautical Metaphor & World-Class Design Arsenal

### 8.1 The Shipyard Metaphor: Boats, Builders & Setting Sail
The design intentionally avoids generic corporate SaaS monotony. It celebrates a **clean, vibrant, and delightfully memorable maritime craft theme**:
* **The Shipyard (Varvet):** The central harbor where AI builders and developers dock to collaborate, exchange tools, and assemble projects.
* **A Boat is a Project (Skeppet):** Every project, startup idea, or hackathon build is represented as a vessel in the dry dock:
  * *Sloop / Eka:* Fast weekend hack or micro-tool (1–2 builders).
  * *Schooner / Skonare:* Mid-sized open-source framework or community app (2–4 crew).
  * *Galleon / Galeon:* Flagship community infrastructure or enterprise platform (full crew).
* **The Crew (Besättningen):** Teammates assembling their vessel roles:
  * *Skeppare:* Product Lead / Founder
  * *Rorsman:* Frontend / UI Craft
  * *Maskinist:* Backend / Distributed Systems
  * *Navigatör:* AI / LLM / Data Engineering
  * *Segelmakare:* Design / Design Systems / UX
* **Setting Sail (Sätt segel!):** When a project or hackathon milestone is completed and "shipped", the vessel launches off the slipway and sets sail across the open ocean canvas!

### 8.2 The Curated Design Arsenal (22 Special Weapons)

| Category | Primary Resources | Integration & Execution Role in Shipyard |
|---|---|---|
| **Ocean & Fluid WebGPU** | [vgpu.sh](https://vgpu.sh/) | Volumetric deep-water surface driven by inverse FFT and Phillips spectrum (`fft-ocean`), with particles riding waves and bloom. Configured via MCP (`npx vgpu mcp`) with WebGL fallback. |
| **Kinetic Motion & Springs** | [motion.dev](https://motion.dev/), [swishy.ai](https://www.swishy.ai/) | Framer Motion / Motion layout animations: boat slipway launch animations, fluid drawer swipes, tactile button spring physics. |
| **High-Craft UI Primitives** | [21st.dev](https://21st.dev/), [kokonutui.com](https://kokonutui.com/), [reactbits.dev](https://reactbits.dev/) | Luminous border shaders, dock hover magnification, particle text reveals for community stats, interactive harbor map cards. |
| **Tactile Elements & Switches** | [uiverse.io](https://uiverse.io/), [ui.watermelon.sh](https://ui.watermelon.sh/) | Custom nautical brass toggle switches for "Öppen för samarbete 🟢", textured physical buttons, depth shadows. |
| **Accessible Core Primitives** | [ui.shadcn.com](https://ui.shadcn.com/), [radix-ui.com](https://radix-ui.com/) | Accessible dialogs, popovers, dropdown menus, and command palettes (`⌘K`). |
| **Iconography & Shapes** | [tabler.io/icons](https://tabler.io/icons), [bookofshapes.com](https://bookofshapes.com/) | Crisp nautical & technical icons (anchors, compass, steering wheel, git commit, terminal, layers). |
| **Lighting & Atmospheric Palette** | [bklit.com](https://bklit.com/), [coolors.co](https://coolors.co/) | Deep maritime obsidian (`#070B12`), bioluminescent seafoam (`#00f0ff` / `#10b981`), lantern brass (`#f59e0b`), sail white (`#f8fafc`). |
| **3D Vessels & Vector Assets** | [meshy.ai](https://meshy.ai/sv), [img2threejs](https://github.com/img2threejs/img2threejs), [recraft.ai](https://www.recraft.ai/ai-image-vectorizer) | 3D stylized low-poly vessel assets and clean vector badges. |
| **Social Previews & Media** | [remotion.dev](https://www.remotion.dev/), [getlayers.ai](https://www.getlayers.ai/) | Dynamic OpenGraph image generation: auto-rendering the builder's custom ship sailing into the OpenSverige archipelago on `/api/og/u/[username]`. |
| **Typography & Layout Rhythm** | [typeui.sh](https://www.typeui.sh/), [onepagelove.com](https://onepagelove.com/), [svgator.com](https://www.svgator.com/) | Bold typographic hierarchy (Geist Sans + Geist Mono) with SVG wave dividers. |

### 8.3 Route Architecture & Screen Workflows

```
/
├── medlemmar/                 ── Varvskatalogen: Searchable directory with faceted crew filters
├── u/[username]/              ── Skepparens Profil: Member showcase with ship status & verified backlink
├── hackathons/                ── Kölhalning & Matchmaking: Hackathon calendar & crew vacancy board
│   └── [slug]/                ── Specific hackathon shipyard board
├── projekt/                   ── Skeppsvarvet: Active boats under construction seeking crew
│   └── [id]/                  ── Vessel dry dock view (crew positions open/filled)
├── profil/
│   └── installningar/         ── Båtbyggarstudion: Profile editor, vessel customizer & GDPR privacy center
└── om-integritet/             ── Plain-Swedish GDPR & data protection transparency
```

#### Route: `/medlemmar` (Varvskatalogen)
- **Ambient Header:** Real-time WebGPU / Canvas water surface with small sailboats gliding across when projects ship.
- **Search Command (`⌘K`):** Instant search for skills (`rust`, `figma`, `nextjs`, `pytorch`).
- **Crew Filter Controls:**
  - Tactile brass switch: *"Endast tillgänglig besättning (Öppen för samarbete)"*.
  - Seeking chips: *"Söker besättning (Team)"*, *"Söker mentor"*, *"Söker projekt att bygga"*.
  - Region filter: *"Stockholm"*, *"Göteborg"*, *"Malmö"*, *"Hela Sverige / Distans"*.
- **Member Card Grid:**
  - Avatar with ambient emerald "Öppen för samarbete" ring.
  - Display name, Discord handle, role title.
  - Active boat tag (e.g. *Bygger: OpenLLM-Sverige* ⛵).
  - Skill pills with category accents.
  - External links: GitHub, Portfolio with verified backlink anchor icon.
  - Action button: `Mönstra på (Kontakta via Discord)`.

#### Route: `/profil/installningar` (Båtbyggarstudion)
- **Identity Sync:** Live Discord avatar and Snowflake ID.
- **Skills & Roles Customizer:** Autocomplete tag pills linked to canonical taxonomy.
- **Collaboration Readiness:** Tactile toggle that instantly queues a Discord role update.
- **Vessel Builder:** Customize your current project boat (Name, Description, Seeking Roles).
- **Backlink Verification Studio:**
  - Input: Personal site URL.
  - Action: Real-time safe crawler checks for backlink to `opensverige.se` and awards the "Sjöduglig" (Seaworthy) verified backlink badge.
- **GDPR Privacy & Data Center:**
  - Button: `[ Ladda ned mina varvsdata (JSON) ]`
  - Button: `[ Lämna hamnen permanent (Radera profil) ]` (Wipes DB rows and strips Discord roles).

---

## 9. Hackathon & Teammate Matchmaking Engine

Swedish tech communities thrive during hackathons (Hack for Sweden, AI Sweden, Nordic Game Jam, local university events). The platform bridges the "teammate gap":

### 9.1 Teammate Pairing Workflow
1. **Event Registration:** OpenSverige maintains an active calendar of Swedish hackathons.
2. **Post a Team Need:** A member posts a team listing:
   - *Example:* "Team Algoritm (2/4 medlemmar): Vi har två backend-utvecklare i Python/FastAPI, söker 1 UI/UX-designer i Figma och 1 frontend-utvecklare i React/Tailwind."
3. **Automated Skill Compatibility Matrix:**
   The algorithm ranks community members who:
   - Have toggled `is_open_for_collaboration = true`
   - Have `seeking` containing `'team'`
   - Possess skills matching `required_skills` (e.g. `Figma`, `React`)
4. **Direct Channel Bridge:**
   Clicking "Bjud in till laget" generates an ephemeral Discord invite or pings the member with a pre-formatted matchmaking invitation.

---

## 10. Cross-Community Federation Architecture

The vision specifically highlights: *"Potentiell: samarbete med andra svenska communities (även över communitygränser)"*.

### 10.1 Multi-Guild Federation Model
Instead of locking the platform to a single Discord guild, Shipyard v2 is engineered with a **Community Federation Schema**:
```sql
CREATE TABLE public.partner_communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guild_id TEXT UNIQUE NOT NULL,               -- Discord Server ID
    community_name TEXT NOT NULL,                -- e.g. "Kodapor", "Rust Sverige", "Sthlm Startups"
    invite_url TEXT,
    logo_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.member_guild_affiliations (
    member_id UUID NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
    community_id UUID NOT NULL REFERENCES public.partner_communities(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (member_id, community_id)
);
```

### 10.2 Privacy Boundaries in Federation
- **Scoped Visibility:** Members can declare which partner communities can search their profile.
- **Badges:** When a user searches `/hitta` in the "Rust Sverige" Discord server, members belonging to both OpenSverige and Rust Sverige display community verification badges.

---

## 11. Security, Anti-Abuse & Rate-Limiting

1. **SSRF Prevention in Backlink Crawler:**
   - Dedicated Node.js crawler module checking DNS resolution prior to initiating HTTP GET.
   - Rejects private IP ranges (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, AWS/Cloud metadata `169.254.169.254`).
2. **Ed25519 Cryptographic Verification on Discord Interactions:**
   - All inbound webhooks to `/api/discord/interactions` MUST verify the `X-Signature-Ed25519` and `X-Signature-Timestamp` headers using Discord's Public Key. Unsigned requests are rejected with HTTP 401.
3. **Harvester Protection & Rate Limiting:**
   - Public directory endpoints capped at 30 requests per minute per IP.
   - Discord contact buttons require user session validation to prevent mass email/handle scraping.
4. **Content Moderation & Toxic Handle Protection:**
   - Bio inputs sanitized against XSS via DOMPurify / sanitize-html.
   - Swedish profanity and hate speech filter applied to display names and headlines.

---

## 12. Detailed 5-Phase Implementation Roadmap

### Phase 1: Legacy Deconstruction & Parking (Current Sprint)
- [x] Create [`PARKED_FEATURES.md`](file:///c:/Users/Erik/Documents/AntiGravity%20Projects/the-shipyard/PARKED_FEATURES.md) archiving pirate raid characters, scanner contracts, and 3D harbor assets.
- [x] Initialize Git repository baseline snapshot.
- [ ] Prune unused routes: `site/src/app/(scan)/*`, `site/src/app/(client)/*`, `site/src/app/(builder)/*`.
- [ ] Remove pirate stylesheets (`pirate.css`) and Three.js harbor scenes from active bundle.
- [ ] Ensure Next.js build passes cleanly (`npm run build`).

### Phase 2: Schema Migration & Discord Authentication
- [ ] Implement Drizzle / PostgreSQL schema: `member_profiles`, `canonical_skills`, `role_sync_queue`.
- [ ] Configure Discord OAuth2 authentication provider.
- [ ] Implement onboarding gate: Explicit GDPR Art. 6(1)(a) consent modal before profile row creation.

### Phase 3: Web Directory & Profile Studio (`opensverige.se`)
- [ ] Design tokens & layout overhaul: Clean Scandinavian aesthetic, Geist typography.
- [ ] Build `/medlemmar` directory with real-time skill & intent faceted filters.
- [ ] Build `/u/[username]` public/private showcase page with verified backlink indicators.
- [ ] Build `/profil/installningar` self-service studio (edit skills, toggle collaboration, 1-click JSON export, 1-click deletion).

### Phase 4: Discord Bot Integration (`/profil`, `/hitta`, Role Sync)
- [ ] Implement Discord slash command router:
  - `/profil` (embed preview, collaboration toggle, web edit link).
  - `/hitta <teknik> [söker]` (instant multi-member match cards).
- [ ] Build background role sync queue worker harmonizing member skills with Discord guild roles.

### Phase 5: Hackathon Matchmaker & Community Federation
- [ ] Build `/hackathons` calendar and team vacancy board.
- [ ] Implement "Söker lagkamrater" automated skill pairing algorithm.
- [ ] Add partner community multi-tenancy schema (`partner_communities`).

---

## 13. Risk Register & Contingency Matrix

| Risk Event | Severity | Likelihood | Mitigation Strategy |
|---|---|---|---|
| **Discord API Rate Limit on Roles** | High | High | Asynchronous BullMQ / PostgreSQL queue with exponential backoff and rate limiter (10 updates / 10s). |
| **Low Initial Profile Fill Rate (Cold Start)** | High | Medium | Incentivize onboarding via automated Discord roles and backlink SEO; run a "Matchmaking Kickoff" for an upcoming hackathon. |
| **Recruiter Spam & Scraping** | Medium | Medium | Default profiles to `members_only`; rate-limit public APIs; mask direct contact details behind session check. |
| **GDPR Non-Compliance Dispute** | Critical | Low | Föreningen OpenSverige acts as legal controller; strict physical firewall against association member registry; 1-click total deletion. |
| **SSRF via Backlink Verifier** | High | Low | DNS check blocking private IP ranges; strict 3.5s timeout; stream capped at 1MB. |
