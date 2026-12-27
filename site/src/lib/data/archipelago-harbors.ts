export interface ArchipelagoHarbor {
  id: "smogen" | "sandhamn" | "marstrand" | "vaxholm";
  islandId: "island-smogen-cove" | "island-landsort-fyr" | "island-ytterskar-w" | "moored-fiskesnipa";
  name: string;
  region: string;
  coordinates: string;
  beaconCode: string;
  summary: string;
  localSpecialty: string[];
  matchKeywords: string[];
  vhfChannel: string;
}

export const ARCHIPELAGO_HARBORS: readonly ArchipelagoHarbor[] = [
  {
    id: "smogen",
    islandId: "island-smogen-cove",
    name: "Smögen",
    region: "Bohuslän · Sjöbodarna",
    coordinates: "58°21′N · 11°13′E",
    beaconCode: "Fl(2) W 6s",
    summary:
      "Fiskelägets långa träbrygga och faluröda sjöbodar. Här samlas frontend-hantverkare, produktdesigners och webGPU-byggare från Västkusten.",
    localSpecialty: ["Next.js", "UI/UX Design", "Tailwind CSS", "Figma", "WebGPU"],
    matchKeywords: ["smögen", "göteborg", "bohuslän", "design", "frontend", "next.js", "react"],
    vhfChannel: "VHF CH 16 · SMÖGEN",
  },
  {
    id: "sandhamn",
    islandId: "island-landsort-fyr",
    name: "Sandhamn",
    region: "Stockholms Ytterskärgård · Fyren",
    coordinates: "59°17′N · 18°54′E",
    beaconCode: "Iso WRG 4s",
    summary:
      "Porten mot öppna Östersjön där autonoma agenter, lokala LLM-pipelines och medgrundare sätter kurs mot produktion.",
    localSpecialty: ["LLM & AI Agents", "Rust", "Claude Opus 5.6", "DeepSeek-V4.1"],
    matchKeywords: ["sandhamn", "stockholm", "rust", "llm", "agenter", "linköping"],
    vhfChannel: "VHF CH 72 · SANDHAMN",
  },
  {
    id: "marstrand",
    islandId: "moored-fiskesnipa",
    name: "Marstrand",
    region: "Kattegat · Fästningen",
    coordinates: "57°53′N · 11°34′E",
    beaconCode: "Oc(2) 8s",
    summary:
      "Segelsportens och båtvarvens huvudstad på västkusten — med fokus på robusta Go/Kubernetes-kluster och säker agentinfrastruktur.",
    localSpecialty: ["Go", "Kubernetes", "Docker", "PostgreSQL", "PyTorch"],
    matchKeywords: ["marstrand", "malmö", "go", "docker", "kubernetes", "backend"],
    vhfChannel: "VHF CH 09 · MARSTRAND",
  },
  {
    id: "vaxholm",
    islandId: "island-ytterskar-w",
    name: "Vaxholm",
    region: "Mellanskärgården · Kastellet",
    coordinates: "59°24′N · 18°21′E",
    beaconCode: "Fl G 3s",
    summary:
      "Knutpunkten mitt i skärgårdsfarleden där lokala modeller, edge-AI, RAG-data och parprogrammering möts mellan öarna.",
    localSpecialty: ["Python", "Ollama / Lokalt", "Embedded / IoT", "Computer Vision"],
    matchKeywords: ["vaxholm", "uppsala", "python", "ollama", "edge", "utö"],
    vhfChannel: "VHF CH 16 · VAXHOLM",
  },
] as const;

export const SAILOR_PORT_PRESETS = [
  "Smögen",
  "Sandhamn",
  "Marstrand",
  "Vaxholm",
  "Stockholm",
  "Göteborg",
  "Malmö",
  "Uppsala",
  "Linköping",
] as const;

export function findHarborByIslandId(islandId: string): ArchipelagoHarbor | undefined {
  return ARCHIPELAGO_HARBORS.find((h) => h.islandId === islandId);
}
