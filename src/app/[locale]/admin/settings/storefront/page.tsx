import { setRequestLocale } from "next-intl/server"

import { getPopularProducts } from "@/db/queries/products"
import { getShopSettings, resolvedBrandName } from "@/db/queries/settings"
import { BrandSettings } from "@/components/settings/brand-settings"
import { HeroSettings } from "@/components/settings/hero-settings"
import { PopularSettings } from "@/components/settings/popular-settings"
import { ShopContactsSettings } from "@/components/settings/workflow-settings"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { resolveShopTheme } from "@/lib/themes"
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
      <BrandSettings settings={settings} />
      <HeroSettings settings={settings} />
      <PopularSettings initial={popular} />
      <ShopContactsSettings settings={settings} />
    </>
  )
}
