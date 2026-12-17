/**
 * Site-wide visual themes, chosen by the owner in Admin -> Settings ->
 * Storefront -> Theme and stored in `shop_settings.theme`.
 *
 * The value is rendered as `<html data-theme="...">` and every design token
 * in src/app/globals.css is keyed on it, so adding a theme means: add the id
 * here, add its token block (and any `pastel:`/`atelier:`-style variant) in
 * globals.css, widen `shop_settings_theme_check` in src/db/schema.ts, and
 * add its label to the `settings` messages.
 */
export const SHOP_THEMES = ["pastel", "atelier"] as const

export type ShopTheme = (typeof SHOP_THEMES)[number]

export const DEFAULT_SHOP_THEME: ShopTheme = "pastel"

export function isShopTheme(value: unknown): value is ShopTheme {
  return typeof value === "string" && (SHOP_THEMES as readonly string[]).includes(value)
}

/**
 * Browser UI colour (`<meta name="theme-color">`) per theme — each theme's
 * page background, so the mobile address bar blends into the header. Keep in
 * step with `--background` in globals.css.
 */
export const THEME_BROWSER_COLOR: Record<ShopTheme, string> = {
  pastel: "#fff7fa",
  atelier: "#fbf7f2",
}

/** A stored value as a theme — anything unknown falls back to the default. */
export function resolveShopTheme(value: string | null | undefined): ShopTheme {
  return isShopTheme(value) ? value : DEFAULT_SHOP_THEME
}
