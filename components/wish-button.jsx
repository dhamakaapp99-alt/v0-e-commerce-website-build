"use client"

import { Heart } from "lucide-react"
import { useWishlist } from "@/hooks/use-wishlist"

export default function WishButton({ product, className = "", size = 20 }) {
  const { has, toggle } = useWishlist()
  const saved = has(product._id)
  return (
    <button
      type="button"
      onClick={() => toggle(product._id)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      className={`grid size-11 place-items-center ${className}`}
    >
      <Heart key={saved} size={size} className={saved ? "pop fill-signal text-signal" : ""} />
    </button>
  )
}
