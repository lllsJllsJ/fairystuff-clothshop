import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"

import { routing } from "@/i18n/routing"

export const LOCALES = routing.locales
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = routing.defaultLocale

/**
 * Locale now comes from the URL segment (via next-intl's routing/proxy),
 * NOT from cookies(). Reading cookies() here would force every page that
 * renders through this config into dynamic rendering (`ƒ` in `next build`)
 * because next-intl invokes this on every request — the entire reason the
 * storefront couldn't be statically generated before this migration.
 * `requestLocale` is populated by src/proxy.ts's next-intl middleware from
 * the `[locale]` route segment; `hasLocale` validates it against the
 * configured list and we fall back to the default for anything else
 * (e.g. a request that somehow reaches here without a valid segment).
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(LOCALES, requested) ? requested : DEFAULT_LOCALE

  const base = (await import(`../messages/${locale}.json`)).default
  return { locale, messages: await withOwnerText(base, locale) }
})

/**
 * Merges the owner's text overrides (Settings -> Storefront -> Text) over the
 * built-in bundle. Never throws: copy is cosmetic, so an unreachable
 * database (e.g. Railway's build container) must fall back to the built-in
 * text rather than fail the render. Imported lazily because this module is
 * also read for plain constants (LOCALES, DEFAULT_LOCALE).
 */
async function withOwnerText(base: Record<string, unknown>, locale: Locale) {
  try {
    const [{ getShopSettings }, { sanitizeTextOverrides, applyTextOverrides }] = await Promise.all([
      import("@/db/queries/settings"),
      import("@/lib/editable-text"),
    ])
    const settings = await getShopSettings()
    const overrides = sanitizeTextOverrides(settings.textOverrides)[locale]
    return applyTextOverrides(base, overrides)
  } catch (error) {
    console.warn("[i18n] owner text overrides unavailable, using built-in text", error)
    return base
  }
}
