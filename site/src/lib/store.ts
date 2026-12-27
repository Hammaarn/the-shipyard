"use client";

import { SHOWCASE_MODE } from "@/lib/showcase";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  MemberProfile,
  Hackathon,
  HackathonTeam,
  Vessel,
  MissionListing,
  ShippedVessel,
  VesselType,
  VesselStatus,
  VesselPaintId,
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
  // Real Community Members & Logged-In Builder
  members: MemberProfile[];
  currentMemberId: string;

  // Samarbetsbörs
  missions: MissionListing[];

  // Community Vessels Across All 3 Evolution Stages (I hamn -> Målning -> Skippat)
  shippedVessels: ShippedVessel[];

  // Active Matchmaking Connections & Knowledge Swaps
  matchConnections: MatchConnection[];

  // Legacy Hackathons & Teams
  hackathons: Hackathon[];
  teams: HackathonTeam[];

  // Role Sync & Server Sync Status
  roleSyncLogs: RoleSyncLog[];
  isRoleSyncing: boolean;
  serverSynced: boolean;
  oauthConfigured: boolean;
  syncFromServer: () => Promise<void>;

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

  // Vessel Evolution & Shipyard Actions
  updateVessel: (memberId: string, vessel: Partial<Vessel>) => void;
  launchVessel: (memberId: string) => void;
  launchCustomShip: (ship: {
    name: string;
    type: VesselType;
    description: string;
    stack: string[];
    llmsUsed: string[];
    harbor: string;
    stage?: VesselStatus;
    paintColor?: VesselPaintId;
    authorName?: string;
  }) => ShippedVessel;
  advanceVesselStage: (
    vesselId: string,
    nextStage: VesselStatus,
    options?: { paintColor?: VesselPaintId; harbor?: string }
  ) => void;

  // Mission Actions (Samarbetsbörs)
  createMission: (mission: Omit<MissionListing, "id" | "createdAt" | "applicantsCount" | "status">) => void;
  applyToMission: (missionId: string, applicantName: string) => void;

  // Legacy Hackathon Actions
  createTeam: (team: Omit<HackathonTeam, "id" | "createdAt">) => void;
  joinTeamRole: (teamId: string, roleId: string, memberId: string) => void;

  // Backlink Verification
  verifyBacklink: (memberId: string, url: string) => Promise<{ success: boolean; message: string }>;
}

let pendingSyncPromise: Promise<void> | null = null;

function pushCommunityMutation(payload: Record<string, unknown>) {
  if (SHOWCASE_MODE || typeof window === "undefined") return;
  void fetch("/api/community", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Non-blocking background sync fallback
  });
}

export const useCommunityStore = create<ShipyardCommunityStore>()(
  persist(
    (set, get) => ({
      members: INITIAL_MEMBERS,
      currentMemberId: "",
      missions: INITIAL_MISSIONS,
      shippedVessels: INITIAL_SHIPPED_VESSELS,
      matchConnections: [],
      hackathons: INITIAL_HACKATHONS,
      teams: INITIAL_TEAMS,
      roleSyncLogs: [],
      isRoleSyncing: false,
      serverSynced: false,
      oauthConfigured: false,

      syncFromServer: async () => {
        if (typeof window === "undefined") return;
        if (pendingSyncPromise) return pendingSyncPromise;
        pendingSyncPromise = (async () => {
          try {
            const [commRes, sessRes] = await Promise.all([
              fetch("/api/community", { cache: "no-store" }),
              fetch("/api/auth/discord/session", { cache: "no-store" }),
            ]);

            let nextMembers = get().members;
            let nextMissions = get().missions;
            let nextVessels = get().shippedVessels;
            let nextConnections = get().matchConnections;
            let nextCurrentId = get().currentMemberId;
            let oauthConfigured = get().oauthConfigured;

            if (commRes.ok) {
              const data = (await commRes.json()) as {
                members?: MemberProfile[];
                missions?: MissionListing[];
                shippedVessels?: ShippedVessel[];
                matchConnections?: MatchConnection[];
              };
              if (Array.isArray(data.members)) {
                const serverIds = new Set(data.members.map((m) => m.id));
                const localExtras = nextMembers.filter((m) => !serverIds.has(m.id));
                nextMembers = [...localExtras, ...data.members];
              }
              if (Array.isArray(data.missions)) {
                const sIds = new Set(data.missions.map((m) => m.id));
                const lExtras = nextMissions.filter((m) => !sIds.has(m.id));
                nextMissions = [...lExtras, ...data.missions];
              }
              if (Array.isArray(data.shippedVessels)) {
                const vIds = new Set(data.shippedVessels.map((v) => v.id));
                const lVessels = nextVessels.filter((v) => !vIds.has(v.id));
                nextVessels = [...lVessels, ...data.shippedVessels];
              }
              if (Array.isArray(data.matchConnections)) {
                const cIds = new Set(data.matchConnections.map((c) => c.id));
                const lConns = nextConnections.filter((c) => !cIds.has(c.id));
                nextConnections = [...lConns, ...data.matchConnections];
              }
            }

            if (sessRes.ok) {
              const sess = (await sessRes.json()) as {
                authenticated?: boolean;
                oauthConfigured?: boolean;
                member?: MemberProfile | null;
              };
              oauthConfigured = Boolean(sess.oauthConfigured);
              if (sess.authenticated && sess.member) {
                const exists = nextMembers.some((m) => m.id === sess.member!.id);
                if (!exists) {
                  nextMembers = [sess.member, ...nextMembers];
                }
                nextCurrentId = sess.member.id;
              }
            }

            set({
              members: nextMembers,
              missions: nextMissions,
              shippedVessels: nextVessels,
              matchConnections: nextConnections,
              currentMemberId: nextCurrentId,
              oauthConfigured,
              serverSynced: true,
            });
          } catch {
            // Retain local hydrated state seamlessly when offline
          }
        })();
        return pendingSyncPromise;
      },

      getCurrentMember: () => {
        const { members, currentMemberId } = get();
        if (!currentMemberId) return undefined;
        return members.find((m) => m.id === currentMemberId);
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
        let updatedTarget: MemberProfile | undefined;
        set((state) => {
          const updatedMembers = state.members.map((m) => {
            if (m.id === id) {
              updatedTarget = { ...m, ...updates, updatedAt: new Date().toISOString() };
              return updatedTarget;
            }
            return m;
          });
          return { members: updatedMembers };
        });
        if (updatedTarget) {
          pushCommunityMutation({ action: "upsert_member", member: updatedTarget });
        }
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

        const initials =
          input.displayName
            .trim()
            .split(/\s+/)
            .map((p) => p[0] ?? "")
            .join("")
            .toUpperCase()
            .slice(0, 2) || "SY";

        const nowIso = new Date().toISOString();
        const existing = get().members.find(
          (m) =>
            (get().currentMemberId && m.id === get().currentMemberId) ||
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
              bio: "Aktiv byggare på Skeppsvarvet som söker partners och ömsesidigt kunskapsutbyte.",
              location: input.location.trim() || "Smögen",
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
              isAssociationMember: false,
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

        pushCommunityMutation({ action: "upsert_member", member: updatedProfile });
        return updatedProfile;
      },

      toggleCollaboration: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        if (!member) return;

        const newStatus = !member.isOpenForCollaboration;
        const now = new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
        const nextMember = {
          ...member,
          isOpenForCollaboration: newStatus,
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          isRoleSyncing: true,
          members: state.members.map((m) => (m.id === id ? nextMember : m)),
          roleSyncLogs: [
            {
              timestamp: now,
              roleName: "Öppen för samarbete",
              action: newStatus ? "added" : "removed",
              discordUserId: member.discordUserId,
            },
            ...state.roleSyncLogs,
          ],
        }));

        pushCommunityMutation({ action: "upsert_member", member: nextMember });

        setTimeout(() => {
          set({ isRoleSyncing: false });
        }, 600);
      },

      deleteMemberProfile: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        const now = new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });

        set((state) => ({
          members: state.members.filter((m) => m.id !== id),
          currentMemberId: state.currentMemberId === id ? "" : state.currentMemberId,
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

        pushCommunityMutation({ action: "delete_member", memberId: id });
      },

      exportMemberDataJson: (id: string) => {
        const member = get().members.find((m) => m.id === id);
        if (!member) return "{}";
        return JSON.stringify(
          {
            exportMetadata: {
              organization: "Skeppsvarvet",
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
        pushCommunityMutation({ action: "send_match", proposal: newConnection });
      },

      updateVessel: (memberId: string, vesselUpdates: Partial<Vessel>) => {
        let updatedOwner: MemberProfile | undefined;
        let syncedShip: ShippedVessel | undefined;

        set((state) => {
          const updatedMembers = state.members.map((m) => {
            if (m.id === memberId) {
              const currentVessel: Vessel = m.activeVessel || {
                id: `v-${Date.now()}`,
                name: "Nytt Projekt",
                type: "schooner",
                status: "building",
                harbor: m.location || "Smögen",
                paintColor: "falu",
                description: "",
                crewCount: 1,
              };
              const nextVessel = { ...currentVessel, ...vesselUpdates };
              updatedOwner = {
                ...m,
                activeVessel: nextVessel,
                updatedAt: new Date().toISOString(),
              };

              syncedShip = {
                id: nextVessel.id,
                name: nextVessel.name,
                type: nextVessel.type,
                stage: nextVessel.status,
                harbor: nextVessel.harbor || m.location || "Smögen",
                paintColor: nextVessel.paintColor || "falu",
                description: nextVessel.description || "Byggs vid hemmahamnen.",
                stack: nextVessel.cargo || m.skills.slice(0, 3),
                llmsUsed: m.llms || ["Claude Sonnet 5.6"],
                authorName: m.displayName,
                ownerMemberId: m.id,
                shippedAgo:
                  nextVessel.status === "shipped"
                    ? "Skippat nyss"
                    : nextVessel.status === "setting_sail"
                    ? "Målning i hamn"
                    : "Påbörjat i hamn",
                direction: "left-to-right",
                speedSeconds: 46,
                verticalPercent: 40,
              };

              return updatedOwner;
            }
            return m;
          });

          let nextShips = state.shippedVessels;
          if (syncedShip) {
            const exists = nextShips.some((s) => s.id === syncedShip!.id);
            nextShips = exists
              ? nextShips.map((s) => (s.id === syncedShip!.id ? syncedShip! : s))
              : [syncedShip!, ...nextShips];
          }

          return { members: updatedMembers, shippedVessels: nextShips };
        });

        if (updatedOwner) {
          pushCommunityMutation({ action: "upsert_member", member: updatedOwner });
        }
        if (syncedShip) {
          pushCommunityMutation({
            action: "launch_ship",
            vessel: syncedShip,
            ownerMemberId: memberId,
          });
        }
      },

      launchVessel: (memberId: string) => {
        const owner = get().members.find((m) => m.id === memberId);
        if (!owner?.activeVessel) return;
        get().advanceVesselStage(owner.activeVessel.id, "shipped");
      },

      launchCustomShip: (ship) => {
        const current = get().getCurrentMember();
        const stage: VesselStatus = ship.stage || "building";
        const paintColor: VesselPaintId = ship.paintColor || "falu";
        const harbor = ship.harbor || current?.location || "Smögen";
        const shipId = `ves-${Date.now()}`;

        const stageLabel =
          stage === "shipped"
            ? "Skippat · Till havs"
            : stage === "setting_sail"
            ? "Målning & detaljer i hamn"
            : "Påbörjat i hamn";

        const vessel: ShippedVessel = {
          id: shipId,
          name: ship.name.trim(),
          type: ship.type,
          stage,
          harbor,
          paintColor,
          description: ship.description.trim(),
          stack: ship.stack,
          llmsUsed: ship.llmsUsed,
          authorName: ship.authorName?.trim() || current?.displayName || "Byggare",
          ownerMemberId: current?.id,
          shippedAgo: stageLabel,
          direction: get().shippedVessels.length % 2 === 0 ? "left-to-right" : "right-to-left",
          speedSeconds: 44,
          verticalPercent: 42,
        };

        set((state) => ({
          shippedVessels: [vessel, ...state.shippedVessels],
          members: current
            ? state.members.map((m) =>
                m.id === current.id
                  ? {
                      ...m,
                      activeVessel: {
                        id: shipId,
                        name: vessel.name,
                        type: vessel.type,
                        status: stage,
                        harbor,
                        paintColor,
                        description: vessel.description,
                        hullDesignation: vessel.type.toUpperCase(),
                        cargo: vessel.stack,
                        crewStationLead: m.displayName,
                        crewCount: 1,
                        shippedAt:
                          stage === "shipped" ? new Date().toISOString().split("T")[0] : undefined,
                      },
                      updatedAt: new Date().toISOString(),
                    }
                  : m
              )
            : state.members,
        }));

        pushCommunityMutation({
          action: "launch_ship",
          vessel,
          ownerMemberId: current?.id,
        });
        return vessel;
      },

      advanceVesselStage: (vesselId, nextStage, options) => {
        const stageText =
          nextStage === "shipped"
            ? "Skippat nyss"
            : nextStage === "setting_sail"
            ? "Målning i hamn"
            : "Påbörjat i hamn";

        set((state) => {
          const target = state.shippedVessels.find((v) => v.id === vesselId);
          const ownerId = target?.ownerMemberId;

          const updatedVessels = state.shippedVessels.map((v) =>
            v.id === vesselId
              ? {
                  ...v,
                  stage: nextStage,
                  paintColor: options?.paintColor ?? v.paintColor ?? "falu",
                  harbor: options?.harbor ?? v.harbor ?? "Smögen",
                  shippedAgo: stageText,
                }
              : v
          );

          const updatedMembers = state.members.map((m) => {
            const matchById = m.activeVessel?.id === vesselId;
            const matchByOwner = ownerId && m.id === ownerId;
            if (!matchById && !matchByOwner) return m;
            if (!m.activeVessel) return m;
            return {
              ...m,
              activeVessel: {
                ...m.activeVessel,
                status: nextStage,
                paintColor: options?.paintColor ?? m.activeVessel.paintColor ?? "falu",
                harbor: options?.harbor ?? m.activeVessel.harbor,
                shippedAt:
                  nextStage === "shipped"
                    ? m.activeVessel.shippedAt || new Date().toISOString().split("T")[0]
                    : undefined,
              },
              updatedAt: new Date().toISOString(),
            };
          });

          return {
            shippedVessels: updatedVessels,
            members: updatedMembers,
          };
        });

        pushCommunityMutation({
          action: "advance_stage",
          vesselId,
          nextStage,
          paintColor: options?.paintColor,
          harbor: options?.harbor,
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
        pushCommunityMutation({ action: "create_mission", mission: newMission });
      },

      applyToMission: (missionId: string, _applicantName: string) => {
        set((state) => ({
          missions: state.missions.map((m) =>
            m.id === missionId ? { ...m, applicantsCount: m.applicantsCount + 1 } : m
          ),
        }));
        pushCommunityMutation({ action: "apply_mission", missionId });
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
                "Verifikationen lyckades! Din sajt länkar tillbaka till Skeppsvarvet. 'Sjöduglig'-märket är aktivt.",
            };
          }

          return {
            success: false,
            message:
              data.error ||
              data.message ||
              "Hittade ingen länk till Skeppsvarvet på den angivna sidan.",
          };
        } catch {
          return { success: false, message: "Kunde inte ansluta till webbplatsen. Kontrollera adressen." };
        }
      },
    }),
    {
      name: "the-shipyard-community-v7",
    }
  )
);

export const useShipyardStore = useCommunityStore;
