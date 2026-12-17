import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
import type { OrderStatusValue } from "@/db/queries/orders"

/**
 * A soft status pill — tinted background, dark readable text, full pill
 * radius (`--radius-pill`), 12px/700 label — applied
 * per order status rather than the generic `Badge` component's variant
 * styling (see `ProductStatusBadge` in product-admin-card.tsx, which uses
 * the plain default/secondary/outline variants instead; orders get the
 * richer treatment because six statuses need to stay visually distinct at
 * a glance in the list view).
 *
 * Colours come from globals.css's theme-independent `--status-*` palette
 * (soft background + readable text per status), so a status looks the same
 * whichever site theme is active — owners learn "green = done" once.
 */

const STATUS_STYLES: Record<OrderStatusValue, string> = {
  new: "bg-[var(--status-new-soft)] text-[var(--status-new-fg)]",
  accepted: "bg-[var(--status-paid-soft)] text-[var(--status-paid-fg)]",
  preorder: "bg-[var(--status-preorder-soft)] text-[var(--status-preorder-fg)]",
  packaging: "bg-[var(--status-packaging-soft)] text-[var(--status-packaging-fg)]",
  shipping: "bg-[var(--status-shipping-soft)] text-[var(--status-shipping-fg)]",
  complete: "bg-[var(--status-complete-soft)] text-[var(--status-complete-fg)]",
  cancelled: "bg-[var(--status-cancelled-soft)] text-[var(--status-cancelled-fg)]",
  refund: "bg-muted text-muted-foreground",
}

const STATUS_LABEL_KEY: Record<OrderStatusValue, string> = {
  new: "order.statusNew",
  accepted: "order.statusAccepted",
  preorder: "order.statusPreorder",
  packaging: "order.statusPackaging",
  shipping: "order.statusShipping",
  complete: "order.statusComplete",
  cancelled: "order.statusCancelled",
  refund: "order.statusRefund",
}

export function OrderStatusBadge({ status, label }: { status: OrderStatusValue; label?: string }) {
  const t = useTranslations()
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center whitespace-nowrap px-3 py-1.5 text-small font-bold",
        "rounded-[var(--radius-pill)]",
        STATUS_STYLES[status]
      )}
    >
      {label ?? t(STATUS_LABEL_KEY[status])}
    </span>
  )
}
