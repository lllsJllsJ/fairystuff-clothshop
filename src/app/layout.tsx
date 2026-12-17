import type { Metadata, Viewport } from "next"

import { DEFAULT_SHOP_THEME, THEME_BROWSER_COLOR } from "@/lib/themes"
import { DEFAULT_LOGO_STYLE, LOGO_ICONS } from "@/lib/logos"

import "./globals.css"

export const viewport: Viewport = {
  // Default only — [locale]/layout.tsx overrides it with the active theme's.
  themeColor: THEME_BROWSER_COLOR[DEFAULT_SHOP_THEME],
  width: "device-width",
  initialScale: 1,
}

// Default tab icon for routes outside [locale] (the root 404). Every
// [locale] page overrides it with the owner's logo choice.
export const metadata: Metadata = {
  icons: LOGO_ICONS[DEFAULT_LOGO_STYLE],
}

/**
 * PASSTHROUGH root layout — deliberately renders no <html>/<body>.
 *
 * Next requires a root layout to exist, but this one sits ABOVE the
 * `[locale]` segment and so structurally never receives `params.locale`.
 * The only way it could learn the locale is a dynamic read
 * (`getLocale()`/`headers()`), which would force every page back to `ƒ`
 * dynamic rendering and undo the whole point of URL-segment locales.
 *
 * An earlier version resolved that by rendering `<html lang={DEFAULT_LOCALE}>`
 * here and correcting the attribute client-side with an inline script. That
 * was wrong: the PRERENDERED bytes for /en still said `lang="th"`, and
 * crawlers, `hreflang` consumers, and screen readers parsing the served
 * document never run that script. Since correct per-locale `lang` is a
 * principal reason for path-prefixed locales, the <html> element moved down
 * into src/app/[locale]/layout.tsx where `locale` is known statically.
 *
 * Consequence: every route that renders outside `[locale]` must supply its
 * own <html>/<body> — currently src/app/not-found.tsx and Next's
 * global-error boundary. Do not reintroduce <html> here.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children
}
