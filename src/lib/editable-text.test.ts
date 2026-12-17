import assert from "node:assert/strict"
import { test } from "node:test"

import {
  EDITABLE_TEXT_KEYS,
  applyTextOverrides,
  sanitizeTextOverrides,
} from "./editable-text"

test("sanitize keeps only whitelisted keys, trimmed, non-empty", () => {
  const out = sanitizeTextOverrides({
    th: { "home.heroTitle": "  สวัสดี  ", "home.heroCta": "   ", "admin.secret": "x" },
    en: { "home.heroTitle": "Hello" },
    fr: { "home.heroTitle": "Salut" },
  })
  assert.deepEqual(out, { th: { "home.heroTitle": "สวัสดี" }, en: { "home.heroTitle": "Hello" } })
})

test("sanitize drops ICU braces and over-long values", () => {
  const out = sanitizeTextOverrides({
    th: { "home.heroTitle": "a {b} c", "home.heroSubtitle": "x".repeat(1000) },
    en: {},
  })
  assert.deepEqual(out, { th: {}, en: {} })
})

test("sanitize tolerates junk input", () => {
  assert.deepEqual(sanitizeTextOverrides(null), { th: {}, en: {} })
  assert.deepEqual(sanitizeTextOverrides("x"), { th: {}, en: {} })
  assert.deepEqual(sanitizeTextOverrides({ th: [] }), { th: {}, en: {} })
})

test("apply overrides nested messages without mutating the input", () => {
  const messages = { home: { heroTitle: "A", heroCta: "B" }, cart: { empty: "C" } }
  const out = applyTextOverrides(messages, { "home.heroTitle": "Z" })
  assert.equal((out.home as Record<string, string>).heroTitle, "Z")
  assert.equal((out.home as Record<string, string>).heroCta, "B")
  assert.equal(messages.home.heroTitle, "A")
  assert.notEqual(out, messages)
})

test("apply ignores keys that are not whitelisted or not present", () => {
  const messages = { home: { heroTitle: "A" }, admin: { x: "keep" } }
  const out = applyTextOverrides(messages, { "admin.x": "hacked", "home.nope": "n" })
  assert.deepEqual(out, messages)
})

test("every editable key is dotted namespace.key", () => {
  for (const key of EDITABLE_TEXT_KEYS) assert.match(key, /^[a-z]+\.[A-Za-z]+$/)
})
