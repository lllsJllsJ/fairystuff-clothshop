import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { routing } from "@/i18n/routing"
import { ABOUT_STORY_EN, ABOUT_STORY_TH } from "@/lib/brand"
import { getShopSettings, resolvedBrandDescription, resolvedBrandName } from "@/db/queries/settings"
import { prerenderLocaleParams } from "@/lib/static-params"

export const revalidate = 300

// Empty when the database is unreachable at build time — see lib/static-params.ts.
export const generateStaticParams = prerenderLocaleParams

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const [t, settings] = await Promise.all([getTranslations({ locale }), getShopSettings()])
  return {
    title: t("nav.about"),
    description: resolvedBrandDescription(settings, locale),
    alternates: {
      languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/about`])),
    },
  }
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const [t, settings] = await Promise.all([getTranslations(), getShopSettings()])

  const tagline = resolvedBrandDescription(settings, locale)
  const story = locale === "th" ? ABOUT_STORY_TH : ABOUT_STORY_EN

  return (
    <>
      <section className="pastel:px-3 pastel:pt-4 sm:pastel:px-5">
        <div
          className="mx-auto max-w-[1440px] px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8 pastel:max-w-[1400px] pastel:rounded-[var(--r-4xl)] atelier:border-b atelier:border-border"
          style={{ background: "var(--hero-bg)" }}
        >
          <p className="eyebrow">{resolvedBrandName(settings)}</p>
          <h1 className="mt-3 text-[40px] leading-tight sm:text-[56px] atelier:sm:text-[68px]">{t("nav.about")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-subtitle text-muted-foreground">{tagline}</p>
        </div>
      </section>

      <article className="mx-auto max-w-[720px] px-4 pt-14 sm:px-6 lg:px-8">
        <p className="whitespace-pre-line text-subtitle leading-relaxed text-foreground">{story}</p>
      </article>
    </>
  )
}
