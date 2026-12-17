import Image from "next/image"
import { getTranslations } from "next-intl/server"
import { ArrowUp, Sparkles } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { getShopSettings, resolvedBrandDescription, resolvedBrandName } from "@/db/queries/settings"
import { ContactBand } from "@/components/shop/contact-cta"

type FooterHref = string | { pathname: string; query: Record<string, string> }

/**
 * The close of every storefront page: the contact band (its own rounded
 * panel — the only place the channel logos appear), then the footer proper
 * on the theme's --footer-* tokens (light blush in pastel, plum ink in
 * atelier): brand + tagline, Shop / Help links, and the copyright bar.
 */
export async function SiteFooter({ locale }: { locale: string }) {
  const [t, settings] = await Promise.all([getTranslations(), getShopSettings()])
  const brandName = resolvedBrandName(settings)
  const tagline = resolvedBrandDescription(settings, locale)
  const year = new Date().getFullYear()

  const shopLinks: { href: FooterHref; label: string }[] = [
    { href: "/shop", label: t("shop.allProducts") },
    { href: { pathname: "/shop", query: { audience: "adult" } }, label: t("shop.audienceAdult") },
    { href: { pathname: "/shop", query: { audience: "kids" } }, label: t("shop.audienceKids") },
    { href: { pathname: "/shop", query: { kind: "sets" } }, label: t("shop.setsOnly") },
  ]
  const helpLinks: { href: FooterHref; label: string }[] = [
    { href: "/track", label: t("nav.track") },
    { href: "/about", label: t("nav.about") },
    { href: "/cart", label: t("nav.cart") },
  ]

  return (
    <footer>
      <ContactBand settings={settings} locale={locale} />

      <div className="mt-16 lg:mt-24" style={{ background: "var(--footer-bg)", color: "var(--footer-foreground)" }}>
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-12 lg:px-8">
          <div className="col-span-2 flex flex-col items-start gap-3 lg:col-span-1">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              {settings.logoUrl ? (
                <span className="flex size-10 items-center justify-center rounded-xl bg-card">
                  <Image src={settings.logoUrl} alt="" width={28} height={28} className="size-7 object-contain" />
                </span>
              ) : (
                <span
                  aria-hidden
                  className="flex size-10 items-center justify-center rounded-xl text-white atelier:hidden"
                  style={{ backgroundImage: "var(--hero-accent)" }}
                >
                  <Sparkles className="size-5" />
                </span>
              )}
              <span className="font-display text-[26px] leading-none atelier:text-[34px]">{brandName}</span>
            </Link>
            <p className="max-w-xs text-body" style={{ color: "var(--footer-muted)" }}>
              {tagline}
            </p>
          </div>

          <FooterColumn title={t("footer.shopHeading")} links={shopLinks} />
          <FooterColumn title={t("footer.helpHeading")} links={helpLinks} />
        </div>

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-t py-5 text-small pastel:border-dashed"
            style={{ borderColor: "var(--footer-rule)", color: "var(--footer-muted)" }}
          >
            <span>{t("footer.rights", { year, brand: brandName })}</span>
            <a
              href="#"
              className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              {t("footer.backToTop")}
              <ArrowUp className="size-3.5" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { href: FooterHref; label: string }[] }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3">
      <p className="font-display text-[17px] atelier:font-sans atelier:text-[12px] atelier:font-semibold atelier:tracking-[0.14em] atelier:uppercase atelier:text-[var(--footer-muted)]">
        {title}
      </p>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="text-body underline-offset-4 opacity-85 transition-opacity hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
