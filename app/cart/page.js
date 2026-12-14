"use client"

import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import { CartLine, ShippingMeter, lineKey } from "@/components/cart-parts"
import { useCart } from "@/hooks/use-cart"
import { formatPrice, shippingFor } from "@/lib/store"

export default function Cart() {
  const { cart, ready, subtotal } = useCart()
  const shipping = shippingFor(subtotal)

  return (
    <>
      <Header />
      <main className="wrap min-h-[70vh] pb-24 pt-8 md:pt-12">
        <h1 className="sign text-6xl md:text-8xl">Your bag</h1>
        {ready && cart.length === 0 && (
          <div className="mt-8 border-t pt-8">
            <p className="text-lg">Your bag is empty.</p>
            <Link href="/shop" className="btn-ink mt-6">See new arrivals</Link>
          </div>
        )}
        {cart.length > 0 && (
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
            <ul className="divide-y border-y">
              {cart.map((item) => <CartLine key={lineKey(item)} item={item} />)}
            </ul>
            <section className="bg-secondary p-6 lg:sticky lg:top-24" aria-label="Order total">
              <ShippingMeter />
              <dl className="mt-6 space-y-2.5 tabular-nums">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
                <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping ? formatPrice(shipping) : "Free"}</dd></div>
                <div className="flex justify-between border-t border-[#b9b5ac] pt-3 text-xl font-bold"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
              </dl>
              <Link href="/checkout" className="btn-ink mt-6 w-full">Checkout</Link>
              <Link href="/shop" className="link mt-1 flex min-h-11 items-center justify-center text-sm">Keep shopping</Link>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
