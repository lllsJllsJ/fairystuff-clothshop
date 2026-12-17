/**
 * Storefront logo styles, chosen by the owner in Admin -> Settings ->
 * Storefront -> Logo and stored in `shop_settings.logo_style`.
 *
 *   - mark:   the small brand mark (the uploaded logo if there is one, else a
 *             sparkle) next to the shop name as text — the original look.
 *   - crown:  the "Fairystuff" crowned-f artwork (wide).
 *   - castle: the "Fairystuff" storybook-castle artwork (taller).
 *
 * The two artworks already contain the brand name, so the storefront shows
 * them INSTEAD of the text name, with the name as alt text. They are static
 * files in public/logos/ (transparent WebP), not uploads.
 *
 * Adding a style means: add the id here (and its artwork below), widen
 * `shop_settings_logo_style_check` in src/db/schema.ts, and add its label to
 * the `settings` messages.
 */
export const LOGO_STYLES = ["mark", "crown", "castle"] as const

export type LogoStyle = (typeof LOGO_STYLES)[number]

export const DEFAULT_LOGO_STYLE: LogoStyle = "mark"

export interface LogoArtwork {
  src: string
  /** Intrinsic pixel size of the file, for the aspect ratio. */
  width: number
  height: number
}

/** The styles that are a ready-made artwork (every style except `mark`). */
export const LOGO_ARTWORK: Record<Exclude<LogoStyle, "mark">, LogoArtwork> = {
  crown: { src: "/logos/crown.webp", width: 720, height: 372 },
  castle: { src: "/logos/castle.webp", width: 720, height: 535 },
}

export function isLogoStyle(value: unknown): value is LogoStyle {
  return typeof value === "string" && (LOGO_STYLES as readonly string[]).includes(value)
}

/** A stored value as a logo style — anything unknown falls back to the default. */
export function resolveLogoStyle(value: string | null | undefined): LogoStyle {
  return isLogoStyle(value) ? value : DEFAULT_LOGO_STYLE
}

export interface LogoIcons {
  /** Browser tab icon (`<link rel="icon">`). */
  icon: string
  /** iOS/Android home-screen icon (`<link rel="apple-touch-icon">`). */
  apple: string
}

/**
 * Square tab / home-screen icons per style, simplified from the artwork so
 * they read at 16-32px (public/logos/). `icon-*` is transparent 192px;
 * `apple-*` is 180px on a solid background (iOS fills transparency with
 * black). Each style has its own file name, so switching styles changes the
 * URL and browsers can't keep showing a cached icon.
 */
export const LOGO_ICONS: Record<LogoStyle, LogoIcons> = {
  mark: { icon: "/logos/icon-mark.png", apple: "/logos/apple-mark.png" },
  crown: { icon: "/logos/icon-crown.png", apple: "/logos/apple-crown.png" },
  castle: { icon: "/logos/icon-castle.png", apple: "/logos/apple-castle.png" },
}

/**
 * The tab icon for the chosen style, matching the header: `mark` shows the
 * owner's uploaded logo when there is one (as the header does), otherwise the
 * sparkle; the artwork styles use their own simplified icon.
 */
export function logoIcons(style: LogoStyle, uploadedLogoUrl?: string | null): LogoIcons {
  if (style === "mark" && uploadedLogoUrl) return { icon: uploadedLogoUrl, apple: uploadedLogoUrl }
  return LOGO_ICONS[style]
}

/** The artwork for a style, or null for `mark` (which has none). */
export function logoArtwork(style: LogoStyle): LogoArtwork | null {
  return style === "mark" ? null : LOGO_ARTWORK[style]
}
