"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Share2 } from "lucide-react"
import { toCartItem, useCart } from "@/hooks/use-cart"
import { COLORS, MAX_QUANTITY, WHATSAPP, formatPrice } from "@/lib/store"
import { useShop } from "@/components/client-providers"
import Quantity from "@/components/quantity"
import WishButton from "@/components/wish-button"

export default function ProductBuy({ product }) {
  const router = useRouter()
  const { addToCart } = useCart()
  const { setPanel } = useShop()
  const [size, setSize] = useState("")
  const [color, setColor] = useState(product.colors.length === 1 ? product.colors[0] : "")
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)
  const options = useRef(null)
  const soldOut = product.stock <= 0

  const add = (then) => {
    const missing = [product.sizes.length && !size && "a size", product.colors.length && !color && "a colour"].filter(Boolean)
    if (missing.length) {
      setError(`Choose ${missing.join(" and ")} first.`)
      options.current.scrollIntoView({ block: "center", behavior: "smooth" })
      return
    }
    addToCart(toCartItem(product, { size, color, quantity }))
    then()
  }
  const addToBag = () => add(() => setPanel("cart"))
  const buyNow = () => add(() => router.push("/checkout"))

  const share = async () => {
    const url = window.location.href
    if (navigator.share) return navigator.share({ title: product.name, url }).catch(() => {})
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const askUrl = `${WHATSAPP}?text=${encodeURIComponent(`Hi, I have a question about ${product.name} (${formatPrice(product.price)}).`)}`

  return (
    <div>
      <div ref={options} className="scroll-mt-24 space-y-6">
        {product.sizes.length > 0 && (
          <div role="group" aria-label="Size">
            <p className="font-semibold">Size{size && `: ${size}`}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => {
                    setSize(s)
                    setError("")
                  }}
                  className="h-12 min-w-14 border border-[#b9b5ac] px-3 font-semibold transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {product.colors.length > 0 && (
          <div role="group" aria-label="Colour">
            <p className="font-semibold">Colour{color && `: ${color}`}</p>
            <div className="mt-2.5 flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={color === c}
                  aria-label={c}
                  title={c}
                  onClick={() => {
                    setColor(c)
                    setError("")
                  }}
                  className="size-11 rounded-full border border-black/25 ring-offset-[3px] transition-shadow aria-pressed:ring-2 aria-pressed:ring-ink"
                  style={{ background: COLORS[c] || "#cccccc" }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {soldOut ? (
        <p className="mt-7 border-y py-5">
          <strong>Sold out.</strong> Message us on WhatsApp and we will tell you when it is back.
        </p>
      ) : (
        <>
          <div className="mt-7 flex items-center gap-4">
            <Quantity label={product.name} value={quantity} onChange={setQuantity} max={Math.min(product.stock, MAX_QUANTITY)} />
            {product.stock <= 5 && <p className="font-semibold text-signal">Only {product.stock} left</p>}
          </div>
          <p role="alert" className={error ? "mt-4 font-semibold text-signal" : "sr-only"}>
            {error}
          </p>
          {/* Stays at the bottom of the screen on phones. */}
          <div className="mt-5 flex gap-2.5 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:mt-0 max-md:border-t max-md:bg-white max-md:p-3 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={addToBag} className="btn-ink flex-1">Add to bag</button>
            <button type="button" onClick={buyNow} className="btn-line flex-1">Buy now</button>
          </div>
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-5">
        <span className="-ml-3 flex items-center">
          <WishButton product={product} />
          <span className="text-sm font-semibold">Wishlist</span>
        </span>
        <button type="button" onClick={share} className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          {copied ? <Check size={18} /> : <Share2 size={18} />} {copied ? "Link copied" : "Share"}
        </button>
        <a href={askUrl} target="_blank" rel="noopener noreferrer" className="link flex min-h-11 items-center text-sm font-semibold">
          Ask on WhatsApp
        </a>
      </div>
    </div>
  )
}
