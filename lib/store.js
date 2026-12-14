// Shop-wide settings. Change store details, categories and charges here.

export const PHONE = "+919636509015"
export const PHONE_LABEL = "+91 96365 09015"
export const EMAIL = "Mayracollection979@gmail.com"
export const WHATSAPP = "https://wa.me/919636509015"
export const INSTAGRAM = "https://www.instagram.com/mayracollection43"

export const FREE_SHIPPING_OVER = 500
export const SHIPPING_FEE = 50
export const COD_ADVANCE = 199
export const MAX_QUANTITY = 10

// `values` lists every spelling used in the database for that category.
export const CATEGORIES = [
  { slug: "shirts", name: "Shirts", values: ["Shirts", "Shirt"] },
  { slug: "t-shirts", name: "T-Shirts", values: ["T-Shirts", "T-Shirt"] },
  { slug: "jeans", name: "Jeans & Trousers", values: ["Jeans & Trousers", "Jeans", "Trousers", "Bottoms", "Bottom"] },
  { slug: "jackets", name: "Jackets", values: ["Jackets", "Jacket"] },
  { slug: "suits", name: "Suits & Blazers", values: ["Suits & Blazers", "Suits", "Suit", "Blazers"] },
  { slug: "kurtas", name: "Kurtas", values: ["Kurtas", "Kurta", "Kurti", "Kurtis"] },
  { slug: "accessories", name: "Accessories", values: ["Accessories", "Accessory"] },
]

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "38", "40"]

export const COLORS = {
  Black: "#161616",
  White: "#ffffff",
  Blue: "#2f5d9b",
  Navy: "#1d2a44",
  Red: "#c8202c",
  Maroon: "#6b1f2a",
  Green: "#2f6b4f",
  Brown: "#6f4a2f",
  Beige: "#d8c7a8",
  Yellow: "#e3b23c",
  Pink: "#e39bb0",
  Gray: "#8d9092",
}

export const STORES = [
  { name: "Tijara", area: "Alwar, Rajasthan", image: "/stores/tijara.webp", maps: "Mayra Collection Tijara Alwar Rajasthan" },
  { name: "Nuh", area: "Haryana", image: "/stores/nuh.webp", maps: "Mayra Collection Nuh Haryana" },
  { name: "Punhana", area: "Nuh, Haryana", image: "/stores/punhana.webp", maps: "Mayra Collection Punhana Haryana" },
]

export const mapsUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`

export const findCategory = (value) =>
  CATEGORIES.find((c) => c.slug === value || c.name === value || c.values.includes(value))

export const formatPrice = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`

export const shippingFor = (subtotal) => (subtotal === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE)

export const discountPercent = ({ price, originalPrice }) =>
  originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0

// Only allow redirects that stay on this site.
export function safeNext(next, fallback = "/") {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback
  try {
    const url = new URL(next, "http://site.local")
    return url.origin === "http://site.local" ? url.pathname + url.search : fallback
  } catch {
    return fallback
  }
}
