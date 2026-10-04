import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const interHeading = Inter({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Shipyard • OpenSverige — Matchmaking & Medlemsprofiler",
  description:
    "Skeppsvarvet för svenska AI- och mjukvarubyggare. Synliggör kompetenser, mönstra på projekt och sätt segel tillsammans.",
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
      className={`${inter.variable} ${interHeading.variable} ${jetbrainsMono.variable}`}
    >
      <body>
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
