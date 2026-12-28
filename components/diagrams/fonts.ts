import localFont from "next/font/local";

/** The site's headline face, for titles and sentences. */
export const aspekta = localFont({
  src: [
    { path: "../../public/fonts/Aspekta-400.woff2", weight: "400" },
    { path: "../../public/fonts/Aspekta-650.woff2", weight: "650" },
  ],
  variable: "--font-aspekta",
  display: "swap",
  preload: false,
});

/** For names on things, numbers, and anything typed. */
export const geistMono = localFont({
  src: "../../public/fonts/GeistMono-latin.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});
