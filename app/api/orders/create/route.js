import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { fail, ok, route } from "@/lib/api"
import { getUser } from "@/lib/auth"
import { getProductsByIds } from "@/lib/products"
import { priceOrder, splitPayment } from "@/lib/pricing"
import { createRazorpayOrder, paymentsConfigured } from "@/lib/razorpay"

const text = (value, max = 200) => String(value || "").trim().slice(0, max)

function readAddress(input) {
  const address = {
    name: text(input?.name, 80),
    address: text(input?.address, 300),
    city: text(input?.city, 80),
    state: text(input?.state, 80),
    pincode: text(input?.pincode, 10),
    country: "India",
  }
  const phone = text(input?.phone, 20).replace(/\D/g, "").slice(-10)
  if (!address.name || !address.address || !address.city || !address.state) return { error: "Fill in the full address." }
  if (!/^\d{6}$/.test(address.pincode)) return { error: "Enter a 6-digit pincode." }
  if (!/^\d{10}$/.test(phone)) return { error: "Enter a 10-digit phone number." }
  return { address, phone }
}

export const POST = route(async (request) => {
  const user = await getUser()
  if (!user) return fail("Sign in to place your order.", 401)

  const body = await request.json()
  const { address, phone, error: addressError } = readAddress(body.shipping)
  if (addressError) return fail(addressError)

  const requested = Array.isArray(body.items) ? body.items.slice(0, 50) : []
  const products = await getProductsByIds(requested.map((i) => i?.id))
  const order = priceOrder(requested, products)
  if (order.error) return fail(order.error, 409)

  // The customer must have seen the same total we are about to charge.
  if (Number(body.expectedTotal) !== order.total) {
    return fail("Some prices changed since you added them. We updated your bag, so check the new total.", 409, {
      prices: Object.fromEntries(products.map((p) => [p._id, p.price])),
    })
  }
  if (!paymentsConfigured()) return fail("Online payment is not set up yet. Message us on WhatsApp to order.", 503)

  const method = body.method === "cod" ? "cod" : "online"
  const { payNow, dueOnDelivery } = splitPayment(order.total, method)
  const _id = new ObjectId()
  const razorpayOrder = await createRazorpayOrder(payNow, _id.toString())
  const now = new Date()

  await (await getDatabase()).collection("orders").insertOne({
    _id,
    userId: user.id,
    items: order.items.map((i) => ({ ...i, productId: new ObjectId(i.productId) })),
    subtotal: order.subtotal,
    shippingFee: order.shipping,
    totalAmount: order.total,
    paymentMethod: method,
    payNow,
    dueOnDelivery,
    status: "pending",
    paymentStatus: "pending",
    razorpayOrderId: razorpayOrder.id,
    customerEmail: user.email,
    customerPhone: phone,
    shippingAddress: address,
    createdAt: now,
    updatedAt: now,
  })

  return ok({
    orderId: _id.toString(),
    razorpayOrderId: razorpayOrder.id,
    razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    amount: razorpayOrder.amount,
  })
})
