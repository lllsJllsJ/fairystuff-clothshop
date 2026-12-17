import { useTranslations } from "next-intl"
import { ArrowRight, Sparkles } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { HeroCarousel } from "@/components/shop/hero-carousel"

/**
 * Home hero, themed by `<html data-theme>`:
 *   - pastel:  a rounded gradient panel (pink / lilac / mint) inset from the
 *              page edge; the owner's photos sit in a slightly tilted white
 *              frame with a "new" sticker and sparkles.
 *   - atelier: full-bleed cream; big serif headline on the left and the
 *              photos in an arch-topped frame on the right.
 *
 * Photos are the owner's hero images (Admin -> Settings, up to 3, as a
 * crossfading HeroCarousel). With none configured, the frame shows a soft
 * theme-coloured shape instead of an empty box.
 *
 * `brandName` comes from the parent page, which already reads
 * `shop_settings` for `generateMetadata`. The one line under the headline is
 * `home.heroSubtitle` — deliberately NOT the brand description, which is
 * shown further down (story section, footer) and would otherwise repeat it.
 */
export function Hero({
  brandName,
  images,
}: {
  brandName: string
  /** Public same-origin URLs (heroImageUrl()), in display order. */
  images: string[]
}) {
  const t = useTranslations()

  return (
    <section aria-labelledby="hero-heading" className="pastel:px-3 pastel:pt-4 sm:pastel:px-5">
      <div
        className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 overflow-hidden px-5 py-12 sm:px-8 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-12 lg:py-20 pastel:max-w-[1400px] pastel:rounded-[var(--r-4xl)] atelier:lg:px-8"
        style={{ background: "var(--hero-bg)" }}
      >
        <Sparkle className="top-10 left-[46%] size-6" />
        <Sparkle className="bottom-12 left-[6%] size-4" />
        <Sparkle className="right-[42%] bottom-16 size-3.5" />

        <div className="relative z-[var(--z-raised)] flex flex-col items-start gap-5">
          <span className="eyebrow pastel:rounded-full pastel:bg-card pastel:px-3.5 pastel:py-1.5 pastel:shadow-[var(--shadow-raised-xs)] atelier:tracking-[0.14em] atelier:uppercase atelier:before:h-px atelier:before:w-7 atelier:before:bg-current">
            <Sparkles className="size-3.5 atelier:hidden" aria-hidden />
            {brandName}
          </span>
          <h1
            id="hero-heading"
            className="text-balance text-[40px] leading-[1.15] sm:text-[52px] lg:text-[64px] atelier:text-[46px] atelier:leading-[1.05] atelier:sm:text-[60px] atelier:lg:text-[76px]"
          >
            {t("home.heroTitle")}
          </h1>
          <p className="max-w-md text-subtitle text-foreground/85">{t("home.heroSubtitle")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button size="lg" nativeButton={false} render={<Link href="/shop" />}>
              {t("home.heroCta")}
              <ArrowRight />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/about" />}
              className="pastel:border-transparent atelier:border-foreground atelier:bg-transparent"
            >
              {t("home.heroSecondaryCta")}
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[400px] lg:mr-4 lg:max-w-[440px]">
          {images.length ? (
            <div className="relative overflow-hidden pastel:-rotate-3 pastel:rounded-[var(--r-3xl)] pastel:border-[6px] pastel:border-card pastel:bg-card pastel:shadow-[var(--shadow-raised-lg)] atelier:overflow-hidden atelier:rounded-t-full atelier:rounded-b-[var(--r-3xl)] atelier:shadow-[var(--shadow-raised-lg)]">
              <HeroCarousel images={images} />
            </div>
          ) : (
            <div
              aria-hidden
              className="aspect-[4/5] w-full pastel:-rotate-3 pastel:rounded-[var(--r-3xl)] pastel:border-[6px] pastel:border-card atelier:rounded-t-full atelier:rounded-b-[var(--r-3xl)]"
              style={{ background: "linear-gradient(160deg, var(--tile-1), var(--tile-2) 55%, var(--tile-3))" }}
            />
          )}
          <span
            aria-hidden
            className="absolute -top-3 right-6 rotate-6 rounded-full bg-[var(--butter)] px-4 py-2 font-display text-[15px] text-[var(--butter-foreground)] shadow-[var(--shadow-raised-sm)] atelier:hidden"
          >
            {t("shop.newBadge")} ✿
          </span>
        </div>
      </div>
    </section>
  )
}

/** Decorative pastel sparkle; hidden in the atelier theme. */
function Sparkle({ className }: { className: string }) {
  return (
    <Sparkles
      aria-hidden
      className={`pointer-events-none absolute text-white drop-shadow-[0_0_10px_rgb(207_58_116/0.5)] atelier:hidden ${className}`}
    />
  )
}
