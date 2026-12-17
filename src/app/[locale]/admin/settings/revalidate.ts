import "server-only"

import { revalidatePath } from "next/cache"

import { routing } from "@/i18n/routing"
import { revalidateStorefront } from "@/app/[locale]/admin/products/revalidate"

/**
 * Single shared invalidation point for every product-type-mutating server
 * action (create/rename/delete/reorder). Mirrors `revalidateOrders` /
 * `revalidateStorefront`'s shape.
 *
 * `productType` is a PUBLIC product field (plan §4/§10) and
 * `renameProductType` cascades a new name onto every product still using
 * the old one — so a rename can change what the storefront shows, exactly
 * like a direct product edit does. Rather than duplicate
 * `revalidateStorefront`'s locale loop and path list here, this reuses it
 * directly (it already re-validates `/`, `/shop`, `/admin`, and
 * `/admin/products` in every locale) and adds only the paths that helper
 * doesn't know about: `/admin/settings` and `/about` (both read
 * `shop_settings` directly — brand identity and shop contacts
 * respectively) — the dashboard's type distribution chart is already
 * covered since `revalidateStorefront` busts `/admin` too.
 */
export function revalidateSettings(): void {
  revalidateStorefront()
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}/about`)
  }
  // "layout" covers every Settings sub-page (storefront/catalog/orders/data).
  // A layout is matched by its ROUTE PATTERN, never a URL (see below).
  revalidatePath("/[locale]/admin/settings", "layout")
}

/**
 * Every page in every locale — for settings rendered by the ROOT [locale]
 * layout (the site theme), which no narrower path list can cover: a
 * product page, the cart, /track, and every admin screen all carry it.
 *
 * The path MUST be the route pattern `/[locale]`, not `/th` or `/en`.
 * Next tags a cached page with its route file's layouts
 * (`/[locale]/layout`, `/[locale]/(shop)/layout`, ...) plus its literal
 * URL. `revalidatePath("/th", "layout")` becomes the tag `/th/layout`,
 * which no page carries, so it cleared nothing and a theme/logo change
 * waited out the 300 s ISR window instead. One call covers both locales.
 */
export function revalidateWholeSite(): void {
  revalidatePath("/[locale]", "layout")
}
