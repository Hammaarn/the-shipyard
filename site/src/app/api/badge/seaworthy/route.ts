import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const member = req.nextUrl.searchParams.get("member")?.trim().slice(0, 32) || "Sjöduglig";
  const label = member.replace(/[<>&"']/g, "");
  const width = Math.max(210, 128 + label.length * 6.8);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width)}" height="28" viewBox="0 0 ${Math.round(width)} 28" role="img" aria-label="Skeppsvarvet Sjöduglig">
  <rect width="${Math.round(width)}" height="28" rx="4" fill="#0f2331"/>
  <rect x="0.5" y="0.5" width="${Math.round(width) - 1}" height="27" rx="3.5" fill="none" stroke="#2e526b"/>
  <rect x="1" y="1" width="112" height="26" rx="3" fill="#b3381c"/>
  <circle cx="14" cy="14" r="4" fill="none" stroke="#f6f4ed" stroke-width="1.4"/>
  <path d="M14 10v8M11 16c0 1.6 1.3 2.5 3 2.5s3-.9 3-2.5" fill="none" stroke="#f6f4ed" stroke-width="1.3" stroke-linecap="round"/>
  <text x="24" y="18" fill="#ffffff" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="700" letter-spacing="0.06em">SKEPPSVARVET</text>
  <circle cx="124" cy="14" r="3" fill="#4cc78c"/>
  <text x="133" y="18" fill="#f6f4ed" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10.5" font-weight="600">${label}</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
