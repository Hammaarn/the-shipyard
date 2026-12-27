import { NextRequest, NextResponse } from "next/server";
import {
  addMatchProposalInRepo,
  addMissionInRepo,
  advanceShipStageInRepo,
  deleteMemberInRepo,
  getCommunitySnapshot,
  incrementMissionApplicantInRepo,
  launchShipInRepo,
  upsertMemberInRepo,
} from "@/lib/server/community-repo";
import { SHOWCASE_MODE } from "@/lib/showcase";
import type {
  MatchConnection,
  MemberProfile,
  MissionListing,
  ShippedVessel,
  VesselPaintId,
  VesselStatus,
} from "@/types/member";

export async function GET() {
  if (SHOWCASE_MODE) {
    return NextResponse.json({
      members: [],
      missions: [],
      shippedVessels: [],
      matchConnections: [],
      storageMode: "showcase",
    });
  }
  const snap = await getCommunitySnapshot();
  return NextResponse.json({
    members: snap.members.filter((m) => m.visibility !== "hidden"),
    missions: snap.missions,
    shippedVessels: snap.shippedVessels,
    matchConnections: snap.matchConnections,
    updatedAt: snap.updatedAt,
    storageMode:
      process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
        ? "kv"
        : "local-shared",
  });
}

type CommunityMutationBody =
  | { action: "upsert_member"; member: MemberProfile }
  | { action: "delete_member"; memberId: string }
  | { action: "create_mission"; mission: MissionListing }
  | { action: "apply_mission"; missionId: string }
  | { action: "launch_ship"; vessel: ShippedVessel; ownerMemberId?: string }
  | {
      action: "advance_stage";
      vesselId: string;
      nextStage: VesselStatus;
      paintColor?: VesselPaintId;
      harbor?: string;
    }
  | { action: "send_match"; proposal: MatchConnection };

export async function POST(req: NextRequest) {
  if (SHOWCASE_MODE) {
    return NextResponse.json(
      { error: "Förhandsvisning: delad lagring är avstängd." },
      { status: 403 }
    );
  }
  try {
    const body = (await req.json()) as CommunityMutationBody;

    switch (body.action) {
      case "upsert_member": {
        if (!body.member?.id || !body.member?.discordUsername) {
          return NextResponse.json({ error: "Ogiltig medlemsdata" }, { status: 400 });
        }
        const snap = await upsertMemberInRepo(body.member);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "delete_member": {
        if (!body.memberId) {
          return NextResponse.json({ error: "Saknar memberId" }, { status: 400 });
        }
        const snap = await deleteMemberInRepo(body.memberId);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "create_mission": {
        if (!body.mission?.id || !body.mission?.title) {
          return NextResponse.json({ error: "Ogiltigt uppdrag" }, { status: 400 });
        }
        const snap = await addMissionInRepo(body.mission);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "apply_mission": {
        if (!body.missionId) {
          return NextResponse.json({ error: "Saknar missionId" }, { status: 400 });
        }
        const snap = await incrementMissionApplicantInRepo(body.missionId);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "launch_ship": {
        if (!body.vessel?.id || !body.vessel?.name) {
          return NextResponse.json({ error: "Ogiltigt skepp" }, { status: 400 });
        }
        const snap = await launchShipInRepo(body.vessel, body.ownerMemberId);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "advance_stage": {
        if (!body.vesselId || !body.nextStage) {
          return NextResponse.json({ error: "Saknar skepps-ID eller stadium" }, { status: 400 });
        }
        const snap = await advanceShipStageInRepo(
          body.vesselId,
          body.nextStage,
          body.paintColor,
          body.harbor
        );
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      case "send_match": {
        if (!body.proposal?.id || !body.proposal?.targetMemberId) {
          return NextResponse.json({ error: "Ogiltig matchningsförfrågan" }, { status: 400 });
        }
        const snap = await addMatchProposalInRepo(body.proposal);
        return NextResponse.json({ ok: true, updatedAt: snap.updatedAt });
      }
      default:
        return NextResponse.json({ error: "Okänd åtgärd" }, { status: 400 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Serverfel";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
