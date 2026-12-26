import {
  CollaborationIntent,
  MemberProfile,
  MissionListing,
} from "@/types/member";

export interface MatchProfileInput {
  skills: string[];
  llms: string[];
  seeking: CollaborationIntent[];
  wantedSkills: string[];
  interests?: string[];
  exchangeTopics?: string[];
}

export const DEFAULT_SKILLS: string[] = ["TypeScript", "Next.js", "Python"];
export const DEFAULT_LLMS: string[] = ["Claude Sonnet 5.6", "DeepSeek-V4.1"];
export const DEFAULT_SEEKING: CollaborationIntent[] = ["team", "project", "co_founder"];
export const DEFAULT_WANTED_SKILLS: string[] = ["Rust", "UI/UX Design", "LLM & AI Agents"];

export function buildMatchProfile(member?: MemberProfile): MatchProfileInput {
  return {
    skills: member?.skills ?? DEFAULT_SKILLS,
    llms: member?.llms ?? DEFAULT_LLMS,
    seeking: member?.seeking ?? DEFAULT_SEEKING,
    wantedSkills: member?.knowledgeWanted ?? DEFAULT_WANTED_SKILLS,
    interests: member?.interests,
    exchangeTopics: member?.exchangeTopics,
  };
}

export interface PartnerMatchResult {
  member: MemberProfile;
  score: number;
  youBring: string[];
  theyBring: string[];
  sharedLlms: string[];
  sharedSkills: string[];
  exchangeTopics: string[];
  commitment?: string;
  matchLabel: string;
  swapSummary: string;
}

export interface MissionMatchResult {
  mission: MissionListing;
  score: number;
  matchedSkills: string[];
  matchedLlms: string[];
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function tokenMatches(a: string, b: string): boolean {
  const na = normalizeToken(a);
  const nb = normalizeToken(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

function uniqueMatches(source: string[], against: string[]): string[] {
  const seen = new Set<string>();
  const matches: string[] = [];

  for (const item of source) {
    if (against.some((target) => tokenMatches(item, target))) {
      const key = normalizeToken(item);
      if (!seen.has(key)) {
        seen.add(key);
        matches.push(item);
      }
    }
  }
  return matches;
}

function hasComplementaryIntent(
  mySeeking: CollaborationIntent[],
  partnerSeeking: CollaborationIntent[]
): boolean {
  if (mySeeking.includes("co_founder") && partnerSeeking.includes("co_founder")) {
    return true;
  }
  if (mySeeking.includes("team") && (partnerSeeking.includes("team") || partnerSeeking.includes("project"))) {
    return true;
  }
  if (mySeeking.includes("project") && (partnerSeeking.includes("team") || partnerSeeking.includes("project"))) {
    return true;
  }
  if (
    (mySeeking.includes("mentor") && partnerSeeking.includes("mentee")) ||
    (mySeeking.includes("mentee") && partnerSeeking.includes("mentor"))
  ) {
    return true;
  }
  return mySeeking.some((intent) => partnerSeeking.includes(intent));
}

export function computePartnerMatch(
  profile: MatchProfileInput,
  partner: MemberProfile
): PartnerMatchResult {
  const mySkillsAndLlms = [...profile.skills, ...profile.llms];
  const partnerSkillsAndLlms = [
    ...partner.skills,
    ...(partner.llms ?? []),
    ...partner.offering,
  ];
  const partnerNeeds = [
    ...(partner.knowledgeWanted ?? []),
    ...(partner.activeVessel?.crewRolesNeeded ?? []),
  ];

  // 1. What you bring to the partner (your skills matching what they want or need on their vessel)
  const youBring = uniqueMatches(mySkillsAndLlms, partnerNeeds);

  // 2. What the partner brings to you (their skills/LLMs matching what you want)
  const theyBring = uniqueMatches(
    [...partner.skills, ...(partner.llms ?? [])],
    profile.wantedSkills
  );

  // 3. Shared LLM models & overlapping stack
  const sharedLlms = uniqueMatches(profile.llms, partner.llms ?? []);
  const sharedSkills = uniqueMatches(profile.skills, partner.skills);

  // 4. Weighted scoring (0-98)
  let rawScore = 18;

  // Complementary knowledge exchange (up to 44 points)
  const forwardCoverage =
    profile.wantedSkills.length > 0
      ? Math.min(1, theyBring.length / Math.min(profile.wantedSkills.length, 3))
      : Math.min(1, partner.skills.length / 4) * 0.4;

  const reverseCoverage =
    partnerNeeds.length > 0
      ? Math.min(1, youBring.length / Math.min(partnerNeeds.length, 2))
      : Math.min(1, sharedSkills.length / 3) * 0.35;

  rawScore += Math.round(forwardCoverage * 24 + reverseCoverage * 20);

  // Shared LLMs & AI workflow synergy (up to 16 points)
  rawScore += Math.min(16, sharedLlms.length * 8);

  // Intent alignment (up to 12 points)
  if (hasComplementaryIntent(profile.seeking, partner.seeking)) {
    rawScore += 12;
  }

  // Collaboration readiness & verified seal (up to 8 points)
  if (partner.isOpenForCollaboration) rawScore += 5;
  if (partner.hasVerifiedBacklink) rawScore += 3;

  // Slight tie-breaker on direct offering or exchange topic alignment
  if (uniqueMatches(partnerSkillsAndLlms, profile.wantedSkills).length > theyBring.length) {
    rawScore += 2;
  }
  const partnerTopics = partner.exchangeTopics ?? [];
  if (
    partnerTopics.length > 0 &&
    partnerTopics.some((t) =>
      [...profile.skills, ...profile.wantedSkills, ...profile.llms].some((item) =>
        t.toLowerCase().includes(item.toLowerCase())
      )
    )
  ) {
    rawScore += 3;
  }

  const score = Math.max(18, Math.min(98, rawScore));

  // Derive clear match classification label
  let matchLabel = "Potentiell partner";
  if (youBring.length > 0 && theyBring.length > 0) {
    matchLabel = "Ömsesidigt kunskapsutbyte";
  } else if (
    profile.seeking.includes("co_founder") &&
    partner.seeking.includes("co_founder") &&
    score >= 70
  ) {
    matchLabel = "Medgrundarmatch";
  } else if (theyBring.length > 0) {
    matchLabel = "Täcker ditt kunskapsbehov";
  } else if (youBring.length > 0) {
    matchLabel = "Behöver din kompetens";
  } else if (sharedLlms.length > 0) {
    matchLabel = "Delad LLM-stack";
  }

  // Generate human-readable explanation
  const swapParts: string[] = [];
  if (youBring.length > 0) {
    swapParts.push(`Du bidrar med ${youBring.slice(0, 2).join(" & ")}`);
  }
  if (theyBring.length > 0) {
    swapParts.push(`${partner.displayName.split(" ")[0]} bidrar med ${theyBring.slice(0, 2).join(" & ")}`);
  }
  if (swapParts.length === 0 && sharedLlms.length > 0) {
    swapParts.push(`Ni bygger båda aktivt med ${sharedLlms.slice(0, 2).join(" & ")}`);
  }
  if (swapParts.length === 0 && sharedSkills.length > 0) {
    swapParts.push(`Gemensam bas i ${sharedSkills.slice(0, 2).join(" & ")}`);
  }
  if (swapParts.length === 0) {
    swapParts.push(`${partner.displayName.split(" ")[0]} har fokus på ${partner.skills.slice(0, 2).join(" & ")}`);
  }

  const swapSummary = swapParts.join(" · ");

  return {
    member: partner,
    score,
    youBring,
    theyBring,
    sharedLlms,
    sharedSkills,
    exchangeTopics: partnerTopics,
    commitment: partner.commitment,
    matchLabel,
    swapSummary,
  };
}

export function rankPartnerMatches(
  profile: MatchProfileInput,
  members: MemberProfile[],
  excludeMemberId?: string
): PartnerMatchResult[] {
  return members
    .filter((m) => m.visibility !== "hidden" && m.id !== excludeMemberId)
    .map((member) => computePartnerMatch(profile, member))
    .sort((a, b) => b.score - a.score);
}

export function computeMissionMatch(
  profile: MatchProfileInput,
  mission: MissionListing
): MissionMatchResult {
  const matchedSkills = uniqueMatches(profile.skills, mission.requiredSkills);
  const matchedLlms = uniqueMatches(profile.llms, mission.targetLlms);

  let rawScore = 24;
  if (mission.requiredSkills.length > 0) {
    rawScore += Math.round(
      (matchedSkills.length / Math.min(mission.requiredSkills.length, 3)) * 42
    );
  }
  if (mission.targetLlms.length > 0) {
    rawScore += Math.round(
      (matchedLlms.length / Math.min(mission.targetLlms.length, 2)) * 24
    );
  }
  if (
    (mission.type === "team_search" && profile.seeking.includes("co_founder")) ||
    (mission.type === "request" && profile.seeking.includes("project"))
  ) {
    rawScore += 8;
  }

  return {
    mission,
    score: Math.max(20, Math.min(98, rawScore)),
    matchedSkills,
    matchedLlms,
  };
}
