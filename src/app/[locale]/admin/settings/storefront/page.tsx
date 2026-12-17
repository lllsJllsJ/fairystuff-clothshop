import { setRequestLocale } from "next-intl/server"

import { getPopularProducts } from "@/db/queries/products"
import { getShopSettings, resolvedBrandName } from "@/db/queries/settings"
import { BrandSettings } from "@/components/settings/brand-settings"
import { HeroSettings } from "@/components/settings/hero-settings"
import { PopularSettings } from "@/components/settings/popular-settings"
import { ShopContactsSettings } from "@/components/settings/workflow-settings"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { LogoSettings } from "@/components/settings/logo-settings"
import { resolveShopTheme } from "@/lib/themes"
import { resolveLogoStyle } from "@/lib/logos"
import { titleMetadata } from "@/lib/page-metadata"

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
      <PopularSettings initial={popular} />
      <ShopContactsSettings settings={settings} />
    </>
  )
}
