import Image from "next/image"
import { Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { logoArtwork, type LogoStyle } from "@/lib/logos"

type Placement = "header" | "footer"

/** Rendered height of each artwork per placement; width follows the file's aspect. */
const ARTWORK_HEIGHT: Record<Exclude<LogoStyle, "mark">, Record<Placement, string>> = {
  crown: { header: "h-14", footer: "h-16 sm:h-20" },
  castle: { header: "h-[58px]", footer: "h-24 sm:h-28" },
}

interface BrandLogoProps {
  style: LogoStyle
  brandName: string
  /** The owner's uploaded logo, used only by the `mark` style. */
  logoUrl?: string | null
  placement: Placement
}

/**
 * The storefront's logo, in the header and the footer (Admin -> Settings ->
 * Storefront -> Logo, see src/lib/logos.ts).
 *
 * `mark` keeps the original look: a small mark (the uploaded logo, else a
 * sparkle tile) beside the shop name in the theme's display font. The
 * artwork styles already spell the name, so they replace BOTH, and the name
 * becomes the image's alt text (it is the parent link's accessible name).
 *
 * The artworks are static files in public/, so they are `unoptimized`: the
 * custom next/image loader (src/lib/image-loader.ts) only knows the R2
 * rendition widths and would rewrite these URLs to files that don't exist.
 * On the atelier theme's dark footer the pink artwork sits on a light chip.
 */
export function BrandLogo({ style, brandName, logoUrl, placement }: BrandLogoProps) {
  const artwork = logoArtwork(style)

  if (artwork && style !== "mark") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0",
          placement === "footer" && "atelier:rounded-2xl atelier:bg-card atelier:p-3"
        )}
      >
        <Image
          src={artwork.src}
          alt={brandName}
          width={artwork.width}
          height={artwork.height}
          unoptimized
          priority={placement === "header"}
          className={cn("w-auto", ARTWORK_HEIGHT[style][placement])}
        />
      </span>
    )
  }

  const header = placement === "header"
  return (
    <>
      {logoUrl ? (
        header ? (
          <Image src={logoUrl} alt="" width={32} height={32} className="size-8 rounded-lg object-contain" />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-xl bg-card">
            <Image src={logoUrl} alt="" width={28} height={28} className="size-7 object-contain" />
          </span>
        )
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex items-center justify-center text-white atelier:hidden",
            header ? "size-8 rounded-xl" : "size-10 rounded-xl"
          )}
          style={{ backgroundImage: "var(--hero-accent)" }}
        >
          <Sparkles className={header ? "size-4" : "size-5"} />
        </span>
      )}
      <span
        className={cn(
          "font-display leading-none",
          header ? "text-[22px] atelier:text-[27px]" : "text-[26px] atelier:text-[34px]"
        )}
      >
        {brandName}
      </span>
    </>
  )
}
