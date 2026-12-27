import fs from "node:fs";
import path from "node:path";
import type {
  MatchConnection,
  MemberProfile,
  MissionListing,
  ShippedVessel,
  Vessel,
  VesselPaintId,
  VesselStatus,
} from "@/types/member";

export interface CommunitySnapshot {
  schemaVersion: number;
  members: MemberProfile[];
  missions: MissionListing[];
  shippedVessels: ShippedVessel[];
  matchConnections: MatchConnection[];
  updatedAt: string;
}

const DATA_FILE = path.join(process.cwd(), ".shipyard-data", "community.json");
const KV_KEY = "skeppsvarvet:community:v2";
const CURRENT_SCHEMA_VERSION = 2;

function createEmptySnapshot(): CommunitySnapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    members: [],
    missions: [],
    shippedVessels: [],
    matchConnections: [],
    updatedAt: new Date().toISOString(),
  };
}

declare global {
  var __shipyardMemoryRepo: CommunitySnapshot | undefined;
}

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url: url.replace(/\/+$/, ""), token };
  return null;
}

async function readFromDiskOrMemory(): Promise<CommunitySnapshot> {
  if (
    globalThis.__shipyardMemoryRepo &&
    globalThis.__shipyardMemoryRepo.schemaVersion === CURRENT_SCHEMA_VERSION
  ) {
    return globalThis.__shipyardMemoryRepo;
  }

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = await fs.promises.readFile(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<CommunitySnapshot>;
      if (
        parsed.schemaVersion === CURRENT_SCHEMA_VERSION &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.missions)
      ) {
        const loaded: CommunitySnapshot = {
          schemaVersion: CURRENT_SCHEMA_VERSION,
          members: parsed.members,
          missions: parsed.missions,
          shippedVessels: Array.isArray(parsed.shippedVessels) ? parsed.shippedVessels : [],
          matchConnections: Array.isArray(parsed.matchConnections) ? parsed.matchConnections : [],
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        globalThis.__shipyardMemoryRepo = loaded;
        return loaded;
      }
    }
  } catch {
    // Read-only or missing local data falls back cleanly to empty community snapshot
  }

  const seed = createEmptySnapshot();
  globalThis.__shipyardMemoryRepo = seed;
  return seed;
}

async function persistSnapshot(snapshot: CommunitySnapshot): Promise<void> {
  snapshot.schemaVersion = CURRENT_SCHEMA_VERSION;
  snapshot.updatedAt = new Date().toISOString();
  globalThis.__shipyardMemoryRepo = snapshot;

  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(snapshot)),
      });
    } catch {
      // Non-fatal in preview/offline mode
    }
  }

  try {
    await fs.promises.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.promises.writeFile(DATA_FILE, JSON.stringify(snapshot, null, 2), "utf8");
  } catch {
    // Expected on read-only serverless file systems
  }
}

export async function getCommunitySnapshot(): Promise<CommunitySnapshot> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const payload = (await res.json()) as { result?: string | null };
        if (payload.result) {
          const parsed = JSON.parse(payload.result) as CommunitySnapshot;
          if (
            parsed.schemaVersion === CURRENT_SCHEMA_VERSION &&
            Array.isArray(parsed.members)
          ) {
            globalThis.__shipyardMemoryRepo = parsed;
            return parsed;
          }
        }
      }
    } catch {
      // Fall back cleanly to disk/memory
    }
  }
  return readFromDiskOrMemory();
}

export async function upsertMemberInRepo(profile: MemberProfile): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  const idx = snap.members.findIndex(
    (m) =>
      m.id === profile.id ||
      m.discordUsername.toLowerCase() === profile.discordUsername.toLowerCase() ||
      (profile.discordUserId && m.discordUserId === profile.discordUserId)
  );

  if (idx >= 0) {
    snap.members[idx] = {
      ...snap.members[idx],
      ...profile,
      updatedAt: new Date().toISOString(),
    };
  } else {
    snap.members.unshift(profile);
  }

  await persistSnapshot(snap);
  return snap;
}

export async function deleteMemberInRepo(memberId: string): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  snap.members = snap.members.filter((m) => m.id !== memberId);
  await persistSnapshot(snap);
  return snap;
}

export async function addMissionInRepo(mission: MissionListing): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  if (!snap.missions.some((m) => m.id === mission.id)) {
    snap.missions.unshift(mission);
    await persistSnapshot(snap);
  }
  return snap;
}

export async function incrementMissionApplicantInRepo(missionId: string): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  snap.missions = snap.missions.map((m) =>
    m.id === missionId ? { ...m, applicantsCount: m.applicantsCount + 1 } : m
  );
  await persistSnapshot(snap);
  return snap;
}

export async function launchShipInRepo(vessel: ShippedVessel, ownerMemberId?: string): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  const stage: VesselStatus = vessel.stage || "shipped";
  const normalizedVessel: ShippedVessel = { ...vessel, stage, ownerMemberId: ownerMemberId || vessel.ownerMemberId };

  const existingIdx = snap.shippedVessels.findIndex((v) => v.id === vessel.id);
  if (existingIdx >= 0) {
    snap.shippedVessels[existingIdx] = normalizedVessel;
  } else {
    snap.shippedVessels.unshift(normalizedVessel);
  }

  if (ownerMemberId) {
    snap.members = snap.members.map((m) => {
      if (m.id !== ownerMemberId) return m;
      const nextVessel: Vessel = {
        ...(m.activeVessel || {
          id: vessel.id,
          name: vessel.name,
          type: vessel.type,
          description: vessel.description,
          hullDesignation: vessel.type.toUpperCase(),
          cargo: vessel.stack,
          crewStationLead: m.displayName,
          crewCount: 1,
        }),
        name: vessel.name,
        type: vessel.type,
        status: stage,
        harbor: vessel.harbor || m.activeVessel?.harbor,
        paintColor: vessel.paintColor || m.activeVessel?.paintColor || "falu",
        shippedAt: stage === "shipped" ? new Date().toISOString().split("T")[0] : undefined,
      };
      return { ...m, activeVessel: nextVessel, updatedAt: new Date().toISOString() };
    });
  }

  await persistSnapshot(snap);
  return snap;
}

export async function advanceShipStageInRepo(
  vesselId: string,
  nextStage: VesselStatus,
  paintColor?: VesselPaintId,
  harbor?: string
): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  const shippedAgo =
    nextStage === "shipped"
      ? "Skippat nyss"
      : nextStage === "setting_sail"
      ? "Målning i hamn"
      : "Påbörjat i hamn";

  let linkedOwnerId: string | undefined;
  let updatedName: string | undefined;

  snap.shippedVessels = snap.shippedVessels.map((v) => {
    if (v.id !== vesselId) return v;
    linkedOwnerId = v.ownerMemberId;
    updatedName = v.name;
    return {
      ...v,
      stage: nextStage,
      paintColor: paintColor ?? v.paintColor ?? "falu",
      harbor: harbor ?? v.harbor ?? "Smögen",
      shippedAgo,
    };
  });

  snap.members = snap.members.map((m) => {
    const matchesByVesselId = m.activeVessel?.id === vesselId;
    const matchesByOwner = linkedOwnerId && m.id === linkedOwnerId && m.activeVessel?.name === updatedName;
    if (!matchesByVesselId && !matchesByOwner) return m;
    if (!m.activeVessel) return m;
    return {
      ...m,
      activeVessel: {
        ...m.activeVessel,
        status: nextStage,
        paintColor: paintColor ?? m.activeVessel.paintColor ?? "falu",
        harbor: harbor ?? m.activeVessel.harbor,
        shippedAt:
          nextStage === "shipped"
            ? m.activeVessel.shippedAt || new Date().toISOString().split("T")[0]
            : undefined,
      },
      updatedAt: new Date().toISOString(),
    };
  });

  await persistSnapshot(snap);
  return snap;
}

export async function addMatchProposalInRepo(proposal: MatchConnection): Promise<CommunitySnapshot> {
  const snap = await getCommunitySnapshot();
  if (!snap.matchConnections.some((c) => c.id === proposal.id)) {
    snap.matchConnections.unshift(proposal);
    await persistSnapshot(snap);
  }
  return snap;
}
