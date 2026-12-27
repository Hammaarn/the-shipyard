import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getCommunitySnapshot,
  upsertMemberInRepo,
} from "@/lib/server/community-repo";
import { SHOWCASE_MODE } from "@/lib/showcase";
import { getSiteUrl } from "@/lib/site-url";

const INTERACTION_TYPE_PING = 1;
const INTERACTION_TYPE_APPLICATION_COMMAND = 2;
const INTERACTION_TYPE_MESSAGE_COMPONENT = 3;

const RESPONSE_PONG = { type: 1 };
const RESPONSE_CHANNEL_MESSAGE = 4;
const RESPONSE_UPDATE_MESSAGE = 7;

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

function verifyDiscordSignature(
  rawBody: string,
  signatureHex: string | null,
  timestamp: string | null,
  publicKeyHex: string
): boolean {
  if (!signatureHex || !timestamp || signatureHex.length !== 128) return false;
  try {
    const pubBytes = Buffer.from(publicKeyHex.trim(), "hex");
    if (pubBytes.length !== 32) return false;
    const keyObj = crypto.createPublicKey({
      key: Buffer.concat([ED25519_SPKI_PREFIX, pubBytes]),
      format: "der",
      type: "spki",
    });
    return crypto.verify(
      null,
      Buffer.from(timestamp + rawBody),
      keyObj,
      Buffer.from(signatureHex, "hex")
    );
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const publicKey = process.env.DISCORD_PUBLIC_KEY;

    // Without the public key a request cannot be proven to come from Discord, so refuse it.
    if (SHOWCASE_MODE || !publicKey) {
      return NextResponse.json({ error: "Discord integration is not enabled" }, { status: 503 });
    }

    const signature = req.headers.get("x-signature-ed25519");
    const timestamp = req.headers.get("x-signature-timestamp");
    if (!verifyDiscordSignature(rawBody, signature, timestamp, publicKey)) {
      return NextResponse.json({ error: "Invalid request signature" }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const siteUrl = getSiteUrl();

    if (body.type === INTERACTION_TYPE_PING) {
      return NextResponse.json(RESPONSE_PONG);
    }

    const snapshot = await getCommunitySnapshot();
    const members = snapshot.members;
    const callerId = body.member?.user?.id || body.user?.id;
    const callerUsername = body.member?.user?.username || body.user?.username || "medlem";

    if (body.type === INTERACTION_TYPE_MESSAGE_COMPONENT) {
      const customId = String(body.data?.custom_id || "");
      if (customId.startsWith("toggle_collab_")) {
        const targetId = customId.replace("toggle_collab_", "");
        const member =
          members.find((m) => m.discordUserId === targetId || m.id === targetId) ||
          members[0];

        if (member) {
          const updated = {
            ...member,
            isOpenForCollaboration: !member.isOpenForCollaboration,
            updatedAt: new Date().toISOString(),
          };
          await upsertMemberInRepo(updated);

          return NextResponse.json({
            type: RESPONSE_UPDATE_MESSAGE,
            data: {
              components: [
                {
                  type: 1,
                  components: [
                    {
                      type: 2,
                      style: 5,
                      label: "Redigera i Båtbyggarstudion",
                      url: `${siteUrl}/profil/installningar`,
                    },
                    {
                      type: 2,
                      style: updated.isOpenForCollaboration ? 3 : 2,
                      custom_id: `toggle_collab_${updated.discordUserId}`,
                      label: updated.isOpenForCollaboration
                        ? "Tillgänglig för besättning"
                        : "Bygger solo just nu",
                    },
                  ],
                },
              ],
            },
          });
        }
      }
      return NextResponse.json({ error: "Okänd knappinteraktion" }, { status: 400 });
    }

    if (body.type === INTERACTION_TYPE_APPLICATION_COMMAND) {
      const { name, options } = body.data || {};

      if (name === "profil") {
        const member = members.find(
          (m) => m.discordUserId === callerId || m.discordUsername === callerUsername
        );

        if (!member) {
          return NextResponse.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: {
              content: `Ingen skepparprofil registrerad för **@${callerUsername}** ännu. Skapa din profil på ${siteUrl}/sign-in för att synkas i varvet.`,
            },
          });
        }

        const embed = {
          title: `Skeppsvarvet · ${member.displayName}`,
          description: member.headline || member.bio,
          color: member.isOpenForCollaboration ? 0x1f6b53 : 0x4d5c66,
          fields: [
            {
              name: "Kompetenser",
              value: member.skills.join(" · ") || "Inga angivna än",
              inline: false,
            },
            {
              name: "Hamn / Ö",
              value: member.location || "Sverige",
              inline: true,
            },
            {
              name: "Skepp i varvet",
              value: member.activeVessel?.name || "Inget aktivt skepp",
              inline: true,
            },
          ],
          footer: {
            text: `Skeppsvarvet · ${siteUrl}`,
          },
        };

        return NextResponse.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            embeds: [embed],
            components: [
              {
                type: 1,
                components: [
                  {
                    type: 2,
                    style: 5,
                    label: "Redigera i Båtbyggarstudion",
                    url: `${siteUrl}/profil/installningar`,
                  },
                  {
                    type: 2,
                    style: member.isOpenForCollaboration ? 3 : 2,
                    custom_id: `toggle_collab_${member.discordUserId}`,
                    label: member.isOpenForCollaboration
                      ? "Tillgänglig för besättning"
                      : "Bygger solo just nu",
                  },
                ],
              },
            ],
          },
        });
      }

      if (name === "hitta") {
        const queryOption =
          options?.find((o: { name: string }) => o.name === "teknik")?.value || "";
        const seekingOption = options?.find(
          (o: { name: string }) => o.name === "söker"
        )?.value;

        const term = String(queryOption).toLowerCase().trim();
        const matches = members
          .filter((m) => {
            if (m.visibility === "hidden") return false;
            const matchesTerm =
              !term ||
              m.skills.some((s) => s.toLowerCase().includes(term)) ||
              m.location.toLowerCase().includes(term) ||
              (m.llms ?? []).some((l) => l.toLowerCase().includes(term));
            if (!matchesTerm) return false;
            if (seekingOption && !m.seeking.includes(seekingOption)) return false;
            return true;
          })
          .slice(0, 4);

        if (matches.length === 0) {
          return NextResponse.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: {
              content: `Inga byggare hittades för **"${queryOption}"**. Se hela besättningen på ${siteUrl}/medlemmar`,
            },
          });
        }

        const fields = matches.map((m) => ({
          name: `${m.isOpenForCollaboration ? "[Redo]" : "[Solo]"} ${m.displayName} (@${m.discordUsername})`,
          value: `${m.headline}\n**Hamn:** ${m.location} · **Teknik:** ${m.skills.slice(0, 4).join(", ")}\n[Öppna sjöfartsprofil](${siteUrl}/u/${m.discordUsername})`,
          inline: false,
        }));

        return NextResponse.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            embeds: [
              {
                title: `Skeppsvarvet · Träffar för "${queryOption}"`,
                description: `Hittade ${matches.length} matchande byggare i skärgården:`,
                color: 0xb3381c,
                fields,
                footer: {
                  text: `Svenska Skärgårdens Matchningsmotor · ${siteUrl}`,
                },
              },
            ],
          },
        });
      }
    }

    return NextResponse.json({ error: "Unknown interaction type" }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
