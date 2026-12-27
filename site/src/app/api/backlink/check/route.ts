import { NextRequest, NextResponse } from "next/server";
import { getSiteHostname } from "@/lib/site-url";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "Missing or invalid URL" }, { status: 400 });
    }

    const parsedUrl = new URL(url);

    // Protocol check
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        { error: "Endast http och https stöds." },
        { status: 400 }
      );
    }

    // SSRF prevention: Check for localhost and private networks
    const hostname = parsedUrl.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "::1" ||
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("172.16.") ||
      hostname.startsWith("169.254.")
    ) {
      return NextResponse.json(
        { error: "Ogiltig adress: Interna eller privata nätverksadresser är inte tillåtna." },
        { status: 400 }
      );
    }

    const siteHost = getSiteHostname();

    // Fetch page with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": `Skeppsvarvet-Crawler/2.1 (+https://${siteHost})`,
        Accept: "text/html,application/xhtml+xml",
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return NextResponse.json({
        verified: false,
        message: `Kunde inte hämta sidan (HTTP ${res.status}).`,
      });
    }

    // Read max 1MB
    const html = (await res.text()).slice(0, 1024 * 1024).toLowerCase();

    const hasBacklink =
      (siteHost && siteHost !== "localhost" && html.includes(siteHost)) ||
      html.includes("skeppsvarvet") ||
      html.includes("the-shipyard") ||
      html.includes("theshipyard") ||
      html.includes("github.com/hammaarn/the-shipyard") ||
      html.includes("opensverige.se");

    if (hasBacklink) {
      return NextResponse.json({
        verified: true,
        message: "Sjöduglig! Vi hittade en giltig länk tillbaka till Skeppsvarvet på din webbplats.",
      });
    }

    return NextResponse.json({
      verified: false,
      message:
        `Sidan kunde läsas, men vi hittade ingen länk till '${siteHost !== "localhost" ? siteHost : "github.com/Hammaarn/the-shipyard"}'. Lägg till Sjöduglig-badgen och prova igen!`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Nätverksfel vid kontroll av URL";
    return NextResponse.json({ verified: false, error: message }, { status: 500 });
  }
}
