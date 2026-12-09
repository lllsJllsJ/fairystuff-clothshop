import { z } from "zod"

import { MAX_SIZE_LENGTH } from "@/lib/sizes"

/**
 * Validation shapes for orders and their line items. Same conventions as
 * `validations/product.ts` / carstockpro's `validations/car.ts`. See that
 * file's header comment for the general rules (Zod v4, terse error codes,
 * z.input/z.output exports).
 */

/** "" | null | undefined -> 0, otherwise Number(v). */
const money = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? 0 : Number(v)),
  z.number({ message: "required" }).min(0, "min")
)

const emptyString = z.literal("").transform(() => "")

/** Money that may be left blank on purpose: "" / null → null ("not set yet"),
 * which is different from 0. */
const nullableMoney = z.preprocess(
  (v) => (v === null || v === undefined || (typeof v === "string" && v.trim() === "") ? null : Number(v)),
  z.number({ message: "required" }).min(0, "min").nullable()
)

/** `accepted` is labelled "Paid" everywhere in the UI (the enum value is
 * kept to avoid a risky enum rename — see drizzle/0005_preorder_extras.sql). */
export const orderStatusValues = [
  "new",
  "accepted",
  "preorder",
  "packaging",
  "shipping",
  "complete",
  "cancelled",
  "refund",
] as const

// ---------------------------------------------------------------------------
// Line items — product fields are SNAPSHOTTED here (code/name/type/color/
// size/cost/price), matching the `orderItems` table: later edits to the
// product row must never rewrite an already-placed order. `productId` is
// only a soft link for reporting/reordering convenience, never the source
// of truth for what was actually sold.
// ---------------------------------------------------------------------------

export const orderItemSchema = z.object({
  id: z.uuid().optional(),
  productId: z.union([z.uuid(), z.literal("")]).optional(),
  productVariantId: z.union([z.uuid(), z.literal("")]).optional(),
  productCode: z.string().trim().min(1, "required").max(40),
  productName: z.string().trim().min(1, "required").max(160),
  productType: z.string().trim().max(60).optional().or(emptyString),
  color: z.string().trim().max(40).optional().or(emptyString),
  size: z.string().trim().max(MAX_SIZE_LENGTH).optional().or(emptyString),
  /** ACTUAL cost price — defaults to the master, overridden by the owner. */
  productCost: money,
  /** Master (catalogue) cost snapshot, set by the product picker only —
   * the form never shows an input for it. */
  masterCost: money,
  /** Price actually charged on this line (discount applied). */
  sellPrice: money,
  /** Regular (pre-discount) price snapshot — set by the product picker when
   * a discount was running; stored only when it is above `sellPrice`. */
  regularPrice: z.number().min(0).nullable().optional(),
  // Lead-time SNAPSHOT (see schema.ts's comment on `orderItems`) — populated
  // by the product picker in `order-line-row.tsx#selectProduct` from the
  // chosen product's `preorderMinDays`/`preorderMaxDays`, then carried
  // through untouched. Both null is the normal case (most items aren't
  // preorders).
  preorderMinDays: z.number().int().nullable().optional(),
  preorderMaxDays: z.number().int().nullable().optional(),
  quantity: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? 1 : Number(v)),
    z.number({ message: "required" }).int("required").min(1, "min").max(9999, "max")
  ),
  statusCode: z.string().trim().min(1).max(80).default("not_ordered"),
})

export type OrderItemValues = z.input<typeof orderItemSchema>
export type OrderItemParsed = z.output<typeof orderItemSchema>

// ---------------------------------------------------------------------------
// Order form — the multi-line order builder. `itemsTotal`/`itemsCost` are
// trigger-maintained and `totalCost`/`profit` are generated columns — the
// form previews them client-side from `items`, but nothing in this schema
// carries them; never send them in a write payload (Postgres rejects it).
// ---------------------------------------------------------------------------

export const orderFormSchema = z.object({
  orderDate: z.string().min(1, "required"),
  customerName: z.string().trim().min(1, "required").max(120),
  customerPhone: z.string().trim().max(30).optional().or(emptyString),
  customerAddress: z.string().trim().max(500).optional().or(emptyString),
  /** What the customer paid for shipping (revenue, public). Blank = not set
   * yet (the customer sees "to be confirmed"); 0 = free shipping. */
  shippingCharged: nullableMoney,
  /** What the shop paid the carrier (private cost). */
  shippingCost: money,
  packingCost: money,
  advertisingCost: money,
  status: z.enum(orderStatusValues).default("new"),
  /** Customer-facing parcel — shown on /track/[code]. */
  shippingCarrier: z.string().trim().max(60).optional().or(emptyString),
  trackingNo: z.string().trim().max(80).optional().or(emptyString),
  refundReason: z.string().trim().max(1000).optional().or(emptyString),
  note: z.string().trim().max(2000).optional().or(emptyString),
  items: z.array(orderItemSchema).min(1, "required").max(100),
})

export type OrderFormValues = z.input<typeof orderFormSchema>
export type OrderFormParsed = z.output<typeof orderFormSchema>

// ---------------------------------------------------------------------------
// Preorder shipments — admin-only inbound legs of a preorder (CN->CN,
// CN->TH, TH->TH), any number per order. `cost` feeds the trigger-kept
// orders.preorderShippingCost.
// ---------------------------------------------------------------------------

export const preorderLegValues = ["cn_cn", "cn_th", "th_th"] as const
export type PreorderLeg = (typeof preorderLegValues)[number]

export const preorderShipmentSchema = z.object({
  leg: z.enum(preorderLegValues),
  carrier: z.string().trim().max(80).optional().or(emptyString),
  trackingNo: z.string().trim().max(80).optional().or(emptyString),
  cost: money,
  note: z.string().trim().max(500).optional().or(emptyString),
})

export type PreorderShipmentValues = z.input<typeof preorderShipmentSchema>
