"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, X } from "lucide-react"
import { toCartItem, useCart } from "@/hooks/use-cart"
import { discountPercent, formatPrice } from "@/lib/store"
import { useShop } from "@/components/client-providers"
import Photo from "@/components/photo"
import WishButton from "@/components/wish-button"

export default function ProductCard({ product, sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" }) {
  const { addToCart } = useCart()
  const { setPanel } = useShop()
  const [picking, setPicking] = useState(false)
  const [size, setSize] = useState("")

  const soldOut = product.stock <= 0
  const off = discountPercent(product)
  const needsSize = product.sizes.length > 0 && !size
  const options = needsSize ? product.sizes : product.colors

  const closePicker = () => {
    setPicking(false)
    setSize("")
  }

  const add = (chosenSize, color) => {
    addToCart(toCartItem(product, { size: chosenSize, color }))
    closePicker()
    setPanel("cart")
  }

  const start = () => {
    if (product.sizes.length || product.colors.length > 1) setPicking(true)
    else add("", product.colors[0])
  }

  const choose = (option) => {
    if (!needsSize) return add(size, option)
    if (product.colors.length > 1) return setSize(option)
    add(option, product.colors[0])
  }

  return (
    <article className="group relative">
      <div className="relative aspect-[3/4] overflow-hidden bg-linen">
        <Link href={`/product/${product._id}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <Photo
            src={product.images[0]}
            alt=""
            sizes={sizes}
            className={`transition-transform duration-[900ms] ease-cloth group-hover:scale-[1.04] ${soldOut ? "opacity-55" : ""}`}
          />
          {product.images[1] && !soldOut && (
            <span className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:hidden">
              <Photo src={product.images[1]} alt="" sizes={sizes} />
            </span>
          )}
        </Link>

        {(soldOut || off > 0) && (
          <span className={`sign pointer-events-none absolute left-0 top-3 px-2.5 py-1 text-base text-white ${soldOut ? "bg-ink" : "bg-signal"}`}>
            {soldOut ? "Sold out" : `${off}% off`}
          </span>
        )}
        <WishButton product={product} size={18} className="absolute right-1 top-1 before:absolute before:inset-1 before:rounded-full before:bg-white/90 [&_svg]:relative" />

        {!soldOut && !picking && (
          <button
            type="button"
            onClick={start}
            aria-label={`Add ${product.name} to bag`}
            className="absolute bottom-2 right-2 flex h-11 min-w-11 items-center justify-center gap-2 bg-white px-3 text-sm font-semibold transition duration-400 ease-cloth hover:bg-ink hover:text-white md:inset-x-3 md:bottom-3 md:translate-y-16 md:group-focus-within:translate-y-0 md:group-hover:translate-y-0"
          >
            <Plus size={18} />
            <span className="max-md:hidden">Add to bag</span>
          </button>
        )}

        {picking && (
          <div className="absolute inset-x-0 bottom-0 bg-white p-3 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{needsSize ? "Choose size" : "Choose colour"}</span>
              <button type="button" onClick={closePicker} aria-label="Close" className="-mr-2 -mt-2 grid size-11 place-items-center">
                <X size={18} />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {options.map((option, i) => (
                <button
                  key={option}
                  type="button"
                  autoFocus={i === 0}
                  onClick={() => choose(option)}
                  className="h-11 min-w-11 border border-[#b9b5ac] px-2.5 text-sm font-semibold hover:border-ink hover:bg-ink hover:text-white"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <h3 className="mt-3 text-[15px] font-semibold leading-snug">
        <Link href={`/product/${product._id}`} className="line-clamp-2 hover:text-brand">
          {product.name}
        </Link>
      </h3>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className={off ? "font-bold text-signal" : "font-bold"}>{formatPrice(product.price)}</span>
        {off > 0 && (
          <s className="text-sm text-muted-foreground">
            <span className="sr-only">MRP </span>
            {formatPrice(product.originalPrice)}
          </s>
        )}
      </p>
      {!soldOut && product.stock <= 5 && <p className="mt-0.5 text-sm text-signal">Only {product.stock} left</p>}
    </article>
  )
}
