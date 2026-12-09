"use client"

import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
import { formatBaht, formatSignedBaht } from "@/lib/format"
import { costVariance, formatVariance } from "@/lib/cost-variance"
import { orderTotals } from "@/lib/order-totals"
import type { OrderItemValues } from "@/lib/validations/order"

/**
 * Client-side PREVIEW of the totals the database will compute. Nothing
 * here is persisted: `itemsTotal`/`itemsCost`/`itemsMasterCost` are
 * trigger-maintained by `recalc_order()`, `preorderShippingCost` by
 * `recalc_preorder_shipping()`, and `amountDue`/`totalCost`/`profit` are
 * GENERATED columns (drizzle/0019_shipping_charged_extras.sql). The money
 * arithmetic lives in `src/lib/order-totals.ts`, the TS mirror of that SQL:
 *
 *   itemsTotal       = Σ(sellPrice × quantity)
 *   itemsCost        = Σ(productCost × quantity)      ← ACTUAL cost
 *   itemsMasterCost  = Σ(masterCost × quantity)       ← catalogue cost
 *   amountDue        = itemsTotal + shippingCharged   ← what the customer pays
 *   totalCost        = itemsCost + shippingCost + preorderShippingCost
 *                      + packingCost + advertisingCost
 *   profit           = amountDue − totalCost
 *
 * `preorderShippingCost` comes from the SAVED order (its legs are edited in
 * the fulfillment panel, not this form).
 */
export function OrderSummary({
  items,
  shippingCharged,
  shippingCost,
  packingCost,
  advertisingCost,
  preorderShippingCost = 0,
}: {
  items: OrderItemValues[]
  /** null = not set yet (shown as "—", counted as 0). */
  shippingCharged: number | null
  shippingCost: number
  packingCost: number
  advertisingCost: number
  preorderShippingCost?: number
}) {
  const t = useTranslations()

  const sum = (pick: (item: OrderItemValues) => unknown) =>
    items.reduce((total, item) => total + Number(pick(item) || 0) * Number(item.quantity || 0), 0)

  const itemsTotal = sum((item) => item.sellPrice)
  const itemsCost = sum((item) => item.productCost)
  const itemsMasterCost = sum((item) => item.masterCost ?? item.productCost)
  const variance = costVariance(itemsCost, itemsMasterCost)

  const charged = Number(shippingCharged ?? 0)
  const shipping = Number(shippingCost || 0)
  const preorderShipping = Number(preorderShippingCost || 0)
  const packing = Number(packingCost || 0)
  const advertising = Number(advertisingCost || 0)
  const { amountDue, totalCost, profit, shippingNet } = orderTotals({
    itemsTotal,
    itemsCost,
    shippingCharged: charged,
    shippingCost: shipping,
    preorderShippingCost: preorderShipping,
    packingCost: packing,
    advertisingCost: advertising,
  })

  return (
    <section className="space-y-3 border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body font-bold text-foreground">{t("order.summaryTitle")}</p>
        <p className="text-small text-muted-foreground">{t("order.previewNote")}</p>
      </div>

      <SummaryCard title={t("order.customerPays")} totalLabel={t("order.amountDue")} total={formatBaht(amountDue)}>
        <Group label={t("order.itemsTotal")} value={formatBaht(itemsTotal)} />
        <Group
          label={t("order.shippingCharged")}
          value={shippingCharged === null ? "—" : formatBaht(charged)}
        />
      </SummaryCard>

      <SummaryCard title={t("order.ourCosts")} totalLabel={t("order.totalCost")} total={formatBaht(totalCost)}>
        <Group label={t("order.itemsCostActual")} value={formatBaht(itemsCost)}>
          <SubRow label={t("order.itemsMasterCost")} value={formatBaht(itemsMasterCost)} />
          {variance.tone !== "same" && (
            <SubRow
              label={t("order.costVariance")}
              value={formatVariance(variance, formatBaht)}
              tone={variance.tone === "over" ? "bad" : "good"}
            />
          )}
        </Group>

        <Group label={t("order.shippingCost")} value={formatBaht(shipping + preorderShipping)}>
          <SubRow label={t("order.preorderShippingCost")} value={formatBaht(preorderShipping)} />
          <SubRow label={t("order.toCustomer")} value={formatBaht(shipping)} />
          {shippingCharged !== null && (
            <SubRow
              label={t("order.shippingNet")}
              value={formatSignedBaht(shippingNet)}
              tone={shippingNet < 0 ? "bad" : shippingNet > 0 ? "good" : undefined}
            />
          )}
        </Group>

        <Group label={t("order.packingAndAds")} value={formatBaht(packing + advertising)}>
          <SubRow label={t("order.packingCost")} value={formatBaht(packing)} />
          <SubRow label={t("order.advertisingCost")} value={formatBaht(advertising)} />
        </Group>
      </SummaryCard>

      <div
        className={cn(
          "flex items-center justify-between gap-3 bg-accent px-4 py-3 text-accent-foreground",
          profit < 0 && "bg-destructive/10 text-destructive"
        )}
      >
        <div>
          <p className="text-body font-medium">{t("order.profit")}</p>
          <p className="text-small opacity-75">{t("order.profitFormula")}</p>
        </div>
        <span className="text-h4 font-bold tabular-nums">{formatBaht(profit)}</span>
      </div>
    </section>
  )
}

/** One bordered block: a small-caps title bar, its lines, and a bold total
 * footer — "Customer pays" and "Our costs" share this frame so the two
 * totals read as the two sides of the profit sum below them. */
function SummaryCard({
  title,
  totalLabel,
  total,
  children,
}: {
  title: string
  totalLabel: string
  total: string
  children: React.ReactNode
}) {
  return (
    <div className="border border-border">
      <p className="border-b border-border bg-muted/50 px-3 py-2 text-small font-bold tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
      <div className="space-y-3 p-3 text-body">{children}</div>
      <div className="flex items-center justify-between border-t border-border px-3 py-2.5 text-body font-bold text-foreground">
        <span>{totalLabel}</span>
        <span className="tabular-nums">{total}</span>
      </div>
    </div>
  )
}

/** A line with its own amount; optional breakdown lines hang under it. */
function Group({
  label,
  value,
  children,
}: {
  label: string
  value: string
  children?: React.ReactNode
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium text-foreground">{label}</span>
        <span className="font-medium tabular-nums text-foreground">{value}</span>
      </div>
      {children && <div className="mt-1 space-y-0.5 border-l-2 border-border pl-3">{children}</div>}
    </div>
  )
}

function SubRow({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  return (
    <div className="flex items-center justify-between gap-3 text-small">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          "tabular-nums",
          tone === "bad"
            ? "font-medium text-destructive"
            : tone === "good"
              ? "font-medium text-emerald-700 dark:text-emerald-400"
              : "text-foreground/80"
        )}
      >
        {value}
      </span>
    </div>
  )
}
