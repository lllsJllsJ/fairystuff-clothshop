-- ============================================================================
-- clothshop — 0019_shipping_charged_extras.sql
--
-- Hand-written `--custom` migration (registered in drizzle/meta/_journal.json,
-- applied automatically by `npm run db:migrate`). Runs after 0018, which adds
-- orders.shipping_charged (what the CUSTOMER paid for shipping; null = not
-- set yet, 0 = free shipping) and a plain orders.amount_due placeholder.
--
-- Until now orders.shipping_cost did double duty: a cost in total_cost/profit
-- AND the shipping line on the customer's receipt and /track page — so the
-- customer's shipping payment was never counted as income. This migration:
--   1. Backfills shipping_charged = shipping_cost where it was non-zero — the
--      figure those customers were already shown. Rows at 0 stay null, which
--      keeps their /track page on "shipping to be confirmed", exactly as
--      before. updated_at is NOT bumped (the track page's timeline reads
--      it), hence the trigger toggle.
--   2. Regenerates amount_due = items_total + shipping_charged (what the
--      customer pays; packing is a shop cost only, never charged).
--   3. Regenerates profit = items_total + shipping_charged − every cost.
--      (A generated column cannot reference another generated column, so
--      profit spells the sums out rather than reading amount_due/total_cost.)
--
-- Steps 2-3 are idempotent. Step 1 is NOT safe to re-run by hand once the
-- owner has entered real figures (it would overwrite a cleared value).
-- ============================================================================

-- 1. Backfill, without touching updated_at.
alter table public.orders disable trigger orders_set_updated_at;
--> statement-breakpoint
update public.orders
  set shipping_charged = shipping_cost
  where shipping_charged is null and shipping_cost <> 0;
--> statement-breakpoint
alter table public.orders enable trigger orders_set_updated_at;
--> statement-breakpoint

-- 2. amount_due — a generated expression cannot be altered in place; drop
--    the plain column 0018 added and re-add it generated.
alter table public.orders drop column if exists amount_due;
--> statement-breakpoint
alter table public.orders
  add column amount_due numeric(12, 2)
  generated always as (items_total + coalesce(shipping_charged, 0)) stored;
--> statement-breakpoint

-- 3. profit now counts the customer's shipping payment as income.
alter table public.orders drop column if exists profit;
--> statement-breakpoint
alter table public.orders
  add column profit numeric(12, 2)
  generated always as (
    items_total + coalesce(shipping_charged, 0)
      - items_cost - shipping_cost - preorder_shipping_cost - packing_cost - advertising_cost
  ) stored;
--> statement-breakpoint

-- 4. Money is never negative (zod enforces it too; this is the backstop).
alter table public.orders drop constraint if exists orders_shipping_charged_check;
--> statement-breakpoint
alter table public.orders
  add constraint orders_shipping_charged_check
  check (shipping_charged is null or shipping_charged >= 0);
