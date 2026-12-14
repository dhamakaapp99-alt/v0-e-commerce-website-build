import { CATEGORIES, COLORS, SIZES } from "./store.js"

const pick = (value, allowed) => (Array.isArray(value) ? value.filter((v) => allowed.includes(v)) : [])

// Checks the admin product form and keeps only the fields we store.
export function readProduct(body) {
  const name = String(body?.name || "").trim()
  const price = Number(body?.price)
  const originalPrice = Number(body?.originalPrice) || 0
  const stock = body?.stock === "" ? Number.NaN : Number(body?.stock)
  const category = CATEGORIES.find((c) => c.name === body?.category || c.values.includes(body?.category))
  const images = (Array.isArray(body?.images) ? body.images : []).filter(
    (url) => typeof url === "string" && url.startsWith("https://"),
  )

  if (!name) return { error: "Enter a product name." }
  if (!(price > 0)) return { error: "Enter a price above 0." }
  if (originalPrice && originalPrice <= price) {
    return { error: "MRP must be higher than the selling price, or left empty." }
  }
  if (!Number.isInteger(stock) || stock < 0) return { error: "Enter stock as a whole number." }
  if (!category) return { error: "Choose a category." }
  if (!images.length) return { error: "Add at least one photo." }

  return {
    product: {
      name,
      description: String(body.description || "").trim(),
      price,
      originalPrice,
      stock,
      category: category.name,
      images,
      sizes: pick(body.sizes, SIZES),
      colors: pick(body.colors, Object.keys(COLORS)),
    },
  }
}
