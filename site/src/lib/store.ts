"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MemberProfile, Hackathon, HackathonTeam, Vessel } from "@/types/member";
import { INITIAL_MEMBERS, INITIAL_HACKATHONS, INITIAL_TEAMS } from "@/lib/data/community-data";

export interface RoleSyncLog {
  timestamp: string;
  roleName: string;
  action: "added" | "removed";
  discordUserId: string;
}

interface ShipyardCommunityStore {
  // Members
  members: MemberProfile[];
  currentMemberId: string;
  
  // Hackathons & Teams
  hackathons: Hackathon[];
  teams: HackathonTeam[];
  
  // Discord Role Sync Queue/Log
  roleSyncLogs: RoleSyncLog[];
  isRoleSyncing: boolean;
  
  // Actions
  getCurrentMember: () => MemberProfile | undefined;
  getMemberByUsername: (username: string) => MemberProfile | undefined;
  updateMemberProfile: (id: string, updates: Partial<MemberProfile>) => void;
  toggleCollaboration: (id: string) => void;
  deleteMemberProfile: (id: string) => void;
  exportMemberDataJson: (id: string) => string;
  
  // Vessel Actions
  updateVessel: (memberId: string, vessel: Partial<Vessel>) => void;
  launchVessel: (memberId: string) => void;
  
  // Hackathon Team Actions
  createTeam: (team: Omit<HackathonTeam, "id" | "createdAt">) => void;
  joinTeamRole: (teamId: string, roleId: string, memberId: string) => void;
  
  // Backlink Verification Simulation
  verifyBacklink: (memberId: string, url: string) => Promise<{ success: boolean; message: string }>;
}

export const useCommunityStore = create<ShipyardCommunityStore>()(
  persist(
    (set, get) => ({
      members: INITIAL_MEMBERS,
      currentMemberId: "m-001", // Default active profile is Erik
      hackathons: INITIAL_HACKATHONS,
      teams: INITIAL_TEAMS,
      roleSyncLogs: [
        {
          timestamp: "2026-10-03 23:40",
          roleName: "Rust",
          action: "added",
          discordUserId: "348920194829103819",
        },
        {
          timestamp: "2026-10-03 23:40",
          roleName: "Öppen för samarbete 🟢",
          action: "added",
          discordUserId: "348920194829103819",
        },
        {
          timestamp: "2026-10-03 23:40",
          roleName: "Föreningsmedlem 🌟",
          action: "added",
          discordUserId: "348920194829103819",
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
              const updated = { ...m, ...updates, updatedAt: new Date().toISOString() };
              return updated;
            }
            return m;
          });
          return { members: updatedMembers };
        });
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
                  roleName: "Alla teknikroller rensade",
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
              organization: "Föreningen OpenSverige",
              regulation: "GDPR Article 20 (Right to Data Portability)",
              exportedAt: new Date().toISOString(),
            },
            profile: member,
          },
          null,
          2
        );
      },

      updateVessel: (memberId: string, vesselUpdates: Partial<Vessel>) => {
        set((state) => ({
          members: state.members.map((m) => {
            if (m.id === memberId) {
              const currentVessel = m.activeVessel || {
                id: `v-${Date.now()}`,
                name: "Nytt Projekt",
                type: "sloop",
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
        set((state) => ({
          members: state.members.map((m) => {
            if (m.id === memberId && m.activeVessel) {
              return {
                ...m,
                activeVessel: {
                  ...m.activeVessel,
                  status: "shipped",
                  shippedAt: new Date().toISOString().split("T")[0],
                },
              };
            }
            return m;
          }),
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
        // Safe simulated crawler verification check
        try {
          const parsed = new URL(url);
          if (!parsed.protocol.startsWith("http")) {
            return { success: false, message: "Ogiltigt URL-format (kräver http:// eller https://)." };
          }
          // Simulate network check
          await new Promise((res) => setTimeout(res, 800));

          const isVerified = true;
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

          return {
            success: true,
            message: "Verifikationen lyckades! Din sajt länkar tillbaka till OpenSverige. 'Sjöduglig'-märket är aktivt.",
          };
        } catch {
          return { success: false, message: "Kunde inte ansluta till webbplatsen. Kontrollera adressen." };
        }
      },
    }),
    {
      name: "the-shipyard-community-v3",
    }
  )
);

export const useShipyardStore = useCommunityStore;
