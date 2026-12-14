"use client"

import Link from "next/link"
import * as Dialog from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { useCart } from "@/hooks/use-cart"
import { formatPrice } from "@/lib/store"
import { useShop } from "@/components/client-providers"
import { CartLine, ShippingMeter, lineKey } from "@/components/cart-parts"

export default function CartDrawer() {
  const { panel, setPanel } = useShop()
  const { cart, count, subtotal } = useCart()
  const close = () => setPanel(null)

  return (
    <Dialog.Root open={panel === "cart"} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[60] bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="panel-right fixed inset-y-0 right-0 z-[60] flex w-full max-w-md flex-col bg-white outline-none"
        >
          <div className="flex items-center justify-between border-b px-5 py-3">
            <Dialog.Title className="sign text-2xl">
              Your bag{count > 0 && <span className="text-brand"> ({count})</span>}
            </Dialog.Title>
            <Dialog.Close className="-mr-2 grid size-11 place-items-center" aria-label="Close bag">
              <X size={22} />
            </Dialog.Close>
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <p className="sign text-4xl">Nothing here yet</p>
              <p className="mt-3 text-muted-foreground">Pick something you like and it will wait for you here.</p>
              <Link href="/shop" onClick={close} className="btn-ink mt-7">
                See new arrivals
              </Link>
            </div>
          ) : (
            <>
              <div className="border-b px-5 py-4">
                <ShippingMeter />
              </div>
              <ul className="flex-1 divide-y overflow-y-auto overscroll-contain px-5">
                {cart.map((item) => (
                  <CartLine key={lineKey(item)} item={item} onNavigate={close} />
                ))}
              </ul>
              <div className="border-t px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                <div className="flex items-baseline justify-between">
                  <span>Subtotal</span>
                  <span className="text-xl font-bold tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <Link href="/checkout" onClick={close} className="btn-ink mt-4 w-full">
                  Checkout
                </Link>
                <Link href="/cart" onClick={close} className="link mt-1 flex min-h-11 items-center justify-center text-sm">
                  View full bag
                </Link>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
