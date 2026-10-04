import { MemberProfile, CanonicalSkill, Hackathon, HackathonTeam } from "@/types/member";

export const CANONICAL_SKILLS: CanonicalSkill[] = [
  // Languages
  { slug: "rust", displayName: "Rust", category: "Languages", isTopLevel: true },
  { slug: "typescript", displayName: "TypeScript", category: "Languages", isTopLevel: true },
  { slug: "python", displayName: "Python", category: "Languages", isTopLevel: true },
  { slug: "go", displayName: "Go", category: "Languages", isTopLevel: true },
  { slug: "csharp", displayName: "C# / .NET", category: "Languages" },
  { slug: "elixir", displayName: "Elixir", category: "Languages" },
  { slug: "swift", displayName: "Swift", category: "Languages" },
  { slug: "cpp", displayName: "C++", category: "Languages" },

  // Frontend
  { slug: "nextjs", displayName: "Next.js", category: "Frontend", isTopLevel: true },
  { slug: "react", displayName: "React", category: "Frontend", isTopLevel: true },
  { slug: "tailwind", displayName: "Tailwind CSS", category: "Frontend", isTopLevel: true },
  { slug: "vue", displayName: "Vue / Nuxt", category: "Frontend" },
  { slug: "svelte", displayName: "Svelte / SvelteKit", category: "Frontend" },
  { slug: "react-native", displayName: "React Native", category: "Frontend" },

  // Backend & Cloud
  { slug: "postgres", displayName: "PostgreSQL", category: "Backend & Cloud", isTopLevel: true },
  { slug: "docker", displayName: "Docker", category: "Backend & Cloud", isTopLevel: true },
  { slug: "kubernetes", displayName: "Kubernetes", category: "Backend & Cloud" },
  { slug: "supabase", displayName: "Supabase", category: "Backend & Cloud", isTopLevel: true },
  { slug: "graphql", displayName: "GraphQL", category: "Backend & Cloud" },
  { slug: "nodejs", displayName: "Node.js", category: "Backend & Cloud" },

  // Design & UX
  { slug: "figma", displayName: "Figma", category: "Design & UX", isTopLevel: true },
  { slug: "ui-ux", displayName: "UI/UX Design", category: "Design & UX", isTopLevel: true },
  { slug: "design-systems", displayName: "Design Systems", category: "Design & UX" },
  { slug: "product-design", displayName: "Product Design", category: "Design & UX" },

  // AI & Systems
  { slug: "llm-agents", displayName: "LLM & AI Agents", category: "AI & Systems", isTopLevel: true },
  { slug: "pytorch", displayName: "PyTorch", category: "AI & Systems", isTopLevel: true },
  { slug: "embedded", displayName: "Embedded / IoT", category: "AI & Systems" },
  { slug: "computer-vision", displayName: "Computer Vision", category: "AI & Systems" },
];

export const INITIAL_MEMBERS: MemberProfile[] = [
  {
    id: "m-001",
    discordUserId: "348920194829103819",
    discordUsername: "erik_dev",
    discordGlobalName: "Erik",
    discordAvatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230B1726'/><circle cx='60' cy='60' r='54' fill='none' stroke='%230EA5E9' stroke-width='2' stroke-dasharray='6 4'/><text x='60' y='73' font-family='system-ui,-apple-system,sans-serif' font-size='42' font-weight='800' fill='%2338BDF8' text-anchor='middle'>EL</text></svg>",
    displayName: "Erik",
    headline: "Systemarkitekt & Grundare av OpenSverige",
    bio: "Grundare och utvecklare. Bygger öppen svensk mjukvaruinfrastruktur, lokala AI-verktyg och The Shipyard.",
    location: "Stockholm",
    isOpenForCollaboration: true,
    seeking: ["team", "project", "co_founder"],
    offering: ["Rust & Next.js-arkitektur", "Kodgranskning", "Community-stöd"],
    skills: ["Rust", "TypeScript", "Next.js", "PostgreSQL", "LLM & AI Agents", "Tailwind CSS"],
    interests: ["Open Source", "Lokal AI", "Maritima System"],
    activeVessel: {
      id: "v-001",
      name: "S/Y Polstjärnan (OpenLLM-Sverige)",
      type: "schooner",
      status: "building",
      description: "Ett öppet svenskspråkigt agentramverk optimerat för lokala modeller.",
      hullDesignation: "SKONARE-01",
      cargo: ["Rust", "Next.js 15", "PyTorch", "FastAPI"],
      crewStationLead: "Erik (Skeppare)",
      crewRolesNeeded: ["Rorsman (Frontend UI)", "Maskinist (ML-Pipeline)"],
      crewCount: 1,
    },
    githubUsername: "erikdev",
    websiteUrl: "https://erikdev.se",
    hasVerifiedBacklink: true,
    isAssociationMember: true,
    visibility: "public",
    gdprConsentGiven: true,
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-10-04T10:00:00Z",
  },
];

export const INITIAL_HACKATHONS: Hackathon[] = [
  {
    id: "h-001",
    slug: "hack-for-sweden-2026",
    title: "Hack for Sweden 2026",
    description: "Sveriges ledande nationella hackathon för öppna data, samhällsnytta och medborgarnära AI-innovation.",
    organizer: "Digg & OpenSverige",
    location: "Stockholm & Hybrid",
    startDate: "2026-11-14",
    endDate: "2026-11-16",
    url: "https://hackforsweden.se",
    status: "upcoming",
    teamsCount: 8,
  },
  {
    id: "h-002",
    slug: "nordic-ai-hackathon",
    title: "Nordic AI & Agent Sprint",
    description: "48 timmars intensivt byggande av autonoma agenter och lokala modeller för nordiska språk.",
    organizer: "AI Sweden",
    location: "Göteborg & Online",
    startDate: "2026-12-05",
    endDate: "2026-12-07",
    url: "https://ai.se/hackathon",
    status: "upcoming",
    teamsCount: 5,
  },
  {
    id: "h-003",
    slug: "opensverige-vinterjam",
    title: "OpenSverige Vinter-Jam",
    description: "Vårt eget community-hackathon! Bygg ett roligt skepp, ett mikroverktyg eller bidra till svensk open source.",
    organizer: "Föreningen OpenSverige",
    location: "Hela Discord",
    startDate: "2027-01-22",
    endDate: "2027-01-24",
    url: "https://opensverige.se/hackathons/vinterjam",
    status: "upcoming",
    teamsCount: 12,
  },
];

export const INITIAL_TEAMS: HackathonTeam[] = [
  {
    id: "team-001",
    hackathonId: "h-001",
    teamName: "Team Skogsdata",
    vesselName: "S/Y Skogsbrytaren",
    vesselType: "schooner",
    pitch: "Vi bygger ett realtidsverktyg som analyserar satellitdata och öppna väderdata från SMHI för att förutspå skogsbränder med lokala AI-modeller.",
    creatorId: "m-001",
    creatorName: "Erik",
    creatorDiscord: "erik_dev",
    creatorAvatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230B1726'/><circle cx='60' cy='60' r='54' fill='none' stroke='%230EA5E9' stroke-width='2' stroke-dasharray='6 4'/><text x='60' y='73' font-family='system-ui,-apple-system,sans-serif' font-size='42' font-weight='800' fill='%2338BDF8' text-anchor='middle'>EL</text></svg>",
    members: [
      {
        id: "m-001",
        name: "Erik",
        discordUsername: "erik_dev",
        role: "Skeppare & Backend (Rust)",
        avatar: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230B1726'/><circle cx='60' cy='60' r='54' fill='none' stroke='%230EA5E9' stroke-width='2' stroke-dasharray='6 4'/><text x='60' y='73' font-family='system-ui,-apple-system,sans-serif' font-size='42' font-weight='800' fill='%2338BDF8' text-anchor='middle'>EL</text></svg>",
      },
    ],
    openRoles: [
      {
        id: "r-001",
        roleTitle: "Segelmakare (UI/UX-designer)",
        requiredSkills: ["Figma", "UI/UX Design", "Tailwind CSS"],
        status: "open",
      },
      {
        id: "r-002",
        roleTitle: "Rorsman (Frontend-utvecklare)",
        requiredSkills: ["Next.js", "TypeScript", "React"],
        status: "open",
      },
    ],
    discordChannel: "#skogsdata-hackathon",
    createdAt: "2026-10-01T12:00:00Z",
  },
];
