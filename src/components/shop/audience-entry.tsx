import { useTranslations } from "next-intl"
import { ArrowRight, Baby, Layers, Shirt } from "lucide-react"

import { Link } from "@/i18n/navigation"

/**
 * Homepage "who are you shopping for?" entry — three soft tiles (the active
 * theme's --tile-1/2/3 tints) linking straight into the filtered catalogue.
 * Static links, no data: it never depends on the database, so it renders
 * even in a database-less prerender.
 */
export function AudienceEntry() {
  const t = useTranslations("home")

  const tiles = [
    {
      href: { pathname: "/shop", query: { audience: "adult" } },
      title: t("entryAdultTitle"),
      body: t("entryAdultBody"),
      icon: Shirt,
      tile: "--tile-1",
    },
    {
      href: { pathname: "/shop", query: { audience: "kids" } },
      title: t("entryKidsTitle"),
      body: t("entryKidsBody"),
      icon: Baby,
      tile: "--tile-2",
    },
    {
      href: { pathname: "/shop", query: { kind: "sets" } },
      title: t("entrySetsTitle"),
      body: t("entrySetsBody"),
      icon: Layers,
      tile: "--tile-3",
    },
  ] as const

  return (
    <section aria-labelledby="audience-entry-heading">
      <div className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <h2 id="audience-entry-heading" className="sr-only">
          {t("entryHeading")}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
          {tiles.map((tile, index) => (
            <Link
              key={tile.title}
              href={tile.href}
              className={
                "group relative flex min-h-40 flex-col justify-between gap-6 overflow-hidden rounded-[var(--radius-promo)] p-5 outline-none transition-transform duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring/60 sm:min-h-52 sm:p-7" +
                (index === 2 ? " col-span-2 sm:col-span-1" : "")
              }
              style={{ background: `var(${tile.tile})`, color: `var(${tile.tile}-foreground)` }}
            >
              <span
                aria-hidden
                className="absolute -right-6 -bottom-6 flex size-32 items-center justify-center rounded-full bg-card/70 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110 sm:size-40"
              >
                <tile.icon className="size-12 -translate-x-2 -translate-y-2 opacity-70 sm:size-14" />
              </span>
              <span className="relative">
                <span className="block font-display text-h4 sm:text-[28px] sm:leading-tight">{tile.title}</span>
                <span className="mt-1 block text-small opacity-80">{tile.body}</span>
              </span>
              <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-card px-4 py-2 text-small font-bold text-foreground shadow-[var(--shadow-raised-xs)]">
                {t("entryCta")}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
