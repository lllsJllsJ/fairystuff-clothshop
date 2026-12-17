"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import { useLocale, useTranslations } from "next-intl"
import { Globe, Menu, ShoppingBag, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import type { Locale } from "@/i18n/request"
import { Button } from "@/components/ui/button"
import { useCart } from "@/components/cart/cart-provider"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

const NAV_LINKS = [
  { href: "/", labelKey: "nav.home" },
  { href: "/shop", labelKey: "nav.shop" },
  { href: "/about", labelKey: "nav.about" },
  { href: "/track", labelKey: "nav.track" },
] as const

/**
 * Storefront header, themed by `<html data-theme>`:
 *   - pastel:  a frosted-glass pill floating below the top edge, pill-shaped
 *              active link, pink bag button.
 *   - atelier: a full-width translucent cream bar with a hairline, serif
 *              wordmark, underlined active link, ink bag button.
 *
 * No account menu here — the storefront has no customer accounts (guest
 * checkout; see CLAUDE.md).
 *
 * `brandName`/`logoUrl` come from the server parent (ShopLayout), which
 * reads `shop_settings` — a client component can't call the DB-backed
 * `getShopSettings()` itself. `logoUrl` is optional: an unconfigured shop
 * shows a small brand mark instead of an empty image slot.
 */
export function SiteHeader({
  brandName,
  logoUrl,
}: {
  brandName: string
  logoUrl?: string | null
}) {
  const t = useTranslations()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { count } = useCart()

  return (
    <header className="sticky top-0 z-[var(--z-fixed)] pastel:px-3 pastel:pt-3 sm:pastel:px-5 atelier:border-b atelier:border-[var(--header-border)] atelier:bg-[var(--header-bg)] atelier:backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8 pastel:max-w-[1400px] pastel:rounded-full pastel:border pastel:border-[var(--header-border)] pastel:bg-[var(--header-bg)] pastel:pr-2 pastel:pl-3 pastel:shadow-[var(--shadow-raised-sm)] pastel:backdrop-blur-xl pastel:backdrop-saturate-150 sm:pastel:pl-4 lg:atelier:h-[72px]">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {logoUrl ? (
            <Image src={logoUrl} alt="" width={32} height={32} className="size-8 rounded-lg object-contain" />
          ) : (
            <span
              aria-hidden
              className="flex size-8 items-center justify-center rounded-xl text-white atelier:hidden"
              style={{ backgroundImage: "var(--hero-accent)" }}
            >
              <Sparkles className="size-4" />
            </span>
          )}
          <span className="font-display text-[22px] leading-none atelier:text-[27px]">{brandName}</span>
        </Link>

        <nav aria-label={t("nav.mainNavigation")} className="ml-2 hidden items-center gap-1 md:flex lg:ml-6">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "pastel:bg-primary-soft pastel:text-primary-deep atelier:text-foreground atelier:after:absolute atelier:after:inset-x-4 atelier:after:bottom-1 atelier:after:h-[1.5px] atelier:after:rounded-full atelier:after:bg-primary"
                    : "text-muted-foreground hover:text-foreground pastel:hover:bg-accent"
                )}
              >
                {t(link.labelKey)}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <HeaderLocaleToggle />
          <Link
            href="/cart"
            aria-label={t("nav.cart")}
            className="relative inline-flex h-11 items-center gap-2 rounded-full px-3.5 text-[15px] font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-4 pastel:bg-primary pastel:text-primary-foreground pastel:hover:bg-primary-hover atelier:bg-foreground atelier:text-background atelier:hover:bg-foreground/85"
          >
            <ShoppingBag className="size-[18px]" aria-hidden />
            <span className="hidden sm:inline">{t("nav.cart")}</span>
            {count > 0 && (
              <span className="flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] leading-5 font-bold pastel:bg-white pastel:text-primary-deep atelier:bg-primary atelier:text-primary-foreground">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("nav.menu")}
            onClick={() => setOpen(true)}
            className="md:hidden"
          >
            <Menu />
          </Button>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex flex-col bg-background">
          <SheetHeader>
            <SheetTitle className="font-display text-h4">{brandName}</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-1 flex-col gap-1 px-3">
            {NAV_LINKS.map((link) => (
              <SheetClose key={link.href} render={<Link href={link.href} />}>
                <span
                  className={cn(
                    "flex min-h-12 items-center rounded-full px-4 text-link text-foreground hover:bg-muted",
                    pathname === link.href && "bg-primary-soft font-bold text-primary-deep"
                  )}
                >
                  {t(link.labelKey)}
                </span>
              </SheetClose>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}

function HeaderLocaleToggle() {
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function toggle() {
    const next: Locale = locale === "th" ? "en" : "th"
    startTransition(() => {
      router.replace(pathname, { locale: next })
    })
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      disabled={pending}
      aria-label="Toggle language"
      className="gap-1.5 rounded-full px-3 text-foreground pastel:bg-secondary pastel:text-secondary-foreground atelier:border atelier:border-border"
    >
      <Globe className="size-4" />
      <span className="font-medium">{locale === "th" ? "TH" : "EN"}</span>
    </Button>
  )
}
