import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { adminRoute, fail, ok } from "@/lib/api"

const STATUSES = ["confirmed", "shipped", "delivered", "cancelled"]

export const PATCH = adminRoute(async (request, { params }) => {
  const { id } = await params
  const { status } = await request.json()
  if (!ObjectId.isValid(id)) return fail("Order not found.", 404)
  if (!STATUSES.includes(status)) return fail("Unknown status.")
  const result = await (await getDatabase())
    .collection("orders")
    .updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: new Date() } })
  return result.matchedCount ? ok() : fail("Order not found.", 404)
})
