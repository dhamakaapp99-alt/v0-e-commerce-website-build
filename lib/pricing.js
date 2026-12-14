import { COD_ADVANCE, MAX_QUANTITY, shippingFor } from "./store.js"

// Builds an order from what the customer asked for, using only database prices and stock.
// Anything the browser says about price or name is ignored.
export function priceOrder(requested, products) {
  const byId = new Map(products.map((p) => [String(p._id), p]))
  const usedStock = new Map()
  const items = []

  for (const line of requested) {
    const id = String(line?.id)
    const product = byId.get(id)
    if (!product) return { error: "An item in your bag is no longer available. Remove it and try again." }

    const quantity = Number(line.quantity)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return { error: `Choose between 1 and ${MAX_QUANTITY} of ${product.name}.` }
    }

    const size = line.size || ""
    const color = line.color || ""
    if (product.sizes?.length && !product.sizes.includes(size)) {
      return { error: `Choose a size for ${product.name}.` }
    }
    if (product.colors?.length && !product.colors.includes(color)) {
      return { error: `Choose a colour for ${product.name}.` }
    }

    const used = (usedStock.get(id) || 0) + quantity
    if (used > product.stock) {
      return {
        error:
          product.stock > 0
            ? `Only ${product.stock} left of ${product.name}. Lower the quantity and try again.`
            : `${product.name} is sold out. Remove it and try again.`,
      }
    }
    usedStock.set(id, used)

    items.push({
      productId: id,
      name: product.name,
      image: product.images?.[0] || "",
      price: product.price,
      quantity,
      size,
      color,
    })
  }

  if (items.length === 0) return { error: "Your bag is empty." }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shipping = shippingFor(subtotal)
  return { items, subtotal, shipping, total: subtotal + shipping }
}

// Cash on delivery takes a small advance online; the rest is collected at the door.
export function splitPayment(total, method) {
  if (method === "cod" && total > COD_ADVANCE) {
    return { payNow: COD_ADVANCE, dueOnDelivery: total - COD_ADVANCE }
  }
  return { payNow: total, dueOnDelivery: 0 }
}
