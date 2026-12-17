import assert from "node:assert/strict"
import test from "node:test"

import { DEFAULT_SHOP_THEME, SHOP_THEMES, isShopTheme, resolveShopTheme } from "./themes"

test("default theme is one of the themes", () => {
  assert.ok(SHOP_THEMES.includes(DEFAULT_SHOP_THEME))
  assert.equal(DEFAULT_SHOP_THEME, "pastel")
})

test("isShopTheme accepts exactly the known theme ids", () => {
  for (const theme of SHOP_THEMES) assert.equal(isShopTheme(theme), true)
  for (const value of ["", "Pastel", "dark", " atelier", null, undefined, 1, {}]) {
    assert.equal(isShopTheme(value), false)
  }
})

test("resolveShopTheme keeps a stored theme and falls back on anything else", () => {
  assert.equal(resolveShopTheme("atelier"), "atelier")
  assert.equal(resolveShopTheme("pastel"), "pastel")
  assert.equal(resolveShopTheme("retired-theme"), DEFAULT_SHOP_THEME)
  assert.equal(resolveShopTheme(null), DEFAULT_SHOP_THEME)
  assert.equal(resolveShopTheme(undefined), DEFAULT_SHOP_THEME)
})
