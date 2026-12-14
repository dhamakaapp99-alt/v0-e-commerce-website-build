"use client"

import { useSyncExternalStore } from "react"
import { createSavedList } from "@/lib/saved-list"

const store = createSavedList("mayra_wishlist")

const toggle = (id) => {
  const ids = store.get()
  store.set(ids.includes(id) ? ids.filter((i) => i !== id) : [id, ...ids])
}

export function useWishlist() {
  const ids = useSyncExternalStore(store.subscribe, store.get, store.getServer)
  return { ids, has: (id) => ids.includes(id), toggle }
}
