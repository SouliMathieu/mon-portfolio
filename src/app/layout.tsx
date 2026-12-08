import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Mathieu Souli — Élève-ingénieur en Géoinformation | GeoAI & Data Spatiale",
  description:
    "Portfolio de Mathieu Souli, élève-ingénieur en géoinformation à la FST de Tanger (diplôme prévu en 2027), spécialisé en SIG, télédétection, GeoAI et développement.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body
        className={spaceGrotesk.variable + " " + ibmPlexSans.variable + " " + ibmPlexMono.variable}
      >
        {children}
      </body>
    </html>
  );
}
