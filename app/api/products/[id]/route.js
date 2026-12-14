import { getProduct } from "@/lib/products"
import { fail, ok } from "@/lib/api"

export async function GET(request, { params }) {
  try {
    const product = await getProduct((await params).id)
    return product ? ok({ product }) : fail("Product not found.", 404)
  } catch (error) {
    console.error("GET /api/products/[id]", error)
    return fail("This product could not be loaded. Please try again.", 500)
  }
}
