import { MemberProfile, CanonicalSkill, Hackathon, HackathonTeam, MissionListing, ShippedVessel } from "@/types/member";

export const CANONICAL_LLMS = [
  "Claude Opus 5.6",
  "Claude Sonnet 5.6",
  "GPT-6 Astra",
  "Gemini 4 Neon",
  "DeepSeek-V4.1",
  "Qwen4-Max",
  "Llama 4 Scout",
  "Mistral Large 4",
  "Ollama / Lokalt",
] as const;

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

// No pre-seeded mock builders or fake missions — only real registered members and posts live here.
export const INITIAL_MEMBERS: MemberProfile[] = [];
export const INITIAL_MISSIONS: MissionListing[] = [];
export const INITIAL_SHIPPED_VESSELS: ShippedVessel[] = [];

// Ambient archipelago cutters sailing continuously across the 3D ocean sound so the horizon stays alive.
export const AMBIENT_SAILING_VESSELS: ShippedVessel[] = [
  {
    id: "ambient-kustfararen",
    name: "S/Y Kustfararen",
    type: "schooner",
    stage: "shipped",
    harbor: "Smögen",
    paintColor: "baltic",
    isAmbient: true,
    description: "Skärgårdens farledsfartyg mellan Smögen och yttre skären.",
    stack: ["WebGPU", "Next.js 16", "TypeScript"],
    llmsUsed: ["Claude Sonnet 5.6"],
    authorName: "Skärgårdsflottan",
    shippedAgo: "I farled",
    direction: "left-to-right",
    speedSeconds: 50,
    verticalPercent: 38,
  },
  {
    id: "ambient-horisont",
    name: "S/Y Horisont",
    type: "sloop",
    stage: "shipped",
    harbor: "Marstrand",
    paintColor: "falu",
    isAmbient: true,
    description: "Snabbgående slup på spaning i sundet runt Marstrand.",
    stack: ["Rust", "WebAssembly"],
    llmsUsed: ["DeepSeek-V4.1"],
    authorName: "Skärgårdsflottan",
    shippedAgo: "I farled",
    direction: "right-to-left",
    speedSeconds: 42,
    verticalPercent: 52,
  },
  {
    id: "ambient-nordstjarnan",
    name: "S/Y Nordstjärnan",
    type: "galleon",
    stage: "shipped",
    harbor: "Sandhamn",
    paintColor: "ochre",
    isAmbient: true,
    description: "Fullriggad lotsgaleon i yttre farleden utanför Sandhamns fyr.",
    stack: ["Python", "PyTorch", "PostgreSQL"],
    llmsUsed: ["Qwen4-Max"],
    authorName: "Skärgårdsflottan",
    shippedAgo: "I farled",
    direction: "left-to-right",
    speedSeconds: 62,
    verticalPercent: 30,
  },
];

// Backwards compatibility minimal scaffolds
export const INITIAL_HACKATHONS: Hackathon[] = [];
export const INITIAL_TEAMS: HackathonTeam[] = [];
