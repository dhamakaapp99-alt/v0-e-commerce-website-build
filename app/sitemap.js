import { listProducts } from "@/lib/products"
import { CATEGORIES } from "@/lib/store"

export const dynamic = "force-dynamic"
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

export default async function sitemap() {
  const { products } = await listProducts({ limit: 5000 })
  return [
    "/",
    "/shop",
    "/about",
    "/contact",
    "/shipping",
    "/returns",
    ...CATEGORIES.map((c) => `/shop?category=${c.slug}`),
    ...products.map((p) => `/product/${p._id}`),
  ].map((path) => ({ url: site + path }))
}
