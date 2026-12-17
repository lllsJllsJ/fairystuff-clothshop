"use client"

import { useTranslations } from "next-intl"
import { Shirt, Store } from "lucide-react"

import { cn } from "@/lib/utils"
import { Link, usePathname } from "@/i18n/navigation"
import { NAV_ITEMS, isNavItemActive } from "@/components/layout/nav-items"

/**
 * Admin sidebar — a light rail on the --sidebar-* tokens (white in pastel,
 * cream in atelier) with the active page as a filled pill. Sticky, so the
 * nav stays put on long product/order forms.
 */
export function Sidebar() {
  const t = useTranslations()
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex h-16 items-center gap-3 px-5">
        <div
          className="flex size-9 items-center justify-center rounded-xl text-white"
          style={{ backgroundImage: "var(--hero-accent)" }}
        >
          <Shirt className="size-5" />
        </div>
        <p className="font-display text-h4 leading-none">{t("app.name")}</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = isNavItemActive(item.href, pathname)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-full px-4 py-2.5 text-body font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-5" />
              {t(`nav.${item.labelKey}`)}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-full px-4 py-2.5 text-body font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Store className="size-5" />
          {t("nav.viewShop")}
        </Link>
      </div>
    </aside>
  )
}
