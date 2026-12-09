import { IBM_Plex_Sans_Arabic, Inter, Space_Grotesk } from "next/font/google";
import type { Locale } from "@/i18n/routing";

// Self-hosted at build time by next/font.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-inter",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-plex-arabic",
});

export function fontClassName(locale: Locale): string {
  return locale === "ar" ? `${plexArabic.variable} font-ar` : `${spaceGrotesk.variable} ${inter.variable} font-en`;
}
