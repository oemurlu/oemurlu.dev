// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

const FILES = "./node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono";
/* Latin for English copy, Latin Extended for Turkish letters (ü, ö, ş, İ); each loads only when needed. */
const LATIN = ["U+0000-00FF", "U+0131", "U+0152-0153", "U+02BB-02BC", "U+02C6", "U+02DA", "U+02DC", "U+0304", "U+0308", "U+0329", "U+2000-206F", "U+20AC", "U+2122", "U+2191", "U+2193", "U+2212", "U+2215", "U+FEFF", "U+FFFD"];
const LATIN_EXT = ["U+0100-02BA", "U+02BD-02C5", "U+02C7-02CC", "U+02CE-02D7", "U+02DD-02FF", "U+1D00-1DBF", "U+1E00-1E9F", "U+1EF2-1EFF", "U+2020", "U+20A0-20AB", "U+20AD-20C4", "U+2113", "U+2C60-2C7F", "U+A720-A7FF"];
const plex = (/** @type {400 | 500 | 600} */ w) => [
  { weight: w, style: "normal", src: [`${FILES}-latin-${w}-normal.woff2`], unicodeRange: LATIN },
  { weight: w, style: "normal", src: [`${FILES}-latin-ext-${w}-normal.woff2`], unicodeRange: LATIN_EXT },
];

export default defineConfig({
  site: "https://oemurlu.dev",
  trailingSlash: "ignore",
  /* the KeyBrush pages are static files in public/keybrush/, so the sitemap has to be told about them */
  integrations: [sitemap({ customPages: ["https://oemurlu.dev/keybrush/", "https://oemurlu.dev/keybrush/privacy/"] })],
  build: { inlineStylesheets: "always" },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "IBM Plex Mono",
      cssVariable: "--font-plex",
      fallbacks: ["ui-monospace", "Menlo", "Consolas", "monospace"],
      options: { variants: [...plex(400), ...plex(500), ...plex(600)] },
    },
  ],
});
