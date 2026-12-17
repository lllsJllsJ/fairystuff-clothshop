import assert from "node:assert/strict"
import test from "node:test"

import {
  DEFAULT_LOGO_STYLE,
  LOGO_ARTWORK,
  LOGO_ICONS,
  LOGO_STYLES,
  isLogoStyle,
  logoArtwork,
  logoIcons,
  resolveLogoStyle,
} from "./logos"

test("default logo style is the original mark", () => {
  assert.ok(LOGO_STYLES.includes(DEFAULT_LOGO_STYLE))
  assert.equal(DEFAULT_LOGO_STYLE, "mark")
})

test("isLogoStyle accepts exactly the known style ids", () => {
  for (const style of LOGO_STYLES) assert.equal(isLogoStyle(style), true)
  for (const value of ["", "Crown", "logo", " castle", null, undefined, 1, {}]) {
    assert.equal(isLogoStyle(value), false)
  }
})

test("resolveLogoStyle keeps a stored style and falls back on anything else", () => {
  assert.equal(resolveLogoStyle("castle"), "castle")
  assert.equal(resolveLogoStyle("crown"), "crown")
  assert.equal(resolveLogoStyle("nope"), "mark")
  assert.equal(resolveLogoStyle(null), "mark")
  assert.equal(resolveLogoStyle(undefined), "mark")
})

test("every artwork style has a same-origin file and a real size; mark has none", () => {
  assert.equal(logoArtwork("mark"), null)
  for (const style of LOGO_STYLES.filter((s) => s !== "mark")) {
    const art = logoArtwork(style)
    assert.ok(art)
    assert.equal(art, LOGO_ARTWORK[style as keyof typeof LOGO_ARTWORK])
    assert.match(art.src, /^\/logos\/[a-z]+\.webp$/)
    assert.ok(art.width > 0 && art.height > 0)
  }
})

test("each style has its own tab and home-screen icon file", () => {
  const files = LOGO_STYLES.flatMap((style) => [LOGO_ICONS[style].icon, LOGO_ICONS[style].apple])
  assert.equal(new Set(files).size, files.length)
  for (const file of files) assert.match(file, /^\/logos\/(icon|apple)-[a-z]+\.png$/)
})

test("logoIcons follows the header: uploaded logo only for the mark style", () => {
  const uploaded = "/api/images/brand/logo-1-512.webp"
  assert.deepEqual(logoIcons("mark", uploaded), { icon: uploaded, apple: uploaded })
  assert.deepEqual(logoIcons("mark", null), LOGO_ICONS.mark)
  assert.deepEqual(logoIcons("crown", uploaded), LOGO_ICONS.crown)
  assert.deepEqual(logoIcons("castle"), LOGO_ICONS.castle)
})
