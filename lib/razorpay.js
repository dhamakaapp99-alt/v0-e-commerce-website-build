import { createHmac } from "node:crypto"
import Razorpay from "razorpay"
import { safeEqual } from "./token"

export const paymentsConfigured = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)

export function createRazorpayOrder(amount, receipt) {
  const client = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  return client.orders.create({ amount: Math.round(amount * 100), currency: "INR", receipt, payment_capture: 1 })
}

export function verifyRazorpaySignature(orderId, paymentId, signature) {
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex")
  return safeEqual(expected, signature)
}
