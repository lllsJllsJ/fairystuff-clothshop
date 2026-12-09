import assert from "node:assert/strict"
import test from "node:test"

import { orderTotals } from "./order-totals"

const base = {
  itemsTotal: 980,
  itemsCost: 600,
  shippingCharged: 0,
  shippingCost: 0,
  preorderShippingCost: 0,
  packingCost: 0,
  advertisingCost: 0,
}

test("customer shipping payment is revenue, our shipping is cost", () => {
  const t = orderTotals({ ...base, shippingCharged: 60, shippingCost: 45 })
  assert.equal(t.amountDue, 1040)
  assert.equal(t.totalCost, 645)
  assert.equal(t.profit, 395)
  assert.equal(t.shippingNet, 15)
})

test("free shipping is a loss the shop absorbs", () => {
  const t = orderTotals({ ...base, shippingCharged: 0, shippingCost: 45 })
  assert.equal(t.amountDue, 980)
  assert.equal(t.profit, 335)
  assert.equal(t.shippingNet, -45)
})

test("charging exactly what we paid leaves profit as items alone", () => {
  const t = orderTotals({ ...base, shippingCharged: 50, shippingCost: 50 })
  assert.equal(t.profit, 380)
  assert.equal(t.shippingNet, 0)
})

test("packing, ads and preorder legs are costs only, never charged", () => {
  const t = orderTotals({ ...base, packingCost: 10, advertisingCost: 20, preorderShippingCost: 30 })
  assert.equal(t.amountDue, 980)
  assert.equal(t.totalCost, 660)
  assert.equal(t.profit, 320)
  // shipping net covers every shipping leg we paid, not just the last one
  assert.equal(t.shippingNet, -30)
})

test("rounds to satang", () => {
  const t = orderTotals({ ...base, itemsTotal: 0.1, itemsCost: 0, shippingCharged: 0.2 })
  assert.equal(t.amountDue, 0.3)
})
