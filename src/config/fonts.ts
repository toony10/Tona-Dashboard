import { Cairo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

/*
 * The `[locale]` layout preloads every font declared here in both locales, because
 * next/font can't pick by locale. Keep the preloads to each locale's main script.
 */

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** `subsets` only picks what gets preloaded; the CSS still covers Latin, loaded on demand. */
const cairo = Cairo({
  variable: "--font-sans",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

/** Only chart tooltips, demo values and code in HTML content use it, so it loads on demand. */
const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  preload: false,
});

/** Font variables for `<html>`: Cairo for Arabic, IBM Plex Sans otherwise, plus the mono font. */
export function getAppFontClassName(locale: string) {
  const sansFont = locale === "ar" ? cairo : ibmPlexSans;
  return `${sansFont.variable} ${ibmPlexMono.variable}`;
}
