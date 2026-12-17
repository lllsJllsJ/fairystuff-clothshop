import { useTranslations } from "next-intl"
import { Shirt } from "lucide-react"

import type { PublicProductSummary } from "@/db/queries/storefront"
import { ProductTile } from "@/components/shop/product-tile"

/** Two compact cards per row on mobile, then 3/4 columns on larger screens. */
export function ProductGrid({
  products,
  newCodes,
  showPopular = true,
  priorityCount = 0,
}: {
  products: PublicProductSummary[]
  /** Product codes to flag with the "new" badge (the home Featured grid flags recent arrivals). */
  newCodes?: Set<string>
  /** Show the "Popular" badge on hand-picked products (default on). */
  showPopular?: boolean
  /** How many of the first tiles get `priority`/`eager` loading (above the fold). */
  priorityCount?: number
}) {
  const t = useTranslations()

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground">
        <Shirt className="size-10 opacity-40" aria-hidden />
        <p className="text-body">{t("shop.noResults")}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4 pastel:gap-y-4 sm:pastel:gap-y-5">
      {products.map((product, index) => (
        <ProductTile
          key={product.id}
          product={product}
          isNew={newCodes?.has(product.productCode) ?? false}
          showPopular={showPopular}
          priority={index < priorityCount}
        />
      ))}
    </div>
  )
}
