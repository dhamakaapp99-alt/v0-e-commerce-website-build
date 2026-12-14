import { getDatabase } from "@/lib/mongodb"
import { adminRoute, ok } from "@/lib/api"

const LIMIT = 20

export const GET = adminRoute(async (request) => {
  const params = new URL(request.url).searchParams
  const page = Math.max(1, Number.parseInt(params.get("page")) || 1)
  const status = params.get("status")
  const query = ["captured", "pending"].includes(status) ? { paymentStatus: status } : {}

  const db = await getDatabase()
  const collection = db.collection("orders")
  const [orders, total, [sales], productCount] = await Promise.all([
    collection.find(query).sort({ createdAt: -1 }).skip((page - 1) * LIMIT).limit(LIMIT).toArray(),
    collection.countDocuments(query),
    collection
      .aggregate([
        { $match: { paymentStatus: "captured", status: { $ne: "cancelled" } } },
        { $group: { _id: null, count: { $sum: 1 }, value: { $sum: "$totalAmount" } } },
      ])
      .toArray(),
    db.collection("products").countDocuments(),
  ])

  return ok({
    orders,
    total,
    pages: Math.ceil(total / LIMIT),
    page,
    stats: { orders: sales?.count || 0, sales: sales?.value || 0, products: productCount },
  })
})
