import { ObjectId } from "mongodb"
import { getDatabase, hasDatabase } from "./mongodb"
import { SAMPLE_PRODUCTS } from "./sample-products"
import { findCategory } from "./store"

export const PAGE_SIZE = 12

export const usingSamples = () => !hasDatabase() && process.env.NODE_ENV !== "production"

const toProduct = (p) => ({
  _id: String(p._id),
  name: p.name || "",
  description: p.description || "",
  category: p.category || "",
  price: Number(p.price) || 0,
  originalPrice: Number(p.originalPrice) || 0,
  stock: Number(p.stock) || 0,
  images: (p.images || []).filter(Boolean),
  sizes: p.sizes || [],
  colors: p.colors || [],
})

const list = (value) => (Array.isArray(value) ? value : value ? String(value).split(",") : []).filter(Boolean)
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function sampleResults({ category, q, sizes, colors, maxPrice, sale, sort }) {
  const items = SAMPLE_PRODUCTS.filter(
    (p) =>
      (!category || findCategory(p.category)?.slug === category.slug) &&
      (!q || `${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase())) &&
      (!sizes.length || sizes.some((s) => p.sizes.includes(s))) &&
      (!colors.length || colors.some((c) => p.colors.includes(c))) &&
      (!maxPrice || p.price <= maxPrice) &&
      (!sale || p.originalPrice > p.price),
  )
  if (sort === "price-asc") items.sort((a, b) => a.price - b.price)
  if (sort === "price-desc") items.sort((a, b) => b.price - a.price)
  return items
}

export async function listProducts(params = {}) {
  const limit = params.limit || PAGE_SIZE
  const page = Math.max(1, Number.parseInt(params.page) || 1)
  const filters = {
    category: findCategory(params.category),
    q: String(params.q || "").trim().slice(0, 80),
    sizes: list(params.size),
    colors: list(params.color),
    maxPrice: Number(params.max) || 0,
    sale: Boolean(params.sale),
    sort: params.sort,
  }

  if (!hasDatabase()) {
    const all = usingSamples() ? sampleResults(filters) : []
    return {
      products: all.slice((page - 1) * limit, page * limit),
      total: all.length,
      pages: Math.ceil(all.length / limit),
      page,
    }
  }

  const query = {}
  if (filters.category) query.category = { $in: filters.category.values }
  if (filters.q) {
    const match = { $regex: escapeRegex(filters.q), $options: "i" }
    query.$or = [{ name: match }, { category: match }, { description: match }]
  }
  if (filters.sizes.length) query.sizes = { $in: filters.sizes }
  if (filters.colors.length) query.colors = { $in: filters.colors }
  if (filters.maxPrice) query.price = { $lte: filters.maxPrice }
  if (filters.sale) query.$expr = { $gt: ["$originalPrice", "$price"] }

  const sorts = { "price-asc": { price: 1, _id: -1 }, "price-desc": { price: -1, _id: -1 } }
  const sort = sorts[filters.sort] || { createdAt: -1, _id: -1 }

  const collection = (await getDatabase()).collection("products")
  const [docs, total] = await Promise.all([
    collection.find(query).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
    collection.countDocuments(query),
  ])
  return { products: docs.map(toProduct), total, pages: Math.ceil(total / limit), page }
}

export async function getProductsByIds(ids) {
  if (!hasDatabase()) return usingSamples() ? SAMPLE_PRODUCTS.filter((p) => ids.includes(p._id)) : []
  const valid = ids.filter((id) => typeof id === "string" && ObjectId.isValid(id)).map((id) => new ObjectId(id))
  if (!valid.length) return []
  const docs = await (await getDatabase()).collection("products").find({ _id: { $in: valid } }).toArray()
  return docs.map(toProduct)
}

export const getProduct = async (id) => (await getProductsByIds([id]))[0] || null

export async function getRelated(product, limit = 8) {
  const same = await listProducts({ category: product.category, limit: limit + 1 })
  const related = same.products.filter((p) => p._id !== product._id)
  if (related.length < 4) {
    const seen = new Set([product._id, ...related.map((p) => p._id)])
    const more = await listProducts({ limit: limit + 4 })
    related.push(...more.products.filter((p) => !seen.has(p._id)))
  }
  return related.slice(0, limit)
}
