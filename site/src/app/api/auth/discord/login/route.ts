import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionSecret } from "@/lib/server/session-secret";
import { SHOWCASE_MODE } from "@/lib/showcase";
import { getSiteUrl } from "@/lib/site-url";

export async function GET() {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const siteUrl = getSiteUrl();

  if (SHOWCASE_MODE || !getSessionSecret() || !clientId || !process.env.DISCORD_CLIENT_SECRET) {
    return NextResponse.redirect(`${siteUrl}/sign-in?oauth=unconfigured`);
  }

  const state = crypto.randomBytes(16).toString("hex");
  const redirectUri = `${siteUrl}/api/auth/discord/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "identify",
    state,
  });

  const res = NextResponse.redirect(
    `https://discord.com/oauth2/authorize?${params.toString()}`
  );
  res.cookies.set("skeppsvarvet_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: siteUrl.startsWith("https://"),
    maxAge: 600,
    path: "/",
  });
  return res;
}
