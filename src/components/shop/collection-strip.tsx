import { useLocale, useTranslations } from "next-intl"
import { ArrowRight } from "lucide-react"

import { Link } from "@/i18n/navigation"
import type { PublicCharacterFacet } from "@/db/queries/storefront"
import { SectionHeading } from "@/components/shop/section-heading"

const TILES = ["--tile-1", "--tile-2", "--tile-3"] as const

/** One soft tile per character (collection), cycling the theme's tile tints. */
export function CollectionStrip({ characters }: { characters: PublicCharacterFacet[] }) {
  const t = useTranslations()
  const locale = useLocale()

  if (characters.length === 0) return null

  return (
    <section aria-labelledby="collections-heading">
      <div className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <SectionHeading
          id="collections-heading"
          title={t("shop.collections")}
          subtitle={t("home.collectionsSubtitle")}
          action={{ href: "/shop", label: t("shop.allProducts"), hideOnMobile: true }}
        />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {characters.map((character, index) => {
            const tile = TILES[index % TILES.length]
            return (
              <Link
                key={character.id}
                href={{ pathname: "/shop", query: { character: character.slug } }}
                className="group flex min-h-32 flex-col justify-between gap-6 rounded-[var(--r-3xl)] p-5 outline-none transition-transform duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/60 sm:p-6"
                style={{ background: `var(${tile})`, color: `var(${tile}-foreground)` }}
              >
                <span className="font-display text-h4 leading-tight">
                  {locale === "en" ? (character.nameEn ?? character.name) : character.name}
                </span>
                <span className="flex items-center justify-between text-small font-bold">
                  <span className="rounded-full bg-card/80 px-2.5 py-0.5">{character.count}</span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
