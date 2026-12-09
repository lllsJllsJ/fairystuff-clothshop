/**
 * TS mirror of the order money columns the database computes — used for the
 * admin form's live preview. The SQL is the authority (`npm run smoke`
 * pins it); change both together:
 *
 *   amountDue = itemsTotal + shippingCharged                    (generated)
 *   totalCost = itemsCost + shippingCost + preorderShippingCost
 *             + packingCost + advertisingCost                    (generated)
 *   profit    = amountDue − totalCost                            (generated)
 *
 * (drizzle/0019_shipping_charged_extras.sql). `shippingCharged` is what the
 * customer paid for shipping; `shippingCost` is what the shop paid the
 * carrier. Packing, ads and the preorder's inbound legs are shop costs only
 * — the customer is never charged them.
 */

export type OrderMoneyInput = {
  itemsTotal: number
  itemsCost: number
  shippingCharged: number
  shippingCost: number
  preorderShippingCost: number
  packingCost: number
  advertisingCost: number
}

export type OrderTotals = {
  amountDue: number
  totalCost: number
  profit: number
  /** shippingCharged − every shipping leg we paid. Positive = shipping made
   * money; negative = the shop absorbed it. Display-only, not stored. */
  shippingNet: number
}

const satang = (value: number): number => Math.round(value * 100) / 100

/** What shipping earned (+) or cost (−) the shop: the customer's shipping
 * payment minus every shipping leg the shop paid. */
export function shippingNet(shippingCharged: number, shippingCost: number, preorderShippingCost: number): number {
  return satang(shippingCharged - shippingCost - preorderShippingCost)
}

export function orderTotals(input: OrderMoneyInput): OrderTotals {
  const amountDue = input.itemsTotal + input.shippingCharged
  const totalCost =
    input.itemsCost +
    input.shippingCost +
    input.preorderShippingCost +
    input.packingCost +
    input.advertisingCost
  return {
    amountDue: satang(amountDue),
    totalCost: satang(totalCost),
    profit: satang(amountDue - totalCost),
    shippingNet: shippingNet(input.shippingCharged, input.shippingCost, input.preorderShippingCost),
  }
}
