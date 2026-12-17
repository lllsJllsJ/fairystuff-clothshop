"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Check, Save } from "lucide-react"

import { cn } from "@/lib/utils"
import { SHOP_THEMES, type ShopTheme } from "@/lib/themes"
import { saveShopTheme } from "@/app/[locale]/admin/settings/workflow-actions"
import { Button } from "@/components/ui/button"

const THEME_COPY: Record<ShopTheme, { label: string; body: string }> = {
  pastel: { label: "themePastel", body: "themePastelBody" },
  atelier: { label: "themeAtelier", body: "themeAtelierBody" },
}

interface ThemeSettingsProps {
  current: ShopTheme
  /** The shop's display name, shown in each preview's mini header. */
  brandName: string
}

/**
 * Settings -> Storefront -> Theme. Each option is a live miniature of the
 * storefront rendered inside its own `data-theme` wrapper, so it is drawn by
 * that theme's real tokens (colours, fonts, radii) rather than a screenshot
 * that would drift. Picking is local until Save; saving revalidates every
 * page (see saveShopTheme), then refreshes this one so the admin re-skins.
 */
export function ThemeSettings({ current, brandName }: ThemeSettingsProps) {
  const t = useTranslations("settings")
  const router = useRouter()
  const [selected, setSelected] = useState<ShopTheme>(current)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      const result = await saveShopTheme(selected)
      if (!result.ok) {
        toast.error(t("saveFailed"))
        return
      }
      toast.success(t("saved"))
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="surface p-5">
      <h2 className="text-subtitle font-bold">{t("theme")}</h2>
      <p className="mt-1 text-small text-muted-foreground">{t("themeHint")}</p>

      <div role="radiogroup" aria-label={t("theme")} className="mt-4 grid gap-4 sm:grid-cols-2">
        {SHOP_THEMES.map((theme) => {
          const active = selected === theme
          return (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(theme)}
              className={cn(
                "group flex flex-col gap-3 rounded-2xl border-2 p-2 text-left transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "border-primary shadow-[var(--shadow-raised-sm)]" : "border-border hover:border-ring"
              )}
            >
              <ThemePreview theme={theme} brandName={brandName} title={t("themePreviewTitle")} cta={t("themePreviewCta")} />
              <span className="flex items-start justify-between gap-3 px-2 pb-1">
                <span>
                  <span className="block text-body font-bold">{t(THEME_COPY[theme].label)}</span>
                  <span className="block text-small text-muted-foreground">{t(THEME_COPY[theme].body)}</span>
                </span>
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    active ? "border-primary bg-primary text-primary-foreground" : "border-input"
                  )}
                >
                  {active && <Check className="size-3.5" />}
                </span>
              </span>
              {current === theme && (
                <span className="mx-2 mb-1 self-start rounded-full bg-muted px-2.5 py-0.5 text-small text-muted-foreground">
                  {t("themeCurrent")}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <Button className="mt-4" onClick={handleSave} disabled={saving || selected === current}>
        <Save />
        {t("save")}
      </Button>
    </section>
  )
}

/**
 * A tiny storefront: header, headline, button, and three product swatches.
 * Uses only theme tokens (never the `pastel:`/`atelier:` variants, which
 * match the PAGE's theme, not this wrapper's), so it always shows `theme`.
 */
interface ThemePreviewProps {
  theme: ShopTheme
  brandName: string
  title: string
  cta: string
}

function ThemePreview({ theme, brandName, title, cta }: ThemePreviewProps) {
  return (
    <span
      data-theme={theme}
      aria-hidden
      className="pointer-events-none block overflow-hidden rounded-xl border border-border bg-background p-4 text-foreground"
      style={{ backgroundImage: "var(--hero-bg)" }}
    >
      <span className="flex items-center justify-between">
        <span className="truncate font-display text-body">{brandName}</span>
        <span className="h-5 w-12 rounded-full bg-primary" />
      </span>
      <span className="mt-4 block font-display text-h4 leading-tight">{title}</span>
      <span className="mt-2 inline-flex h-7 items-center rounded-full bg-primary px-3 text-small text-primary-foreground">
        {cta}
      </span>
      <span className="mt-4 grid grid-cols-3 gap-2">
        {(["--tile-1", "--tile-2", "--tile-3"] as const).map((tile) => (
          <span
            key={tile}
            className="block aspect-[4/5] border border-border"
            style={{ background: `var(${tile})`, borderRadius: "var(--card-radius)" }}
          />
        ))}
      </span>
    </span>
  )
}
