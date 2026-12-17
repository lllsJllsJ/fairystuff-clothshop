"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Save, Sparkles } from "lucide-react"

import { LOGO_STYLES, logoArtwork, type LogoStyle } from "@/lib/logos"
import { saveLogoStyle } from "@/app/[locale]/admin/settings/workflow-actions"
import { Button } from "@/components/ui/button"
import { ChoiceCard } from "@/components/settings/choice-card"

const LOGO_COPY: Record<LogoStyle, { label: string; body: string }> = {
  mark: { label: "logoMark", body: "logoMarkBody" },
  crown: { label: "logoCrown", body: "logoCrownBody" },
  castle: { label: "logoCastle", body: "logoCastleBody" },
}

interface LogoSettingsProps {
  current: LogoStyle
  brandName: string
  /** The uploaded logo (Brand section), shown in the `mark` preview. */
  logoUrl: string | null
}

/**
 * Settings -> Storefront -> Logo: the small mark + text name, or one of the
 * ready-made artworks (src/lib/logos.ts). Picking is local until Save;
 * saving revalidates every page (the logo is in the shop layout), then
 * refreshes this one.
 */
export function LogoSettings({ current, brandName, logoUrl }: LogoSettingsProps) {
  const t = useTranslations("settings")
  const router = useRouter()
  const [selected, setSelected] = useState<LogoStyle>(current)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    try {
      const result = await saveLogoStyle(selected)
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
      <h2 className="text-subtitle font-bold">{t("logo")}</h2>
      <p className="mt-1 text-small text-muted-foreground">{t("logoHint")}</p>

      <div role="radiogroup" aria-label={t("logo")} className="mt-4 grid gap-4 sm:grid-cols-3">
        {LOGO_STYLES.map((style) => (
          <ChoiceCard
            key={style}
            active={selected === style}
            onSelect={() => setSelected(style)}
            preview={<LogoPreview style={style} brandName={brandName} logoUrl={logoUrl} />}
            label={t(LOGO_COPY[style].label)}
            body={t(LOGO_COPY[style].body)}
            currentLabel={current === style ? t("themeCurrent") : undefined}
          />
        ))}
      </div>

      <Button className="mt-4" onClick={handleSave} disabled={saving || selected === current}>
        <Save />
        {t("save")}
      </Button>
    </section>
  )
}

interface LogoPreviewProps {
  style: LogoStyle
  brandName: string
  logoUrl: string | null
}

function LogoPreview({ style, brandName, logoUrl }: LogoPreviewProps) {
  const artwork = logoArtwork(style)
  return (
    <span
      aria-hidden
      className="pointer-events-none flex h-32 items-center justify-center overflow-hidden rounded-xl border border-border bg-background p-4"
      style={{ backgroundImage: "var(--hero-bg)" }}
    >
      {artwork ? (
        <Image
          src={artwork.src}
          alt=""
          width={artwork.width}
          height={artwork.height}
          unoptimized
          className="max-h-full w-auto object-contain"
        />
      ) : (
        <span className="flex min-w-0 items-center gap-2.5">
          {logoUrl ? (
            <Image src={logoUrl} alt="" width={32} height={32} className="size-8 shrink-0 rounded-lg object-contain" />
          ) : (
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-xl text-white"
              style={{ backgroundImage: "var(--hero-accent)" }}
            >
              <Sparkles className="size-4" />
            </span>
          )}
          <span className="truncate font-display text-[22px] leading-none">{brandName}</span>
        </span>
      )}
    </span>
  )
}
