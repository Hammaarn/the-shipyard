import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-next-body",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-next-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-next-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "The Shipyard • OpenSverige — Kunskap & Partnermatchning för Byggare",
    template: "%s | The Shipyard • OpenSverige",
  },
  description:
    "Skeppsvarvet för svenska mjukvaru- och AI-byggare. Matcha komplementär expertis, dela erfarenheter av moderna språkmodeller och bygg tillsammans.",
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: "The Shipyard • OpenSverige",
    title: "The Shipyard — Kunskap & Partnermatchning för Svenska Byggare",
    description:
      "Hitta rätt medgrundare, utbyt praktisk systemkunskap och sjösätt öppna och kommersiella projekt tillsammans.",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Shipyard • OpenSverige",
    description:
      "Svenskt varv för kunskapsutbyte, teknisk sparring och partnermatchning mellan byggare.",
  },
};

import { Toaster } from "sonner";
import "sonner/dist/styles.css";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sv"
      className={`${plusJakartaSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body className="relative bg-[#050912] text-slate-100 antialiased overflow-x-clip selection:bg-emerald-500/25 selection:text-emerald-200">
        {/* Physical Paper / Nautical Chart Texture (Anti-Slop Materiality) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.035] mix-blend-overlay"
        >
          <filter id="shipyard-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#shipyard-grain)" />
        </svg>

        <a href="#main-content" className="skip-nav">
          Skip to content
        </a>
        <main id="main-content">{children}</main>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0c121e",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#e2e8f0",
            },
          }}
        />
      </body>
    </html>
  );
}
