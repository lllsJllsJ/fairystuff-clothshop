import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Shirt } from "lucide-react"

import { Link } from "@/i18n/navigation"
import type { PublicProductSummary } from "@/db/queries/storefront"
import { Price } from "@/components/shop/price"
import {
  AudienceBadge,
  KindBadge,
  NewBadge,
  PopularBadge,
  SaleBadge,
  UnavailableBadge,
} from "@/components/shop/shop-badges"

const SWATCH_LIMIT = 4

/**
 * Product card, themed by `<html data-theme>`: in pastel it is a white card
 * floating on the blush page (soft shadow, lifts on hover); in atelier the
 * photo sits bare on the cream page with the text beneath. `product` is
 * `PublicProductSummary` — every field on that type is already safe to
 * render (see the header comment in src/db/queries/storefront.ts); there is
 * nothing to trim before passing it down.
 */
export function ProductTile({
  product,
  isNew = false,
  showPopular = true,
  priority = false,
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
}: {
  product: PublicProductSummary
  isNew?: boolean
  /** Off inside the home page's Popular section, where every tile is one. */
  showPopular?: boolean
  priority?: boolean
  sizes?: string
}) {
  const t = useTranslations()
  const locale = useLocale()
  const extraColors = Math.max(0, product.colors.length - SWATCH_LIMIT)

  return (
    <Link
      href={`/shop/${product.productCode}`}
      className="group flex h-full flex-col rounded-[var(--card-radius)] outline-none focus-visible:ring-3 focus-visible:ring-ring/60 pastel:bg-card pastel:p-1.5 pastel:pb-3 pastel:shadow-[var(--card-shadow)] pastel:transition-[translate,box-shadow] pastel:duration-300 pastel:ease-[var(--ease-out-expo)] pastel:hover:-translate-y-1 pastel:hover:shadow-[var(--card-shadow-hover)] sm:pastel:p-2 sm:pastel:pb-3.5"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--media-radius)] bg-muted">
        {product.coverImageUrl ? (
          <Image
            src={product.coverImageUrl}
            alt={product.productName}
            fill
            sizes={sizes}
            loading={priority ? "eager" : "lazy"}
            priority={priority}
            className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Shirt className="size-10 opacity-40" aria-hidden />
            <span className="text-small">{t("shop.noImage")}</span>
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1">
          <SaleBadge price={product.sellPrice} regularPrice={product.regularPrice} />
          {showPopular && product.isPopular && <PopularBadge />}
          {isNew && <NewBadge />}
          <KindBadge kind={product.kind} />
        </div>
        <AudienceBadge audience={product.audience} className="absolute top-2.5 right-2.5" />
        {!product.isOrderable && (
          <div className="absolute inset-x-2 bottom-2 flex justify-center rounded-full bg-background/80 py-1.5 backdrop-blur-sm">
            <UnavailableBadge />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-1.5 pt-3 sm:gap-1.5 sm:px-2 atelier:px-0.5">
        {product.characters.length > 0 && (
          <p className="truncate text-small text-muted-foreground">
            {product.characters
              .map((character) => locale === "en" ? (character.nameEn ?? character.name) : character.name)
              .join(" · ")}
          </p>
        )}
        <h3 className="line-clamp-2 font-sans text-small font-semibold tracking-normal text-foreground sm:text-body">
          {product.productName}
        </h3>

        {product.colors.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5" aria-hidden>
            {product.colors.slice(0, SWATCH_LIMIT).map((color) => (
              <span
                key={color}
                className="rounded-full bg-muted px-2 py-0.5 text-[12px] text-muted-foreground"
              >
                {color}
              </span>
            ))}
            {extraColors > 0 && (
              <span className="text-small text-muted-foreground">+{extraColors}</span>
            )}
          </div>
        )}

        <div className="mt-auto pt-1.5">
          <Price value={product.sellPrice} regularPrice={product.regularPrice} showBadge={false} />
        </div>
      </div>
    </Link>
  )
}
