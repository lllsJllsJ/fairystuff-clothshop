import Image from "next/image"
import { getTranslations } from "next-intl/server"
import { ArrowRight, MessageCircleHeart, PackageSearch, Ruler } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"

/**
 * Home-page brand block: one soft panel (the theme's --surface-tint) with an
 * owner hero photo — or, with none, a soft tile-tint gradient — beside the
 * story teaser and three short "why shop here" points. Every point describes
 * something the shop really does (chat-confirmed preorder, adult + kids
 * sizing, code-based tracking) — keep them true if the flows change.
 */
export async function StorySection({
  brandName,
  tagline,
  imageUrl,
  locale,
}: {
  locale: string
  brandName: string
  tagline: string
  /** A hero photo URL (heroImageUrl()), or null for the soft gradient. */
  imageUrl: string | null
}) {
  const t = await getTranslations("home")
  const values = [
    { icon: MessageCircleHeart, tile: "--tile-1", title: t("valuePreorderTitle"), body: t("valuePreorderBody") },
    { icon: Ruler, tile: "--tile-3", title: t("valueSizesTitle"), body: t("valueSizesBody") },
    { icon: PackageSearch, tile: "--tile-2", title: t("valueTrackTitle"), body: t("valueTrackBody") },
  ] as const

  return (
    <section aria-labelledby="story-heading">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="grid overflow-hidden rounded-[var(--r-4xl)] bg-surface-tint lg:grid-cols-2 pastel:gap-8 pastel:p-3 sm:pastel:p-5 lg:pastel:p-8">
          <div className="relative min-h-72 overflow-hidden sm:min-h-96 pastel:rounded-[var(--r-3xl)]">
            {imageUrl ? (
              <Image src={imageUrl} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
            ) : (
              <div
                aria-hidden
                className="flex h-full items-center justify-center"
                style={{ background: "linear-gradient(160deg, var(--tile-1), var(--tile-2) 55%, var(--tile-3))" }}
              >
                <span className="font-display text-h2 text-foreground/80">{brandName}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-start justify-center gap-5 px-5 py-8 sm:px-8 lg:py-12 atelier:lg:px-16">
            <p className={`eyebrow ${locale === "th" ? "" : "tracking-[0.14em] uppercase"} pastel:rounded-full pastel:bg-card pastel:px-3.5 pastel:py-1.5 atelier:before:h-px atelier:before:w-7 atelier:before:bg-current`}>
              {t("storyTitle")}
            </p>
            <h2 id="story-heading" className="text-[30px] leading-tight sm:text-[40px] atelier:text-[38px] atelier:sm:text-[50px] atelier:leading-[1.05]">
              {tagline}
            </h2>
            <p className="max-w-lg text-subtitle text-muted-foreground">{t("storySubtitle")}</p>

            <ul className="grid w-full gap-3 pt-2 sm:grid-cols-3">
              {values.map((value) => {
                const Icon = value.icon
                return (
                  <li key={value.title} className="rounded-[var(--r-2xl)] bg-card/80 p-4">
                    <span
                      aria-hidden
                      className="mb-3 flex size-10 items-center justify-center rounded-[var(--r-lg)]"
                      style={{ background: `var(${value.tile})`, color: `var(${value.tile}-foreground)` }}
                    >
                      <Icon className="size-5" />
                    </span>
                    <h3 className="font-sans text-body font-bold tracking-normal">{value.title}</h3>
                    <p className="mt-0.5 text-small text-muted-foreground">{value.body}</p>
                  </li>
                )
              })}
            </ul>

            <Button
              nativeButton={false}
              render={<Link href="/about" />}
              variant="outline"
              className="mt-1 atelier:border-foreground atelier:bg-transparent"
            >
              {t("storyCta")}
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
