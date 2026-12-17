"use client"

import { useTranslations } from "next-intl"
import { Shirt } from "lucide-react"

import type { Session } from "next-auth"
import { Link, usePathname } from "@/i18n/navigation"
import { NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items"
import { LocaleToggle } from "@/components/layout/locale-toggle"
import { UserMenu } from "@/components/layout/user-menu"

export function Header({ user }: { user: Session["user"] }) {
  const t = useTranslations()
  const pathname = usePathname()

  const current = NAV_ITEMS.find(
    (item) => isNavItemActive(item.href, pathname)
  )
  const title = current ? t(`nav.${current.labelKey}`) : t("app.name")

  return (
    <header className="sticky top-0 z-[var(--z-fixed)] flex h-16 items-center gap-2 border-b border-border bg-[var(--header-bg)] px-4 backdrop-blur-md md:px-6">
      <Link href="/admin" className="flex size-11 items-center justify-center gap-2 md:hidden">
        <div className="flex size-8 items-center justify-center rounded-lg text-white" style={{ backgroundImage: "var(--hero-accent)" }}>
          <Shirt className="size-4" />
        </div>
      </Link>

      <h1 className="text-h4 text-foreground atelier:text-h3">{title}</h1>

      <div className="ml-auto flex items-center gap-1">
        <LocaleToggle />
        <UserMenu user={user} />
      </div>
    </header>
  )
}
