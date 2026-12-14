"use client"

import Link from "next/link"
import { useCart } from "@/hooks/use-cart"
import { FREE_SHIPPING_OVER, MAX_QUANTITY, formatPrice } from "@/lib/store"
import Photo from "@/components/photo"
import Quantity from "@/components/quantity"

export function ShippingMeter() {
  const { subtotal } = useCart()
  const done = subtotal > FREE_SHIPPING_OVER
  const left = FREE_SHIPPING_OVER + 1 - subtotal
  return (
    <div>
      <p className="text-sm" aria-live="polite">
        {done ? (
          <strong className="text-brand">Your delivery is free.</strong>
        ) : (
          <>
            Add <strong>{formatPrice(Math.ceil(left))}</strong> more for free delivery.
          </>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden bg-linen">
        <div
          className="h-full origin-left bg-brand transition-transform duration-700 ease-cloth"
          style={{ transform: `scaleX(${Math.min(1, subtotal / (FREE_SHIPPING_OVER + 1))})` }}
        />
      </div>
    </div>
  )
}

export function CartLine({ item, onNavigate }) {
  const { removeFromCart, updateQuantity } = useCart()
  const details = [item.size && `Size ${item.size}`, item.color].filter(Boolean).join(", ")
  return (
    <li className="flex gap-4 py-5">
      <Link
        href={`/product/${item.id}`}
        onClick={onNavigate}
        className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden bg-linen"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Photo src={item.image} alt="" sizes="96px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${item.id}`} onClick={onNavigate} className="line-clamp-2 font-semibold hover:text-brand">
            {item.name}
          </Link>
          <span className="shrink-0 font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
        </div>
        {details && <p className="mt-0.5 text-sm text-muted-foreground">{details}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <Quantity
            label={item.name}
            value={item.quantity}
            max={Math.min(item.stock || MAX_QUANTITY, MAX_QUANTITY)}
            onChange={(quantity) => updateQuantity(item, quantity)}
          />
          <button type="button" onClick={() => removeFromCart(item)} className="link min-h-11 text-sm" aria-label={`Remove ${item.name}`}>
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}

export const lineKey = (item) => `${item.id}-${item.size}-${item.color}`
