import {
  Anuphan,
  Cormorant_Garamond,
  Fredoka,
  Geist_Mono,
  Mali,
  Noto_Serif_Thai,
} from "next/font/google"

/**
 * Every theme's fonts (src/lib/themes.ts) are declared here; globals.css
 * picks which ones a theme actually uses via `--font-heading`, so a page only
 * downloads the faces its active theme renders.
 *
 *  - Body (both themes): Anuphan — a modern Thai sans with matching Latin.
 *  - Pastel headings:    Fredoka (rounded Latin) + Mali (rounded Thai).
 *  - Atelier headings:   Cormorant Garamond (Latin serif) + Noto Serif Thai.
 *
 * Latin-only display faces have no Thai glyphs, so each heading stack lists
 * its Thai partner second and Thai text falls through to it per glyph.
 *
 * Only the body face is preloaded — it renders on every page whatever the
 * theme. Preloading the heading faces would make every page fetch BOTH
 * themes' display fonts, half of which it never uses.
 *
 * Shared here rather than declared in a layout because two separate files
 * render an <html> element — src/app/[locale]/layout.tsx and the root
 * src/app/not-found.tsx — and both need the same font variables.
 */
export const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
})

// Fredoka and Noto Serif Thai carry a width (`wdth`) axis; Turbopack's
// next/font loader fails on them when given a static weight list, so both
// load as variable fonts (no `weight` — the whole wght range in one file).
export const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  display: "swap",
  preload: false,
})

export const mali = Mali({
  variable: "--font-mali",
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: false,
})

export const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
})

export const notoSerifThai = Noto_Serif_Thai({
  variable: "--font-noto-serif-thai",
  subsets: ["thai"],
  display: "swap",
  preload: false,
})

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
})

/** ClassName for the <html> element. */
export const fontVariables = [
  anuphan.variable,
  fredoka.variable,
  mali.variable,
  cormorant.variable,
  notoSerifThai.variable,
  geistMono.variable,
].join(" ")
