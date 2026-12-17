/**
 * Brand placeholders (plan §15, "Placeholders you'll need to fill in").
 * Every value below is a TODO — grep for them before launch:
 *
 *   grep -rn "TODO:" src/lib/brand.ts
 *
 * This file is imported from both server and client code (contact CTAs,
 * metadata, JSON-LD) — keep it free of secrets and server-only imports.
 */

// TODO: replace with the real brand name.
export const BRAND_NAME = "Your Label"

// TODO: replace with the real LINE Official Account ID
// (e.g. "@yourlabel" — keep the leading "@").
export const LINE_ID = "@yourlabel"
export const LINE_URL = `https://line.me/R/ti/p/${LINE_ID}`

// TODO: replace with the real Instagram handle (no leading "@").
export const INSTAGRAM_HANDLE = "yourlabel"
export const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_HANDLE}`

// TODO: replace with real contact copy for the order handoff CTA.
export const CONTACT_COPY_TH =
  "สนใจสั่งซื้อ ทักแชททาง LINE, Instagram หรือ Facebook ได้เลยค่ะ"
export const CONTACT_COPY_EN =
  "Interested in an order? Message us on LINE, Instagram, or Facebook."

// TODO: replace with the real brand story once it's written — used on the
// home hero and /about.
export const BRAND_TAGLINE_TH = "เสื้อผ้าแรงบันดาลใจจากเทพนิยายและการ์ตูน สำหรับผู้ใหญ่และเด็ก ใส่ได้จริงทุกวัน"
export const BRAND_TAGLINE_EN = "Fairy-tale and cartoon-inspired clothing for adults and kids, made to wear every day."

// TODO: replace with the real about-page story copy.
export const ABOUT_STORY_TH =
  "เรื่องราวแบรนด์ของคุณจะอยู่ตรงนี้ — แก้ไขได้ที่ src/lib/brand.ts"
export const ABOUT_STORY_EN =
  "Your brand story goes here — edit it in src/lib/brand.ts."

/**
 * Builds the stable same-origin proxy URL for a private stored product image.
 * Kept under its original exported name for compatibility with older callers.
 */
export function r2PublicUrl(storageKey: string): string {
  return `/api/images/${storageKey.replace(/^\/+/, "")}`
}
