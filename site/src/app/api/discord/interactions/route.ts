import { NextRequest, NextResponse } from "next/server";
import { INITIAL_MEMBERS } from "@/lib/data/community-data";

// Discord Interaction Types
const INTERACTION_TYPE_PING = 1;
const INTERACTION_TYPE_APPLICATION_COMMAND = 2;
const INTERACTION_TYPE_MESSAGE_COMPONENT = 3;

const RESPONSE_PONG = { type: 1 };
const RESPONSE_CHANNEL_MESSAGE = 4;
const RESPONSE_DEFERRED_CHANNEL_MESSAGE = 5;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Handle Discord Ping verification
    if (body.type === INTERACTION_TYPE_PING) {
      return NextResponse.json(RESPONSE_PONG);
    }

    // 2. Handle Application Commands (/profil, /hitta)
    if (body.type === INTERACTION_TYPE_APPLICATION_COMMAND) {
      const { name, options } = body.data;
      const callerId = body.member?.user?.id || body.user?.id;
      const callerUsername = body.member?.user?.username || body.user?.username || "medlem";

      // Command: /profil
      if (name === "profil") {
        const member = INITIAL_MEMBERS.find(
          (m) => m.discordUserId === callerId || m.discordUsername === callerUsername
        ) || INITIAL_MEMBERS[0];

        const embed = {
          title: `⚓ Medlemsprofil: ${member.displayName}`,
          description: member.headline || member.bio,
          color: member.isOpenForCollaboration ? 0x10b981 : 0x64748b, // Emerald / Slate
          fields: [
            {
              name: "🛠️ Kompetenser",
              value: member.skills.join(" • ") || "Inga angivna än",
              inline: false,
            },
            {
              name: "🎯 Söker",
              value: member.seeking.length > 0 ? member.seeking.join(", ") : "Ingen specifik",
              inline: true,
            },
            {
              name: "📍 Plats",
              value: member.location || "Sverige",
              inline: true,
            },
            {
              name: "⛵ Skepp i varvet",
              value: member.activeVessel?.name || "Inget aktivt skepp just nu",
              inline: false,
            },
          ],
          footer: {
            text: "OpenSverige Matchmaking • Ändra när som helst på opensverige.se",
          },
        };

        return NextResponse.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            embeds: [embed],
            components: [
              {
                type: 1, // Action Row
                components: [
                  {
                    type: 2, // Button
                    style: 5, // Link
                    label: "✏️ Redigera i Båtbyggarstudion",
                    url: "https://opensverige.se/profil/installningar",
                  },
                  {
                    type: 2,
                    style: member.isOpenForCollaboration ? 3 : 2, // Green / Grey
                    custom_id: `toggle_collab_${callerId}`,
                    label: member.isOpenForCollaboration
                      ? "🟢 Tillgänglig för samarbete"
                      : "⚪ Upptagen / Bygger",
                  },
                ],
              },
            ],
          },
        });
      }

      // Command: /hitta <teknik> [söker]
      if (name === "hitta") {
        const queryOption = options?.find((o: { name: string }) => o.name === "teknik")?.value || "";
        const seekingOption = options?.find((o: { name: string }) => o.name === "söker")?.value;

        const term = queryOption.toLowerCase().trim();

        // Search active profiles
        const matches = INITIAL_MEMBERS.filter((m) => {
          if (m.visibility === "hidden") return false;
          const matchesSkill = m.skills.some((s) => s.toLowerCase().includes(term));
          if (!matchesSkill && term) return false;
          if (seekingOption && !m.seeking.includes(seekingOption)) return false;
          return true;
        }).slice(0, 4);

        if (matches.length === 0) {
          return NextResponse.json({
            type: RESPONSE_CHANNEL_MESSAGE,
            data: {
              content: `Inga medlemmar hittades för tekniken **"${queryOption}"** med angivna sökkriterier. Prova en annan teknik eller se hela katalogen på https://opensverige.se/medlemmar`,
            },
          });
        }

        const fields = matches.map((m) => ({
          name: `${m.isOpenForCollaboration ? "🟢" : "⚪"} ${m.displayName} (@${m.discordUsername})`,
          value: `${m.headline}\n🛠️ **Tekniker:** ${m.skills.slice(0, 4).join(", ")}\n🔗 [Se profil](https://opensverige.se/u/${m.discordUsername})`,
          inline: false,
        }));

        const embed = {
          title: `🔍 Matchade byggare för "${queryOption}"`,
          description: `Hittade ${matches.length} medlemmar i varvet redo för samarbete:`,
          color: 0x06b6d4, // Cyan
          fields,
          footer: {
            text: "Klicka på en profil eller tagga medlemmen för att ta kontakt!",
          },
        };

        return NextResponse.json({
          type: RESPONSE_CHANNEL_MESSAGE,
          data: {
            embeds: [embed],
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
