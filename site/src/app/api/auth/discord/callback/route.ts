import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { upsertMemberInRepo } from "@/lib/server/community-repo";
import { getSessionSecret } from "@/lib/server/session-secret";
import { SHOWCASE_MODE } from "@/lib/showcase";
import { getSiteUrl } from "@/lib/site-url";
import type { MemberProfile } from "@/types/member";

function signSession(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function GET(req: NextRequest) {
  const siteUrl = getSiteUrl();
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const storedState = req.cookies.get("skeppsvarvet_oauth_state")?.value;

  const sessionSecret = getSessionSecret();
  if (SHOWCASE_MODE || !sessionSecret) {
    return NextResponse.redirect(`${siteUrl}/sign-in?oauth=unconfigured`);
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;

  if (!code || !state || !storedState || state !== storedState || !clientId || !clientSecret) {
    return NextResponse.redirect(`${siteUrl}/sign-in?oauth=failed`);
  }

  try {
    const tokenRes = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: `${siteUrl}/api/auth/discord/callback`,
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${siteUrl}/sign-in?oauth=token_error`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${siteUrl}/sign-in?oauth=token_missing`);
    }

    const userRes = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    if (!userRes.ok) {
      return NextResponse.redirect(`${siteUrl}/sign-in?oauth=user_error`);
    }

    const discordUser = (await userRes.json()) as {
      id: string;
      username: string;
      global_name?: string;
      avatar?: string;
    };

    const avatarUrl = discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png?size=128`
      : `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='28' fill='%230f2331'/><text x='60' y='72' font-size='40' font-weight='800' fill='%23f6f4ed' text-anchor='middle'>${(discordUser.global_name || discordUser.username).slice(0, 2).toUpperCase()}</text></svg>`;

    const nowIso = new Date().toISOString();
    const profile: MemberProfile = {
      id: `m-discord-${discordUser.id}`,
      discordUserId: discordUser.id,
      discordUsername: discordUser.username,
      discordGlobalName: discordUser.global_name || discordUser.username,
      discordAvatar: avatarUrl,
      displayName: discordUser.global_name || discordUser.username,
      headline: "Skeppsvarvets Byggare · Ansluten via Discord",
      bio: "Aktiv medlem ansluten med verifierat Discord-konto i Svenska Skärgårdens Skeppsvarv.",
      location: "Stockholm",
      isOpenForCollaboration: true,
      seeking: ["team", "project", "co_founder"],
      offering: ["Systemutveckling"],
      skills: ["TypeScript", "Next.js"],
      knowledgeWanted: ["Rust", "UI/UX Design"],
      exchangeTopics: [],
      commitment: "5–10 tim/v • Kvällar & helger",
      llms: ["Claude Sonnet 5.6"],
      interests: ["Skärgårdskod", "Open Source"],
      hasVerifiedBacklink: false,
      isAssociationMember: false,
      visibility: "public",
      gdprConsentGiven: true,
      gdprConsentAt: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await upsertMemberInRepo(profile);

    const sessionPayload = Buffer.from(
      JSON.stringify({
        memberId: profile.id,
        discordUserId: profile.discordUserId,
        discordUsername: profile.discordUsername,
      })
    ).toString("base64url");
    const sig = signSession(sessionPayload, sessionSecret);

    const res = NextResponse.redirect(`${siteUrl}/profil/installningar?welcome=discord`);
    res.cookies.delete("skeppsvarvet_oauth_state");
    res.cookies.set("skeppsvarvet_session", `${sessionPayload}.${sig}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: siteUrl.startsWith("https://"),
      maxAge: 60 * 60 * 24 * 14,
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.redirect(`${siteUrl}/sign-in?oauth=error`);
  }
}
