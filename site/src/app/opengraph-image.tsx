import { ImageResponse } from "next/og";

export const alt = "Skeppsvarvet — Kunskap & Besättning i Svenska Skärgården";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f2331",
          color: "#f6f4ed",
          padding: "56px 64px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          border: "8px solid #b3381c",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "20px",
              letterSpacing: "0.14em",
              color: "#e07257",
              textTransform: "uppercase",
            }}
          >
            <span>SVENSKA SKÄRGÅRDEN · 59°19′N</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid #2e526b",
              backgroundColor: "#0b1b26",
              fontSize: "18px",
              color: "#f6f4ed",
            }}
          >
            Smögen · Sandhamn · Marstrand · Vaxholm
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Skeppsvarvet</span>
            <span style={{ color: "#e07257", fontStyle: "italic" }}>
              där byggare mönstrar på.
            </span>
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#a6b8c4",
              maxWidth: "820px",
              lineHeight: 1.35,
            }}
          >
            Matcha kunskap, hitta medgrundare och sjösätt projekt i 3D-skärgården.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #203a4c",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#8fa3b0",
          }}
        >
          <span>Byt Rust, Next.js 16 &amp; LLM-rigg mellan sjöbodar och fiskehamnar</span>
          <span style={{ color: "#4cc78c", fontWeight: 700 }}>skeppsvarvet</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
