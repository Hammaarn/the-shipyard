import type { Metadata } from "next";
import { Familjen_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { ShowcaseNotice } from "@/components/navigation/showcase-notice";
import "./globals.css";
import { Toaster } from "sonner";
import "sonner/dist/styles.css";

const familjenGrotesk = Familjen_Grotesk({
  variable: "--font-next-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-next-display",
  subsets: ["latin"],
  display: "swap",
  weight: ["400"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-next-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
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
    default: "Skeppsvarvet — Kunskap & Besättning i Svenska Skärgården",
    template: "%s | Skeppsvarvet",
  },
  description:
    "Skeppsvarvet för byggare bland kobbar och skär. Matcha komplementär expertis, byt AI-arbetsflöden och sätt segel tillsammans från svenska fiskehamnar till öppet hav.",
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: "Skeppsvarvet",
    title: "Skeppsvarvet — Kunskap & Besättning för Svenska Byggare",
    description:
      "Hitta rätt medgrundare, utbyt praktisk systemkunskap och sjösätt öppna och kommersiella skepp tillsammans.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Skeppsvarvet",
    description:
      "Svenskt skeppsvarv för kunskapsutbyte, teknisk sparring och partnermatchning till havs.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sv"
      className={`${familjenGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} overflow-x-clip`}
    >
      <body className="relative bg-[#f6f4ed] text-[#0f2331] antialiased overflow-x-clip selection:bg-[#b3381c] selection:text-white">
        <a href="#main-content" className="skip-nav">
          Hoppa till innehållet
        </a>
        <ShowcaseNotice />
        <main id="main-content">{children}</main>
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid #d7d5ca",
              color: "#0f2331",
            },
          }}
        />
      </body>
    </html>
  );
}
