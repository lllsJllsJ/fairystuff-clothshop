"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Save } from "lucide-react"

import {
  EDITABLE_TEXT_GROUPS,
  MAX_TEXT_LENGTH,
  TEXT_LOCALES,
  type TextLocale,
  type TextOverrides,
} from "@/lib/editable-text"
import { saveTextOverrides } from "@/app/[locale]/admin/settings/workflow-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/**
 * Edit the storefront copy that is not the brand description. Every field is a
 * TH/EN pair; blank = the built-in text, which is shown as the placeholder so
 * the owner can see what they are replacing.
 */
export function TextSettings({
  initial,
  defaults,
}: {
  initial: TextOverrides
  defaults: Record<TextLocale, Record<string, string>>
}) {
  const t = useTranslations("settings")
  const [values, setValues] = useState<TextOverrides>(initial)
  const [saving, setSaving] = useState(false)

  function setValue(locale: TextLocale, key: string, value: string) {
    setValues((prev) => ({ ...prev, [locale]: { ...prev[locale], [key]: value } }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const result = await saveTextOverrides(values)
      if (!result.ok) toast.error(t("saveFailed"))
      else {
        toast.success(t("saved"))
        window.location.reload()
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="surface p-5">
      <h2 className="text-subtitle font-bold">{t("textTitle")}</h2>
      <p className="mt-1 text-small text-muted-foreground">{t("textHint")}</p>

      <div className="mt-5 space-y-7">
        {EDITABLE_TEXT_GROUPS.map((group) => (
          <fieldset key={group.titleKey} className="space-y-4">
            <legend className="text-body font-bold">{t(group.titleKey)}</legend>
            {group.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label>{t(field.labelKey)}</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {TEXT_LOCALES.map((locale) => {
                    const common = {
                      value: values[locale][field.key] ?? "",
                      onChange: (
                        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
                      ) => setValue(locale, field.key, e.target.value),
                      placeholder: defaults[locale][field.key] ?? "",
                      maxLength: MAX_TEXT_LENGTH,
                      "aria-label": `${t(field.labelKey)} (${locale.toUpperCase()})`,
                      lang: locale,
                    }
                    return field.multiline ? (
                      <Textarea key={locale} rows={3} {...common} />
                    ) : (
                      <Input key={locale} {...common} />
                    )
                  })}
                </div>
              </div>
            ))}
          </fieldset>
        ))}
      </div>

      <Button className="mt-5" onClick={handleSave} disabled={saving}>
        <Save />
        {t("save")}
      </Button>
    </section>
  )
}
