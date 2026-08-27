import localFont from "next/font/local";
import { Fraunces, Space_Grotesk, Space_Mono } from "next/font/google";

/** Malden — the user's display face. Used for the landing hero + signature headings. */
export const malden = localFont({
  src: "../fonts/Malden.woff",
  variable: "--font-malden",
  display: "swap",
  weight: "400",
});

/** Fraunces — characterful serif for section headings further down the page. */
export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["normal", "italic"],
});

/** Space Grotesk — clean body / UI face. */
export const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

/** Space Mono — ledger figures, tracking numbers, receipts. */
export const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-space-mono",
  display: "swap",
  weight: ["400", "700"],
});

export const fontVariables = `${malden.variable} ${fraunces.variable} ${grotesk.variable} ${spaceMono.variable}`;
