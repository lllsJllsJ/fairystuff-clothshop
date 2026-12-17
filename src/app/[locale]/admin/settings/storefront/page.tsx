import { setRequestLocale } from "next-intl/server"

import { getPopularProducts } from "@/db/queries/products"
import { getShopSettings, resolvedBrandName } from "@/db/queries/settings"
import { BrandSettings } from "@/components/settings/brand-settings"
import { HeroSettings } from "@/components/settings/hero-settings"
import { PopularSettings } from "@/components/settings/popular-settings"
import { ShopContactsSettings } from "@/components/settings/workflow-settings"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { LogoSettings } from "@/components/settings/logo-settings"
import { TextSettings } from "@/components/settings/text-settings"
import { EDITABLE_TEXT_KEYS, sanitizeTextOverrides, type TextLocale } from "@/lib/editable-text"
import th from "@/messages/th.json"
import en from "@/messages/en.json"
import { resolveShopTheme } from "@/lib/themes"
import { resolveLogoStyle } from "@/lib/logos"
import { titleMetadata } from "@/lib/page-metadata"

/** The built-in copy for each editable key — shown as the field placeholder. */
function builtInText(messages: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of EDITABLE_TEXT_KEYS) {
    const [ns, name] = key.split(".")
    const value = (messages[ns] as Record<string, unknown> | undefined)?.[name]
    if (typeof value === "string") out[key] = value
  }
  return out
}
const DEFAULT_TEXT: Record<TextLocale, Record<string, string>> = {
  th: builtInText(th),
  en: builtInText(en),
}

export const generateMetadata = titleMetadata(["settings.title", "settings.navStorefront"])

export default async function StorefrontSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const [settings, popular] = await Promise.all([getShopSettings(), getPopularProducts()])

  return (
    <>
      <ThemeSettings current={resolveShopTheme(settings.theme)} brandName={resolvedBrandName(settings)} />
      <LogoSettings
        current={resolveLogoStyle(settings.logoStyle)}
        brandName={resolvedBrandName(settings)}
        logoUrl={settings.logoUrl}
      />
      <BrandSettings settings={settings} />
      <HeroSettings settings={settings} />
      <TextSettings initial={sanitizeTextOverrides(settings.textOverrides)} defaults={DEFAULT_TEXT} />
      <PopularSettings initial={popular} />
      <ShopContactsSettings settings={settings} />
    </>
  )
}
