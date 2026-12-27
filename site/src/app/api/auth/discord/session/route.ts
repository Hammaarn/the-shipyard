import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCommunitySnapshot } from "@/lib/server/community-repo";
import { getSessionSecret } from "@/lib/server/session-secret";
import { SHOWCASE_MODE } from "@/lib/showcase";

function verifySession(cookieVal: string): { memberId: string; discordUsername: string } | null {
  const [payload, sig] = cookieVal.split(".");
  if (!payload || !sig) return null;
  const secret = getSessionSecret();
  if (!secret) return null;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) {
      return null;
    }
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  if (SHOWCASE_MODE) {
    return NextResponse.json({ authenticated: false, oauthConfigured: false });
  }
  const oauthConfigured = Boolean(
    getSessionSecret() && process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET
  );
  const rawCookie = req.cookies.get("skeppsvarvet_session")?.value;
  if (!rawCookie) {
    return NextResponse.json({ authenticated: false, oauthConfigured });
  }

  const parsed = verifySession(rawCookie);
  if (!parsed) {
    return NextResponse.json({ authenticated: false, oauthConfigured });
  }

  const snap = await getCommunitySnapshot();
  const member = snap.members.find(
    (m) =>
      m.id === parsed.memberId ||
      m.discordUsername.toLowerCase() === parsed.discordUsername.toLowerCase()
  );

  return NextResponse.json({
    authenticated: Boolean(member),
    oauthConfigured,
    member: member ?? null,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("skeppsvarvet_session");
  return res;
}
