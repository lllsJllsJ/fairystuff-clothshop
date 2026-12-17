# Design System — Fairystuff themes

The site has **two owner-selectable themes**, switched in Admin → Settings →
Storefront → Theme and stored in `shop_settings.theme`. The active theme is
rendered as `<html data-theme="…">` by `src/app/[locale]/layout.tsx`, and
every token in `src/app/globals.css` is keyed on it. Storefront and admin
share the same theme.

| | **Playful pastel** (`pastel`, default) | **Soft atelier** (`atelier`) |
|---|---|---|
| Feel | Cute, bright, playful | Calm boutique label |
| Background | Blush `#fff7fa` | Warm cream `#fbf7f2` |
| Primary | Candy pink `#cf3a74` | Dusty rose `#a84d6f` |
| Text | Plum ink `#3a2a3d` | Deep plum `#2b2228` |
| Accents | Lilac `#efe9ff`, mint `#e3f7ef` | Blush `#f3dfe2`, sage `#dfe5d9` |
| Headings | Fredoka (Latin) + Mali (Thai), rounded bold | Cormorant Garamond + Noto Serif Thai |
| Body | Anuphan | Anuphan |
| Corners | Generous (cards 26px, panels 22px) | Softer (cards 18px, panels 16px) |
| Product card | White card floating on the page, lifts on hover | Bare photo on cream, text beneath |
| Header | Frosted-glass pill floating below the top edge | Full-width translucent cream bar |
| Footer | Light blush, dashed rule | Dark plum |

## 1. How theming works

- **Tokens, not branches.** Colours, heading font, radii, shadows, and the
  header / hero / contact / footer surfaces are CSS custom properties defined
  per theme in `globals.css` (`:root, [data-theme="pastel"]` and
  `[data-theme="atelier"]`). Components use the Tailwind utilities that map to
  them (`bg-primary`, `text-muted-foreground`, `rounded-xl`, …) or the raw
  variable (`style={{ background: "var(--hero-bg)" }}`), and switch for free.
- **Variants for structure only.** When the two themes differ in *layout*
  (floating pill header vs. bar, card shell vs. bare photo), use the custom
  variants `pastel:` and `atelier:` — e.g.
  `pastel:rounded-full pastel:bg-[var(--header-bg)] atelier:border-b`. Don't
  use them for colour; add a token instead.
- **Previews.** A nested element with its own `data-theme` re-scopes the
  tokens (the Settings theme previews do this). The `pastel:`/`atelier:`
  variants follow the *page's* theme, so keep previews token-only.
- **Adding a theme:** add the id to `SHOP_THEMES` (`src/lib/themes.ts`), a
  token block in `globals.css` (every variable the others define), a
  `@custom-variant`, widen `shop_settings_theme_check` (schema + migration),
  and add its label/body to the `settings` messages in `th.json`/`en.json`.

## 2. Typography

- `font-sans` = **Anuphan** (Thai + Latin), preloaded on every page.
- `font-display` (also applied to `h1`–`h4` in the base layer) = the theme's
  `--heading-stack` with its `--heading-weight` / `--heading-tracking`.
  Heading faces are *not* preloaded, so a page only downloads its own theme's.
- Latin display faces carry no Thai glyphs; each stack lists its Thai partner
  second so Thai falls through per glyph.
- Type scale utilities: `text-h1` 40 · `text-h2` 32 · `text-h3` 24 ·
  `text-h4` 20 · `text-subtitle` 17 · `text-body` 15 · `text-small` 13
  (line heights tuned for Thai tone marks). Hero/section titles use explicit
  larger sizes.
- On Thai pages, `h1`–`h3` are forced to `line-height: 1.45` by an
  unlayered `:lang(th)` rule in `globals.css`. It beats any `leading-*`
  utility, because stacked marks (เสื้อ) otherwise climb into the element
  above. English headings keep their tight leading.

## 3. Shared utilities (`globals.css`)

| Utility | Use |
|---|---|
| `surface` | A raised panel: border, card background, `--panel-radius`, `--panel-shadow`. Forms, settings sections, receipts, summaries. |
| `font-display` | The theme's heading face/weight/tracking. |
| `eyebrow` | Small accent label above a heading. |

Notable tokens: `--primary-soft` (pink tint), `--primary-deep` (pink used as
*text*), `--surface-tint` (story panel), `--tile-1/2/3` (+ `-foreground`)
category/collection tiles, `--hero-bg`, `--hero-accent` (logo mark gradient),
`--contact-bg`/`--contact-foreground`, `--header-bg`, `--footer-*`,
`--card-radius`, `--media-radius`, `--card-shadow(-hover)`.

## 4. Theme-independent colours

Some colours carry meaning and must look the same in every theme:

- **Sale** — `--sale` `#d7262e` (+ `-soft`, `-deep`): discounted prices, `-%`
  badges, sale banner.
- **Order status** — `--status-<new|paid|preorder|packaging|shipping|complete>`
  solid (track stepper dots, white icon), `-soft` background and `-fg` text
  (badges); `--status-cancelled-soft/-fg`; `--success`.
- **Contact channels** — `--brand-line`, `--brand-facebook`, `--brand-instagram`.

## 5. Components

- **Buttons** are pills in both themes (`components/ui/button.tsx`); primary
  hover/active use `--primary-hover` / `--primary-active`.
- **Inputs / selects / textareas** have a filled `bg-card` and `rounded-lg`
  (theme radius).
- **Badges** are small pills (`components/shop/shop-badges.tsx`).
- **Logo** in the storefront header and footer goes through
  `components/shop/brand-logo.tsx`, driven by `shop_settings.logo_style`
  (`src/lib/logos.ts`): the small mark + display-font name, or a ready-made
  artwork (`public/logos/crown.webp`, `castle.webp`: transparent WebP, cut
  from a flat off-white background). The artworks hold their own colours, so
  on the atelier theme's dark footer they sit on a light `bg-card` chip.
  Each style also has a simplified square tab icon (`public/logos/icon-*.png`,
  192px, transparent) and home-screen icon (`apple-*.png`, 180px, solid
  background), because the full artworks don't read at 16–32px.
- **Settings option cards** (Theme, Logo) share
  `components/settings/choice-card.tsx`.
- **Section headings** on the home page go through
  `components/shop/section-heading.tsx` (pill "see all" link in pastel,
  underlined link in atelier).

## 6. Accessibility

- Text/background pairs are ≥ 4.5:1: white on each `--primary`, `--primary-deep`
  on tints, `--muted-foreground` on background and muted. Check new colours
  before adding them.
- Focus rings use `--ring` (`focus-visible:ring-3 ring-ring/50`); keep them on
  every custom interactive element.
- Motion is transform/opacity only; the hero carousel and sale ticker respect
  `prefers-reduced-motion`.
