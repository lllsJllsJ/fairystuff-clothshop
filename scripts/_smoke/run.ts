/**
 * Runtime smoke test for the query layer.
 *
 * Runs the REAL functions from src/db/queries/* against a local Docker
 * Postgres, through the REAL src/db/index.ts — no test double in the path.
 * (Only `server-only` is stubbed, via tsconfig.smoke.json, because that
 * package throws when required outside a bundler.)
 *
 * `tsc` cannot catch a Drizzle expression that compiles to valid-but-wrong
 * SQL. This can, and has: it caught a correlated subquery whose unqualified
 * column names silently resolved to the wrong table.
 */
import { eq } from "drizzle-orm"

import { db } from "../../src/db"
import { characters, orderItems, orders, preorderShipments, productCharacters, productImages, productTypes, productVariants, products, shopSettings, users } from "../../src/db/schema"
import { getPublicProducts, getPublicProductByCode, getPublicCharacters, getActiveProductCodes } from "../../src/db/queries/storefront"
import { getProducts, getProductById, getProductImportIndex } from "../../src/db/queries/products"
import { getOrders, getOrderById } from "../../src/db/queries/orders"
import { getOrderByPreorderCode } from "../../src/db/queries/track"
import { getProductTypes } from "../../src/db/queries/product-types"
import { listUsers } from "../../src/db/queries/users"
import { getDashboardData } from "../../src/db/queries/dashboard"
import { getReportsData } from "../../src/db/queries/reports"
import { generatePreorderCode } from "../../src/lib/preorder-code"

const PRIVATE = [
  "originalPrice",
  "buyingSource",
  "sourceLink",
  "margin",
  "quantity",
  "productType",
  "masterCost",
  "preorderMinDays",
  "preorderMaxDays",
  // Raw discount config — only the derived price fields are public.
  "discountEnabled",
  "discountType",
  "discountValue",
  "discountStartsAt",
]

/**
 * Separate from PRIVATE above — `getOrderByPreorderCode`'s response
 * legitimately carries an item's `quantity` (how many the customer ordered,
 * a public fact), which PRIVATE also lists (there it means stock depth, a
 * product-side private field). Reusing one list across both shapes would
 * false-positive on every track-page check.
 */
const ORDER_PRIVATE = [
  "orderNo",
  "checkoutKey",
  "createdBy",
  "refundReason",
  "refundedAt",
  "itemsCost",
  "totalCost",
  "profit",
  "advertisingCost",
  "packingCost",
  "productCost",
  "lineCost",
  // Preorder redesign: actual-vs-master and the inbound China -> Thailand
  // legs are admin-only. (trackingNo / shippingCarrier ARE public.)
  "masterCost",
  "itemsMasterCost",
  "preorderShippingCost",
  // What the SHOP paid the carrier. The customer's figure is shippingCharged.
  "shippingCost",
  "shipments",
  "leg",
]
let pass = 0
let fail = 0

function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`)
  if (ok) pass++
  else fail++
}

/** Deep scan for any private key name anywhere in a returned structure. */
function scanPrivate(value: unknown, privateKeys: readonly string[] = PRIVATE, path = "$"): string[] {
  if (value === null || typeof value !== "object") return []
  if (Array.isArray(value)) return value.flatMap((v, i) => scanPrivate(v, privateKeys, `${path}[${i}]`))
  const hits: string[] = []
  for (const [k, v] of Object.entries(value)) {
    if (privateKeys.includes(k)) hits.push(`${path}.${k}`)
    hits.push(...scanPrivate(v, privateKeys, `${path}.${k}`))
  }
  return hits
}

async function seed() {
  await db.delete(orderItems); await db.delete(orders)
  await db.delete(productImages); await db.delete(productVariants); await db.delete(productCharacters)
  await db.delete(products); await db.delete(productTypes)
  await db.delete(users)

  await db.insert(users).values({
    email: "owner@example.com", passwordHash: "not-a-real-hash", fullname: "Smoke Owner", role: "owner",
  })

  await db.insert(productTypes).values([
    { name: "เสื้อยืด", nameEn: "T-Shirt", slug: "t-shirt", sortOrder: 1 },
    { name: "เดรส", nameEn: "Dress", slug: "dress", sortOrder: 2 },
  ])

  const [character] = await db.insert(characters).values({ name: "มิกกี้", nameEn: "Mickey", slug: "mickey" }).returning({ id: characters.id })
  const [live] = await db.insert(products).values({
    productCode: "TEE-001", productName: "เสื้อยืดลายดอก", productType: "เสื้อยืด",
    sellPrice: "890", originalPrice: "350", buyingSource: "Chatuchak",
    sourceLink: "https://example.com/supplier", status: "active",
  }).returning({ id: products.id })
  await db.insert(productCharacters).values({ productId: live.id, characterId: character.id })

  await db.insert(products).values({
    productCode: "DRAFT-9", productName: "ยังไม่เปิดขาย", productType: "เดรส",
    sellPrice: "1200", originalPrice: "600", status: "draft",
  })

  await db.insert(productVariants).values([
    { productId: live.id, color: "ดำ", size: "S", isAvailable: true },
    { productId: live.id, color: "ดำ", size: "M", isAvailable: false },
    { productId: live.id, color: "เบจ", size: "S", isAvailable: true },
  ])
  await db.insert(productImages).values([
    { productId: live.id, url: "https://img.example.com/a-800.webp", storageKey: "products/x/a-800.webp", sortOrder: 0 },
    { productId: live.id, url: "https://img.example.com/b-800.webp", storageKey: "products/x/b-800.webp", color: "เบจ", sortOrder: 1 },
  ])

  const preorderCode = generatePreorderCode()
  const [ord] = await db.insert(orders).values({
    customerName: "คุณมานี", customerPhone: "0812345678", preorderCode,
    shippingCost: "50", packingCost: "20", advertisingCost: "30", status: "new",
    shippingCarrier: "Flash Express", trackingNo: "TH0012345",
  }).returning({ id: orders.id })

  const [line] = await db.insert(orderItems).values({
    orderId: ord.id, productId: live.id, productCode: "TEE-001",
    productName: "เสื้อยืดลายดอก", productType: "เสื้อยืด", color: "ดำ", size: "S",
    productCost: "350", masterCost: "350", sellPrice: "890", quantity: 2,
  }).returning({ id: orderItems.id })
  // An admin-only inbound leg (per line item) — must never surface on /track.
  await db.insert(preorderShipments).values({
    orderId: ord.id, orderItemId: line.id, leg: "cn_cn", carrier: "1688 seller", trackingNo: "YT-SECRET-1", cost: "0",
  })
  return { productId: live.id, orderId: ord.id, preorderCode }
}

async function main() {
  const ids = await seed()
  console.log("--- storefront (public) ---")

  const list = await getPublicProducts({})
  check("getPublicProducts returns only active", list.rows.length === 1 && list.rows[0].productCode === "TEE-001",
    `${list.rows.length} row(s), draft excluded`)
  const listLeaks = scanPrivate(list.rows)
  check("getPublicProducts leaks nothing private", listLeaks.length === 0, listLeaks.join(", ") || "clean")
  check("getPublicProducts exposes preorder colours + characters",
    Array.isArray(list.rows[0]?.colors) && list.rows[0]?.characters[0]?.slug === "mickey",
    `colors=${JSON.stringify(list.rows[0]?.colors)}`)

  const detail = await getPublicProductByCode("TEE-001")
  const detLeaks = scanPrivate(detail)
  check("getPublicProductByCode leaks nothing private", detLeaks.length === 0, detLeaks.join(", ") || "clean")
  check("detail variants expose no private stock quantity",
    !!detail && detail.variants.every((v) => !("quantity" in v)),
    `${detail?.variants.length} variants`)
  check("detail variants carry public availability (M switched off)",
    !!detail && detail.variants.filter((v) => !v.isAvailable).map((v) => v.size).join() === "M")
  check("public size filter only matches AVAILABLE sizes",
    (await getPublicProducts({ size: "M" })).rows.length === 0 &&
      (await getPublicProducts({ size: "S" })).rows.length === 1)
  await db.update(products).set({ audience: "both" }).where(eq(products.id, ids.productId))
  check("an Adults & Kids product is listed under BOTH storefront tabs",
    (await getPublicProducts({ audience: "adult" })).rows.length === 1 &&
      (await getPublicProducts({ audience: "kids" })).rows.length === 1)
  await db.update(products).set({ audience: "adult" }).where(eq(products.id, ids.productId))
  check("public audience/kind filters",
    (await getPublicProducts({ audience: "adult" })).rows.length === 1 &&
      (await getPublicProducts({ audience: "kids" })).rows.length === 0 &&
      (await getPublicProducts({ kind: "sets" })).rows.length === 0)
  check("draft product is not publicly reachable", (await getPublicProductByCode("DRAFT-9")) === null)
  check("lookup is case-insensitive", (await getPublicProductByCode("tee-001")) !== null)

  // Discounts: the product's own running discount wins over the shop sale;
  // an expired one falls back to it. Price filter/sort/Sale use the
  // effective price. (src/db/queries/pricing.ts)
  await db.insert(shopSettings).values({ id: "default", saleEnabled: true, salePercent: "20" })
    .onConflictDoUpdate({ target: shopSettings.id, set: { saleEnabled: true, salePercent: "20" } })
  const shopSalePrice = await getPublicProductByCode("TEE-001")
  check("shop-wide 20% sale prices the product", shopSalePrice?.sellPrice === "712" && shopSalePrice?.regularPrice === "890.00",
    `${shopSalePrice?.sellPrice} / ${shopSalePrice?.regularPrice}`)
  await db.update(products).set({ discountEnabled: true, discountType: "price", discountValue: "799" }).where(eq(products.id, ids.productId))
  const productWins = await getPublicProductByCode("TEE-001")
  check("product discount wins over the shop sale (even when smaller)", Number(productWins?.sellPrice) === 799, String(productWins?.sellPrice))
  check("discounted detail leaks nothing private", scanPrivate(productWins).length === 0, scanPrivate(productWins).join(", ") || "clean")
  await db.update(products).set({ discountEndsAt: new Date(Date.now() - 1000) }).where(eq(products.id, ids.productId))
  check("expired product discount falls back to the shop sale", (await getPublicProductByCode("TEE-001"))?.sellPrice === "712")
  check("price filter uses the effective price",
    (await getPublicProducts({ maxPrice: 750 })).rows.length === 1 && (await getPublicProducts({ minPrice: 800 })).rows.length === 0)
  await db.update(shopSettings).set({ saleEnabled: false })
  check("Sale filter is empty with nothing discounted", (await getPublicProducts({ onSale: true })).rows.length === 0)
  await db.update(products).set({ discountEnabled: false, discountType: null, discountValue: null, discountEndsAt: null }).where(eq(products.id, ids.productId))

  const publicCharacters = await getPublicCharacters()
  check("getPublicCharacters only lists characters with live products",
    publicCharacters.length === 1 && publicCharacters[0].slug === "mickey", JSON.stringify(publicCharacters))
  const codes = await getActiveProductCodes()
  check("getActiveProductCodes excludes draft", codes.length === 1 && codes[0] === "TEE-001")

  console.log("--- admin ---")
  const admin = await getProducts({})
  check("getProducts returns both statuses", admin.rows.length === 2, `${admin.rows.length} rows`)
  check("admin DOES see cost fields", !!admin.rows.find((r) => r.productCode === "TEE-001")?.originalPrice)
  check("getProductById joins variants + images",
    (await getProductById(ids.productId))?.variants.length === 3)
  check("getProductImportIndex returns codes + prices", (await getProductImportIndex()).length === 2)
  check("getProductTypes returns reference list", (await getProductTypes()).length === 2)

  const ord = await getOrders({})
  check("getOrders returns rows with itemCount",
    ord.rows.length === 1 && ord.rows[0].itemCount === 1, `itemCount=${ord.rows[0]?.itemCount}`)
  check("getOrders includes advertising cost", ord.rows[0]?.advertisingCost === "30.00",
    `advertisingCost=${ord.rows[0]?.advertisingCost}`)
  check("getOrders profit includes advertising cost", ord.rows[0]?.profit === "980.00", `profit=${ord.rows[0]?.profit}`)
  check("getOrders search by customer name", (await getOrders({ search: "มานี" })).rows.length === 1)
  check("getOrders search by order number", (await getOrders({ search: String(ord.rows[0].orderNo) })).rows.length === 1)
  check("getOrders search miss returns none", (await getOrders({ search: "ไม่มีอยู่จริง" })).rows.length === 0)
  check("getOrders search by preorder code fragment",
    (await getOrders({ search: ids.preorderCode.slice(3, 8).toLowerCase() })).rows.length === 1)
  check("getOrders carries preorder progress (0 of 1 received)",
    ord.rows[0]?.receivedCount === 0 && ord.rows[0]?.itemCount === 1)
  const fullOrder = await getOrderById(ids.orderId)
  check("getOrderById joins items + shipments",
    fullOrder?.items.length === 1 && fullOrder?.shipments.length === 1)

  const admin_users = await listUsers({})
  check("listUsers executes and returns owner/staff accounts", admin_users.rows.length >= 1,
    `${admin_users.rows.length} row(s)`)
  const userLeaks = scanPrivate(admin_users.rows, ["passwordHash"])
  check("listUsers never leaks passwordHash", userLeaks.length === 0, userLeaks.join(", ") || "clean")

  console.log("--- track (public) ---")
  const tracked = await getOrderByPreorderCode(ids.preorderCode)
  check("getOrderByPreorderCode finds the order by its random code", tracked?.customerName === "คุณมานี",
    `preorderCode=${ids.preorderCode}`)
  check("getOrderByPreorderCode returns an unknown code as null",
    (await getOrderByPreorderCode("PO-ZZZZZZZZZZ")) === null)
  const trackLeaks = scanPrivate(tracked, ORDER_PRIVATE)
  check("getOrderByPreorderCode leaks nothing private (no orderNo/cost/profit fields)",
    trackLeaks.length === 0, trackLeaks.join(", ") || "clean")
  check("track shows the customer parcel", tracked?.trackingNo === "TH0012345" && tracked?.shippingCarrier === "Flash Express")
  check("track never carries an inbound preorder tracking number",
    !JSON.stringify(tracked).includes("YT-SECRET-1"))

  console.log("--- transactions (pooled driver; Risk 3 no longer applies) ---")
  const before = (await db.select().from(products)).length
  try {
    await db.transaction(async (tx) => {
      await tx.insert(products).values({
        productCode: "TX-ROLLBACK", productName: "should not survive",
        sellPrice: "1", originalPrice: "1", status: "active",
      })
      throw new Error("deliberate failure mid-transaction")
    })
  } catch {
    /* expected */
  }
  const after = (await db.select().from(products)).length
  check("db.transaction() rolls back on throw", after === before,
    `${before} rows before, ${after} after`)

  await db.transaction(async (tx) => {
    await tx.insert(products).values({
      productCode: "TX-COMMIT", productName: "should survive",
      sellPrice: "1", originalPrice: "1", status: "draft",
    })
  })
  check("db.transaction() commits on success",
    (await db.select().from(products)).length === before + 1)

  console.log("--- aggregates ---")
  const dash = await getDashboardData()
  check("getDashboardData executes", !!dash, Object.keys(dash).join(","))
  check("dashboard variant counts distinguish available and switched off",
    dash.availableVariantCount === 2 && dash.unavailableVariantCount === 1)
  // Products, not colour x size rows: the active + two drafts seeded above.
  // The archived product carries a size so that counting variant rows (the
  // old behaviour: 3 + 1 = 4) or counting archived products both fail this.
  const [archived] = await db.insert(products).values({
    productCode: "ARCHIVED-1", productName: "archived, not a SKU",
    sellPrice: "1", originalPrice: "1", status: "archived",
  }).returning({ id: products.id })
  await db.insert(productVariants).values({ productId: archived.id, color: "-", size: "M" })
  const dashWithArchived = await getDashboardData()
  check("dashboard SKUs count non-archived products, not sizes",
    dashWithArchived.totalSkus === 3, `totalSkus=${dashWithArchived.totalSkus}`)
  check("dashboard separates gross and net profit",
    dash.totalProfit === 1080 && dash.netProfit === 980 && dash.advertisingCost === 30,
    `gross=${dash.totalProfit} net=${dash.netProfit} advertising=${dash.advertisingCost}`)
  const rep = await getReportsData({})
  check("getReportsData executes", !!rep, Object.keys(rep).join(","))
  check("reports include advertising cost",
    rep.orders[0]?.advertisingCost === 30 && rep.orders[0]?.profit === 980)

  console.log("--- shipping the customer paid ---")
  check("unset shipping charge reaches /track as null (\"to be confirmed\")",
    tracked?.shippingCharged === null && tracked?.amountDue === "1780.00",
    `shippingCharged=${tracked?.shippingCharged} amountDue=${tracked?.amountDue}`)
  await db.update(orders).set({ shippingCharged: "60" }).where(eq(orders.id, ids.orderId))
  const charged = await getOrderByPreorderCode(ids.preorderCode)
  check("track shows what the customer paid, not what the shop paid",
    charged?.shippingCharged === "60.00" && charged?.amountDue === "1840.00",
    `shippingCharged=${charged?.shippingCharged} amountDue=${charged?.amountDue}`)
  const chargedLeaks = scanPrivate(charged, ORDER_PRIVATE)
  check("track still leaks nothing private once shipping is charged",
    chargedLeaks.length === 0, chargedLeaks.join(", ") || "clean")
  check("profit counts the customer's shipping as income",
    (await getOrders({})).rows[0]?.profit === "1040.00")
  const dashCharged = await getDashboardData()
  check("dashboard totals shipping charged separately from shipping paid",
    dashCharged.shippingCharged === 60 && dashCharged.shippingCost === 50 && dashCharged.netProfit === 1040,
    `charged=${dashCharged.shippingCharged} paid=${dashCharged.shippingCost} net=${dashCharged.netProfit}`)
  const repCharged = await getReportsData({})
  check("reports carry shipping charged and amount due",
    repCharged.orders[0]?.shippingCharged === 60 && repCharged.orders[0]?.amountDue === 1840)

  console.log(`\n${pass} passed, ${fail} failed`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => { console.error("RUNNER ERROR:", e); process.exit(1) })
