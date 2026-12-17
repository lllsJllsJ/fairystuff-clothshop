/**
 * Owner-editable storefront copy (Admin -> Settings -> Storefront -> Text).
 *
 * The owner can override a WHITELISTED set of message keys per locale; blank
 * means "use the built-in text in src/messages". Overrides are stored in
 * `shop_settings.text_overrides` as `{ th: { "home.heroTitle": "..." }, en: {...} }`
 * and merged over the bundle in src/i18n/request.ts, so every reader
 * (server and client components alike) sees them with no per-string plumbing.
 *
 * The whitelist is the security/robustness boundary: only public, plain-text
 * keys can be overridden, so a stored value can never replace admin
 * vocabulary. Values may not contain `{` or `}` — next-intl parses messages
 * as ICU, and a stray brace in an owner's text would throw and take the page
 * down.
 */

export const TEXT_LOCALES = ["th", "en"] as const
export type TextLocale = (typeof TEXT_LOCALES)[number]

export const MAX_TEXT_LENGTH = 300

export type EditableTextField = {
  /** `namespace.key` into src/messages/<locale>.json */
  key: string
  /** key under the `settings` message namespace, for the field label */
  labelKey: string
  /** render as a textarea (sentences) rather than a single-line input */
  multiline: boolean
}

export type EditableTextGroup = {
  /** key under the `settings` namespace, for the group heading */
  titleKey: string
  fields: EditableTextField[]
}

const f = (key: string, labelKey: string, multiline = false): EditableTextField => ({
  key,
  labelKey,
  multiline,
})

export const EDITABLE_TEXT_GROUPS: EditableTextGroup[] = [
  {
    titleKey: "textGroupHero",
    fields: [
      f("home.heroTitle", "textHeroTitle"),
      f("home.heroSubtitle", "textHeroSubtitle", true),
      f("home.heroCta", "textHeroCta"),
      f("home.heroSecondaryCta", "textHeroSecondaryCta"),
    ],
  },
  {
    titleKey: "textGroupStory",
    fields: [
      f("home.storyTitle", "textStoryTitle"),
      f("home.storySubtitle", "textStorySubtitle", true),
      f("home.storyCta", "textStoryCta"),
    ],
  },
  {
    titleKey: "textGroupPromises",
    fields: [
      f("home.valuePreorderTitle", "textPreorderTitle"),
      f("home.valuePreorderBody", "textPreorderBody", true),
      f("home.valueSizesTitle", "textSizesTitle"),
      f("home.valueSizesBody", "textSizesBody", true),
      f("home.valueTrackTitle", "textTrackTitle"),
      f("home.valueTrackBody", "textTrackBody", true),
    ],
  },
  {
    titleKey: "textGroupCart",
    fields: [f("cart.empty", "textCartEmpty")],
  },
]

export const EDITABLE_TEXT_KEYS: readonly string[] = EDITABLE_TEXT_GROUPS.flatMap((g) =>
  g.fields.map((field) => field.key)
)
const EDITABLE_SET = new Set(EDITABLE_TEXT_KEYS)

export type TextOverrides = Record<TextLocale, Record<string, string>>

export const EMPTY_TEXT_OVERRIDES: TextOverrides = { th: {}, en: {} }

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}

/** Trusts nothing: keeps whitelisted keys with clean, non-empty, brace-free text. */
export function sanitizeTextOverrides(input: unknown): TextOverrides {
  const out: TextOverrides = { th: {}, en: {} }
  if (!isRecord(input)) return out
  for (const locale of TEXT_LOCALES) {
    const bucket = input[locale]
    if (!isRecord(bucket)) continue
    for (const [key, raw] of Object.entries(bucket)) {
      if (!EDITABLE_SET.has(key) || typeof raw !== "string") continue
      const value = raw.trim()
      if (!value || value.length > MAX_TEXT_LENGTH || /[{}]/.test(value)) continue
      out[locale][key] = value
    }
  }
  return out
}

type Messages = Record<string, unknown>

/** Returns a new bundle with `overrides` applied; never mutates `messages`. */
export function applyTextOverrides(messages: Messages, overrides: Record<string, string>): Messages {
  let result = messages
  for (const [key, value] of Object.entries(overrides)) {
    if (!EDITABLE_SET.has(key)) continue
    const [ns, name] = key.split(".")
    const bucket = result[ns]
    if (!isRecord(bucket) || typeof bucket[name] !== "string") continue
    result = { ...result, [ns]: { ...bucket, [name]: value } }
  }
  return result
}
