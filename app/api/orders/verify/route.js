import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { fail, ok, route } from "@/lib/api"
import { getUser } from "@/lib/auth"
import { verifyRazorpaySignature } from "@/lib/razorpay"

export const POST = route(async (request) => {
  const user = await getUser()
  if (!user) return fail("Sign in to confirm your order.", 401)

  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = await request.json()
  if (typeof orderId !== "string" || !ObjectId.isValid(orderId) || typeof razorpayOrderId !== "string") {
    return fail("Order not found.", 404)
  }
  if (!verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
    return fail("We could not confirm this payment.")
  }

  const db = await getDatabase()
  // Matching the payment's own order stops a cheap payment from confirming a different order.
  const match = { _id: new ObjectId(orderId), razorpayOrderId, userId: user.id }
  const order = await db.collection("orders").findOneAndUpdate(
    { ...match, paymentStatus: "pending" },
    {
      $set: {
        paymentStatus: "captured",
        status: "confirmed",
        razorpayPaymentId: String(razorpayPaymentId),
        updatedAt: new Date(),
      },
    },
  )

  if (!order) {
    const done = await db.collection("orders").findOne({ ...match, paymentStatus: "captured" })
    return done ? ok({ orderId }) : fail("Order not found.", 404)
  }

  // Runs once per order, because only the first call finds it still pending.
  for (const item of order.items) {
    const result = await db
      .collection("products")
      .updateOne({ _id: item.productId, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } })
    if (!result.modifiedCount) {
      await db.collection("orders").updateOne({ _id: order._id }, { $addToSet: { stockShort: item.name } })
    }
  }
  return ok({ orderId })
})
