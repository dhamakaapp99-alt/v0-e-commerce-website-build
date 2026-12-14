import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { adminRoute, fail, ok } from "@/lib/api"
import { listProducts } from "@/lib/products"
import { readProduct } from "@/lib/product-input"

export const GET = adminRoute(async (request) => {
  const params = new URL(request.url).searchParams
  return ok(await listProducts({ page: params.get("page"), q: params.get("q"), limit: 20 }))
})

export const POST = adminRoute(async (request) => {
  const { product, error } = readProduct(await request.json())
  if (error) return fail(error)
  const now = new Date()
  const { insertedId } = await (await getDatabase())
    .collection("products")
    .insertOne({ ...product, createdAt: now, updatedAt: now })
  return ok({ productId: String(insertedId) })
})

export const PUT = adminRoute(async (request) => {
  const body = await request.json()
  if (!ObjectId.isValid(body.id)) return fail("Product not found.", 404)
  const { product, error } = readProduct(body)
  if (error) return fail(error)
  const result = await (await getDatabase())
    .collection("products")
    .updateOne({ _id: new ObjectId(body.id) }, { $set: { ...product, updatedAt: new Date() } })
  return result.matchedCount ? ok() : fail("Product not found.", 404)
})

export const DELETE = adminRoute(async (request) => {
  const id = new URL(request.url).searchParams.get("id")
  if (!id || !ObjectId.isValid(id)) return fail("Product not found.", 404)
  const result = await (await getDatabase()).collection("products").deleteOne({ _id: new ObjectId(id) })
  return result.deletedCount ? ok() : fail("Product not found.", 404)
})
