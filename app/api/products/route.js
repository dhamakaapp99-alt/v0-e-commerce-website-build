import { getProductsByIds, listProducts } from "@/lib/products"
import { fail, ok } from "@/lib/api"

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams
    if (params.has("ids")) {
      return ok({ products: await getProductsByIds(params.get("ids").split(",").slice(0, 100)) })
    }
    const limit = Math.min(Math.max(Number.parseInt(params.get("limit")) || 12, 1), 48)
    return ok(await listProducts({ ...Object.fromEntries(params), limit }))
  } catch (error) {
    console.error("GET /api/products", error)
    return fail("Products could not be loaded. Please try again.", 500)
  }
}
