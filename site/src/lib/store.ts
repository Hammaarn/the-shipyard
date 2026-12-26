"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MemberProfile,
  Hackathon,
  HackathonTeam,
  Vessel,
  MissionListing,
  ShippedVessel,
  MatchConnection,
} from "@/types/member";
import {
  INITIAL_MEMBERS,
  INITIAL_HACKATHONS,
  INITIAL_TEAMS,
  INITIAL_MISSIONS,
  INITIAL_SHIPPED_VESSELS,
} from "@/lib/data/community-data";

export interface RoleSyncLog {
  timestamp: string;
  roleName: string;
  action: "added" | "removed";
  discordUserId: string;
}

interface ShipyardCommunityStore {
  // Members & Active User
  members: MemberProfile[];
  currentMemberId: string;

  // OpenSverige Samarbetsbörs
  missions: MissionListing[];

  // Shipped Vessels Sailing the Ocean
  shippedVessels: ShippedVessel[];

  // Active Matchmaking Connections & Knowledge Swaps
  matchConnections: MatchConnection[];

  // Legacy Hackathons & Teams (backward compatibility)
  hackathons: Hackathon[];
  teams: HackathonTeam[];

  // Discord Role Sync Queue/Log
  roleSyncLogs: RoleSyncLog[];
  isRoleSyncing: boolean;

  // Member Actions
  getCurrentMember: () => MemberProfile | undefined;
  getMemberByUsername: (username: string) => MemberProfile | undefined;
  updateMemberProfile: (id: string, updates: Partial<MemberProfile>) => void;
  upsertBuilderProfile: (profile: {
    displayName: string;
    headline: string;
    discordUsername: string;
    githubUsername?: string;
    location: string;
    commitment: string;
    skills: string[];
    knowledgeWanted: string[];
    llms: string[];
    exchangeTopics?: string[];
    gdprConsentGiven: boolean;
  }) => MemberProfile;
  toggleCollaboration: (id: string) => void;
  deleteMemberProfile: (id: string) => void;
  exportMemberDataJson: (id: string) => string;

  // Matchmaking Actions
  sendMatchProposal: (proposal: Omit<MatchConnection, "id" | "createdAt">) => void;

  // Vessel Actions
  updateVessel: (memberId: string, vessel: Partial<Vessel>) => void;
  launchVessel: (memberId: string) => void;

  // Mission Actions (Samarbetsbörs)
  createMission: (mission: Omit<MissionListing, "id" | "createdAt" | "applicantsCount" | "status">) => void;
  applyToMission: (missionId: string, applicantName: string) => void;

  // Legacy Hackathon Actions
  createTeam: (team: Omit<HackathonTeam, "id" | "createdAt">) => void;
  joinTeamRole: (teamId: string, roleId: string, memberId: string) => void;

  // Backlink Verification
  verifyBacklink: (memberId: string, url: string) => Promise<{ success: boolean; message: string }>;
}

export const useCommunityStore = create<ShipyardCommunityStore>()(
  persist(
    (set, get) => ({
      members: INITIAL_MEMBERS,
      currentMemberId: "m-current",
      missions: INITIAL_MISSIONS,
      shippedVessels: INITIAL_SHIPPED_VESSELS,
      matchConnections: [],
      hackathons: INITIAL_HACKATHONS,
      teams: INITIAL_TEAMS,
      roleSyncLogs: [
        {
          timestamp: "Idag 10:00",
          roleName: "Skeppare ⚓",
          action: "added",
          discordUserId: "000000000000000001",
        },
        {
          timestamp: "Idag 10:00",
          roleName: "Öppen för samarbete 🟢",
          action: "added",
          discordUserId: "000000000000000001",
        },
      ],
      isRoleSyncing: false,

      getCurrentMember: () => {
        const { members, currentMemberId } = get();
        return members.find((m) => m.id === currentMemberId) || members[0];
      },

      getMemberByUsername: (username: string) => {
        const { members } = get();
        const clean = username.toLowerCase().replace("@", "");
        return members.find(
          (m) =>
            m.discordUsername.toLowerCase() === clean ||
            m.displayName.toLowerCase().replace(/\s+/g, "-") === clean
        );
      },

      updateMemberProfile: (id: string, updates: Partial<MemberProfile>) => {
        set((state) => {
          const updatedMembers = state.members.map((m) => {
            if (m.id === id) {
              return { ...m, ...updates, updatedAt: new Date().toISOString() };
            }
            return m;
          });
          return { members: updatedMembers };
        });
      },

      upsertBuilderProfile: (input) => {
        const cleanHandle =
          input.discordUsername.trim().replace(/^@/, "") ||
          input.displayName
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9_-]+/g, "-")
            .replace(/^-|-$/g, "") ||
          "skeppare";

        const initials = input.displayName
          .trim()
          .split(/\s+/)
          .map((p) => p[0] ?? "")
          .join("")
          .toUpperCase()
          .slice(0, 2) || "SY";

        const nowIso = new Date().toISOString();
        const existing = get().members.find(
          (m) =>
            m.id === get().currentMemberId ||
            m.discordUsername.toLowerCase() === cleanHandle.toLowerCase()
        );

        const updatedProfile: MemberProfile = existing
          ? {
              ...existing,
              displayName: input.displayName.trim() || existing.displayName,
              headline: input.headline.trim() || existing.headline,
              discordUsername: cleanHandle,
              discordGlobalName: input.displayName.trim() || existing.discordGlobalName,
              githubUsername: input.githubUsername?.trim() || existing.githubUsername,
              location: input.location.trim() || existing.location,
              commitment: input.commitment.trim() || existing.commitment,
              skills: input.skills.length > 0 ? input.skills : existing.skills,
              knowledgeWanted:
                input.knowledgeWanted.length > 0
                  ? input.knowledgeWanted
                  : existing.knowledgeWanted,
              llms: input.llms.length > 0 ? input.llms : existing.llms,
              exchangeTopics:
                input.exchangeTopics && input.exchangeTopics.length > 0
                  ? input.exchangeTopics
                  : existing.exchangeTopics,
              gdprConsentGiven: input.gdprConsentGiven,
              gdprConsentAt: nowIso,
              visibility: "public",
              isOpenForCollaboration: true,
              updatedAt: nowIso,
            }
          : {
              id: `m-${Date.now()}`,
              discordUserId: String(Date.now()),
              discordUsername: cleanHandle,
              discordGlobalName: input.displayName.trim(),
              discordAvatar: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230B1726'/><circle cx='60' cy='60' r='54' fill='none' stroke='%2310B981' stroke-width='2' stroke-dasharray='6 4'/><text x='60' y='73' font-family='system-ui,-apple-system,sans-serif' font-size='42' font-weight='800' fill='%2334D399' text-anchor='middle'>${initials}</text></svg>`,
              displayName: input.displayName.trim(),
              headline: input.headline.trim(),
              bio: "Aktiv byggare på OpenSverige The Shipyard som söker partners och ömsesidigt kunskapsutbyte.",
              location: input.location.trim() || "Sverige",
              isOpenForCollaboration: true,
              seeking: ["team", "project", "co_founder"],
              offering: input.skills.slice(0, 3),
              skills: input.skills,
              knowledgeWanted: input.knowledgeWanted,
              exchangeTopics: input.exchangeTopics ?? [],
              commitment: input.commitment.trim() || "5–10 tim/v",
              llms: input.llms,
              interests: ["Open Source", "AI-system"],
              githubUsername: input.githubUsername?.trim(),
              hasVerifiedBacklink: false,
              isAssociationMember: true,
              visibility: "public",
              gdprConsentGiven: input.gdprConsentGiven,
              gdprConsentAt: nowIso,
              createdAt: nowIso,
              updatedAt: nowIso,
            };

        set((state) => ({
          currentMemberId: updatedProfile.id,
          members: existing
            ? state.members.map((m) => (m.id === updatedProfile.id ? updatedProfile : m))
            : [updatedProfile, ...state.members],
        }));

        return updatedProfile;
      },

      toggleCollaboration: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        if (!member) return;

        const newStatus = !member.isOpenForCollaboration;
        const now = new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        set((state) => ({
          isRoleSyncing: true,
          members: state.members.map((m) =>
            m.id === id ? { ...m, isOpenForCollaboration: newStatus, updatedAt: new Date().toISOString() } : m
          ),
          roleSyncLogs: [
            {
              timestamp: now,
              roleName: "Öppen för samarbete 🟢",
              action: newStatus ? "added" : "removed",
              discordUserId: member.discordUserId,
            },
            ...state.roleSyncLogs,
          ],
        }));

        setTimeout(() => {
          set({ isRoleSyncing: false });
        }, 600);
      },

      deleteMemberProfile: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        const now = new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
          roleSyncLogs: member
            ? [
                {
                  timestamp: now,
                  roleName: "Alla roller rensade",
                  action: "removed",
                  discordUserId: member.discordUserId,
                },
                ...state.roleSyncLogs,
              ]
            : state.roleSyncLogs,
        }));
      },

      exportMemberDataJson: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        if (!member) return "{}";
        return JSON.stringify(
          {
            exportMetadata: {
              organization: "The Shipyard (OpenSverige)",
              regulation: "GDPR Article 20 (Right to Data Portability)",
              exportedAt: new Date().toISOString(),
            },
            profile: member,
          },
          null,
          2
        );
      },

      sendMatchProposal: (proposal) => {
        const newConnection: MatchConnection = {
          ...proposal,
          id: `match-${Date.now()}`,
          createdAt: "Just nu",
        };
        set((state) => ({
          matchConnections: [newConnection, ...(state.matchConnections ?? [])],
        }));
      },

      updateVessel: (memberId: string, vesselUpdates: Partial<Vessel>) => {
        set((state) => ({
          members: state.members.map((m) => {
            if (m.id === memberId) {
              const currentVessel = m.activeVessel || {
                id: `v-${Date.now()}`,
                name: "Nytt Projekt",
                type: "schooner",
                status: "building",
                description: "",
                crewCount: 1,
              };
              return {
                ...m,
                activeVessel: { ...currentVessel, ...vesselUpdates },
                updatedAt: new Date().toISOString(),
              };
            }
            return m;
          }),
        }));
      },

      launchVessel: (memberId: string) => {
        set((state) => {
          let newlyShippedVessel: ShippedVessel | null = null;
          const updatedMembers = state.members.map((m) => {
            if (m.id === memberId && m.activeVessel) {
              const updatedVessel: Vessel = {
                ...m.activeVessel,
                status: "shipped",
                shippedAt: new Date().toISOString().split("T")[0],
              };
              newlyShippedVessel = {
                id: `ves-${Date.now()}`,
                name: updatedVessel.name,
                type: updatedVessel.type,
                description: updatedVessel.description || "Nyligen sjösatt från varvet.",
                stack: m.skills.slice(0, 3),
                llmsUsed: m.llms || ["Claude Sonnet 5.6"],
                authorName: m.displayName,
                shippedAgo: "Just nu",
                direction: "left-to-right",
                speedSeconds: 45,
                verticalPercent: 40,
              };
              return { ...m, activeVessel: updatedVessel };
            }
            return m;
          });

          return {
            members: updatedMembers,
            shippedVessels: newlyShippedVessel
              ? [newlyShippedVessel, ...state.shippedVessels]
              : state.shippedVessels,
          };
        });
      },

      createMission: (missionData) => {
        const newMission: MissionListing = {
          ...missionData,
          id: `mis-${Date.now()}`,
          status: "open",
          applicantsCount: 0,
          createdAt: "Just nu",
        };
        set((state) => ({
          missions: [newMission, ...state.missions],
        }));
      },

      applyToMission: (missionId: string, _applicantName: string) => {
        set((state) => ({
          missions: state.missions.map((m) =>
            m.id === missionId ? { ...m, applicantsCount: m.applicantsCount + 1 } : m
          ),
        }));
      },

      createTeam: (teamData) => {
        const newTeam: HackathonTeam = {
          ...teamData,
          id: `team-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          teams: [newTeam, ...state.teams],
          hackathons: state.hackathons.map((h) =>
            h.id === teamData.hackathonId ? { ...h, teamsCount: h.teamsCount + 1 } : h
          ),
        }));
      },

      joinTeamRole: (teamId: string, roleId: string, memberId: string) => {
        const member = get().members.find((m) => m.id === memberId);
        if (!member) return;

        set((state) => ({
          teams: state.teams.map((team) => {
            if (team.id === teamId) {
              const updatedRoles = team.openRoles.map((role) => {
                if (role.id === roleId) {
                  return { ...role, status: "filled" as const, assignedMemberName: member.displayName };
                }
                return role;
              });

              const isAlreadyMember = team.members.some((m) => m.id === memberId);
              const updatedMembers = isAlreadyMember
                ? team.members
                : [
                    ...team.members,
                    {
                      id: member.id,
                      name: member.displayName,
                      discordUsername: member.discordUsername,
                      role: team.openRoles.find((r) => r.id === roleId)?.roleTitle || "Besättning",
                      avatar: member.discordAvatar,
                    },
                  ];

              return { ...team, openRoles: updatedRoles, members: updatedMembers };
            }
            return team;
          }),
        }));
      },

      verifyBacklink: async (memberId: string, url: string) => {
        try {
          const parsed = new URL(url);
          if (!parsed.protocol.startsWith("http")) {
            return { success: false, message: "Ogiltigt URL-format (kräver http:// eller https://)." };
          }

          const res = await fetch("/api/backlink/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
          });
          const data = (await res.json()) as {
            verified?: boolean;
            message?: string;
            error?: string;
          };

          const isVerified = Boolean(res.ok && data.verified);
          set((state) => ({
            members: state.members.map((m) =>
              m.id === memberId
                ? {
                    ...m,
                    websiteUrl: url,
                    hasVerifiedBacklink: isVerified,
                    backlinkCheckedAt: new Date().toISOString(),
                  }
                : m
            ),
          }));

          if (isVerified) {
            return {
              success: true,
              message:
                data.message ||
                "Verifikationen lyckades! Din sajt länkar tillbaka till OpenSverige. 'Sjöduglig'-märket är aktivt.",
            };
          }

          return {
            success: false,
            message:
              data.error ||
              data.message ||
              "Hittade ingen länk till opensverige.se på den angivna sidan.",
          };
        } catch {
          return { success: false, message: "Kunde inte ansluta till webbplatsen. Kontrollera adressen." };
        }
      },
    }),
    {
      name: "the-shipyard-community-v6",
    }
  )
);

export const useShipyardStore = useCommunityStore;
