import type { Metadata } from "next";
import { Familjen_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google";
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
    default: "the shipyard • opensverige — Kunskap & Partnermatchning för Byggare",
    template: "%s | the shipyard • opensverige",
  },
  description:
    "OpenSveriges skeppsvarv för svenska AI- och mjukvarubyggare. Matcha komplementär expertis, dela erfarenheter av moderna modeller och sätt segel tillsammans.",
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: "the shipyard • opensverige",
    title: "the shipyard — Kunskap & Partnermatchning för Svenska Byggare",
    description:
      "Hitta rätt medgrundare, utbyt praktisk systemkunskap och sjösätt öppna och kommersiella projekt tillsammans.",
  },
  twitter: {
    card: "summary_large_image",
    title: "the shipyard • opensverige",
    description:
      "Svenskt skeppsvarv för kunskapsutbyte, teknisk sparring och partnermatchning mellan byggare.",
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
      className={`${familjenGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="relative bg-[#fbfaf7] text-[#151515] antialiased overflow-x-clip selection:bg-[#b72c07] selection:text-white">
        <a href="#main-content" className="skip-nav">
          Hoppa till innehållet
        </a>
        <main id="main-content">{children}</main>
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid #e4e2dc",
              color: "#151515",
            },
          }}
        />
      </body>
    </html>
  );
}
