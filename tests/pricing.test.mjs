import assert from "node:assert/strict"
import { test } from "node:test"
import { priceOrder, splitPayment } from "../lib/pricing.js"
import { readProduct } from "../lib/product-input.js"
import { checkPassword, hashPassword, readToken, signToken } from "../lib/token.js"
import { safeNext, shippingFor } from "../lib/store.js"

const saree = { _id: "a", name: "Saree", price: 2000, stock: 2, sizes: [], colors: [], images: ["x"] }
const tee = { _id: "b", name: "Tee", price: 300, stock: 9, sizes: ["S", "M"], colors: ["Black"], images: [] }

test("uses the database price, not the browser's", () => {
  const order = priceOrder([{ id: "a", quantity: 1, price: 1 }], [saree])
  assert.equal(order.items[0].price, 2000)
  assert.equal(order.total, 2000)
})

test("adds shipping only up to the free limit", () => {
  assert.equal(priceOrder([{ id: "b", quantity: 1, size: "M", color: "Black" }], [tee]).total, 350)
  assert.equal(shippingFor(500), 50)
  assert.equal(shippingFor(501), 0)
})

test("rejects bad quantities, unknown items, and missing sizes", () => {
  for (const quantity of [0, -1, 1.5, 11, "x", undefined]) {
    assert.ok(priceOrder([{ id: "a", quantity }], [saree]).error, String(quantity))
  }
  assert.ok(priceOrder([{ id: "zzz", quantity: 1 }], [saree]).error)
  assert.ok(priceOrder([{ id: "b", quantity: 1, size: "XXL", color: "Black" }], [tee]).error)
  assert.ok(priceOrder([], []).error)
})

test("counts stock across lines of the same product", () => {
  const lines = [{ id: "a", quantity: 1 }, { id: "a", quantity: 2 }]
  assert.match(priceOrder(lines, [saree]).error, /Only 2 left/)
})

test("cash on delivery takes the advance and leaves the rest", () => {
  assert.deepEqual(splitPayment(2000, "cod"), { payNow: 199, dueOnDelivery: 1801 })
  assert.deepEqual(splitPayment(150, "cod"), { payNow: 150, dueOnDelivery: 0 })
  assert.deepEqual(splitPayment(2000, "online"), { payNow: 2000, dueOnDelivery: 0 })
})

test("admin product form drops unknown fields and checks MRP", () => {
  const base = { name: "K", price: "500", stock: "3", category: "Kurti", images: ["https://x/y.jpg"], evil: 1 }
  const { product } = readProduct(base)
  assert.equal(product.category, "Kurtas")
  assert.equal("evil" in product, false)
  assert.ok(readProduct({ ...base, originalPrice: 400 }).error)
  assert.ok(readProduct({ ...base, stock: "" }).error)
})

test("passwords and session tokens", async () => {
  const hash = await hashPassword("correct horse")
  assert.equal(await checkPassword("correct horse", hash), true)
  assert.equal(await checkPassword("wrong", hash), false)
  const token = signToken({ id: "1" }, "s", 60)
  assert.equal(readToken(token, "s").id, "1")
  assert.equal(readToken(token, "other"), null)
  assert.equal(readToken(`x${token}`, "s"), null)
  assert.equal(readToken(signToken({ id: "1" }, "s", -1), "s"), null)
})

test("login redirects stay on this site", () => {
  assert.equal(safeNext("/checkout"), "/checkout")
  for (const bad of ["//evil.com", "/\t/evil.com", "/\\evil.com", "https://evil.com", undefined]) assert.equal(safeNext(bad), "/")
})
