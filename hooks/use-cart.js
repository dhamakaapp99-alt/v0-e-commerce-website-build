"use client"

import { useSyncExternalStore } from "react"
import { createSavedList } from "@/lib/saved-list"
import { MAX_QUANTITY } from "@/lib/store"

const store = createSavedList("mayra_cart")
const same = (a, b) => a.id === b.id && a.size === b.size && a.color === b.color
const limit = (quantity, max = MAX_QUANTITY) => Math.min(quantity, max, MAX_QUANTITY)

function addToCart(item) {
  const cart = store.get()
  const existing = cart.find((i) => same(i, item))
  store.set(
    existing
      ? cart.map((i) =>
          i === existing ? { ...i, ...item, quantity: limit(i.quantity + item.quantity, item.stock) } : i,
        )
      : [...cart, item],
  )
}

const removeFromCart = (item) => store.set(store.get().filter((i) => !same(i, item)))

const updateQuantity = (item, quantity) =>
  quantity < 1
    ? removeFromCart(item)
    : store.set(store.get().map((i) => (same(i, item) ? { ...i, quantity: limit(quantity, i.stock) } : i)))

const clearCart = () => store.set([])

const updatePrices = (prices) => store.set(store.get().map((i) => ({ ...i, price: prices[i.id] ?? i.price })))

const actions = { addToCart, removeFromCart, updateQuantity, clearCart, updatePrices }

export const toCartItem = (product, { size, color, quantity = 1 }) => ({
  id: product._id,
  name: product.name,
  price: product.price,
  image: product.images[0] || "",
  stock: product.stock,
  size: size || "",
  color: color || "",
  quantity,
})

export function useCart() {
  const cart = useSyncExternalStore(store.subscribe, store.get, store.getServer)
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  return {
    cart,
    ready,
    count: cart.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
    ...actions,
  }
}
