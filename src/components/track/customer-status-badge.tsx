import type { CustomerOrderStage } from "@/lib/order-status"

const styles: Record<CustomerOrderStage, string> = {
  received: "bg-[var(--status-new-soft)] text-[var(--status-new-fg)]",
  preparing: "bg-[var(--status-packaging-soft)] text-[var(--status-packaging-fg)]",
  shipping: "bg-[var(--status-shipping-soft)] text-[var(--status-shipping-fg)]",
  complete: "bg-[var(--status-complete-soft)] text-[var(--status-complete-fg)]",
  cancelled: "bg-[var(--status-cancelled-soft)] text-[var(--status-cancelled-fg)]",
  refunded: "bg-muted text-muted-foreground",
}

export function CustomerStatusBadge({ stage, label }: { stage: CustomerOrderStage; label: string }) {
  return <span className={`inline-flex rounded-[var(--radius-pill)] px-3 py-1.5 text-small font-bold ${styles[stage]}`}>{label}</span>
}
