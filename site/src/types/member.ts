export type ProfileVisibility = "public" | "members_only" | "hidden";

export type CollaborationIntent =
  | "team"
  | "mentor"
  | "mentee"
  | "project"
  | "co_founder";

export type VesselType = "sloop" | "schooner" | "galleon";
export type VesselStatus = "building" | "setting_sail" | "shipped";
export type VesselPaintId = "falu" | "baltic" | "pine" | "ochre";

export interface Vessel {
  id: string;
  name: string;
  type: VesselType;
  status: VesselStatus;
  harbor?: string;
  paintColor?: VesselPaintId;
  description: string;
  hullDesignation?: string;
  cargo?: string[];
  crewStationLead?: string;
  repoUrl?: string;
  websiteUrl?: string;
  crewRolesNeeded?: string[];
  crewCount: number;
  shippedAt?: string;
}

export interface MemberProfile {
  id: string;
  discordUserId: string;
  discordUsername: string;
  discordGlobalName?: string;
  discordAvatar: string;
  displayName: string;
  headline: string;
  bio: string;
  location: string;
  
  // Collaboration & Matching
  isOpenForCollaboration: boolean;
  seeking: CollaborationIntent[];
  offering: string[];
  skills: string[];
  knowledgeWanted?: string[];
  exchangeTopics?: string[];
  commitment?: string;
  llms?: string[];
  interests: string[];
  
  // Project / Vessel in dry dock
  activeVessel?: Vessel;
  
  // Verification & Links
  githubUsername?: string;
  websiteUrl?: string;
  hasVerifiedBacklink: boolean;
  backlinkCheckedAt?: string;
  
  // Community & Privacy
  isAssociationMember: boolean;
  visibility: ProfileVisibility;
  gdprConsentGiven: boolean;
  gdprConsentAt?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface CanonicalSkill {
  slug: string;
  displayName: string;
  category: "Languages" | "Frontend" | "Backend & Cloud" | "Design & UX" | "AI & Systems";
  isTopLevel?: boolean;
}

export interface Hackathon {
  id: string;
  slug: string;
  title: string;
  description: string;
  organizer: string;
  location: string;
  startDate: string;
  endDate: string;
  url: string;
  status: "upcoming" | "in_progress" | "completed";
  teamsCount: number;
}

export interface HackathonTeamRole {
  id: string;
  roleTitle: string;
  requiredSkills: string[];
  status: "open" | "filled";
  assignedMemberName?: string;
}

export interface HackathonTeam {
  id: string;
  hackathonId: string;
  teamName: string;
  vesselName: string;
  vesselType: VesselType;
  pitch: string;
  creatorId: string;
  creatorName: string;
  creatorDiscord: string;
  creatorAvatar: string;
  members: {
    id: string;
    name: string;
    discordUsername: string;
    role: string;
    avatar: string;
  }[];
  openRoles: HackathonTeamRole[];
  discordChannel?: string;
  createdAt: string;
}

export type MissionCategory = "development" | "ai_agents" | "design" | "code_review" | "co_founder";
export type MissionType = "request" | "offer" | "team_search";
export type MissionCompensation =
  | "bounty"
  | "revenue_share"
  | "open_source"
  | "equity"
  | "knowledge_swap";

export interface MissionListing {
  id: string;
  title: string;
  description: string;
  category: MissionCategory;
  type: MissionType;
  vesselName?: string;
  requiredSkills: string[];
  targetLlms: string[];
  compensation: MissionCompensation;
  compensationDetails?: string;
  authorId: string;
  authorName: string;
  authorDiscord: string;
  authorAvatar: string;
  status: "open" | "in_progress" | "completed";
  applicantsCount: number;
  createdAt: string;
}

export interface ShippedVessel {
  id: string;
  name: string;
  type: VesselType;
  stage?: VesselStatus;
  harbor?: string;
  paintColor?: VesselPaintId;
  isAmbient?: boolean;
  description: string;
  stack: string[];
  llmsUsed: string[];
  authorName: string;
  ownerMemberId?: string;
  shippedAgo: string;
  direction: "left-to-right" | "right-to-left";
  speedSeconds: number;
  verticalPercent: number;
}

export type MatchConnectionMode = "co_founder" | "knowledge_swap" | "crew" | "mentor";

export interface MatchConnection {
  id: string;
  targetMemberId: string;
  targetMemberName: string;
  targetDiscord: string;
  missionId?: string;
  offeredSkills: string[];
  requestedSkills: string[];
  mode: MatchConnectionMode;
  note: string;
  createdAt: string;
}

