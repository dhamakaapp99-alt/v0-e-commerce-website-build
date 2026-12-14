"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/hooks/use-cart"
import { COD_ADVANCE, formatPrice, shippingFor } from "@/lib/store"
import { splitPayment } from "@/lib/pricing"
import Field from "@/components/field"
import Photo from "@/components/photo"
import { lineKey } from "@/components/cart-parts"

const RULES = {
  name: [(v) => v.trim(), "Enter your name."],
  phone: [(v) => /^\d{10}$/.test(v.replace(/\D/g, "").slice(-10)), "Enter a 10-digit phone number."],
  address: [(v) => v.trim(), "Enter your house number and street."],
  city: [(v) => v.trim(), "Enter your town or city."],
  state: [(v) => v.trim(), "Enter your state."],
  pincode: [(v) => /^\d{6}$/.test(v), "Enter a 6-digit pincode."],
}

const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve()
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = resolve
    script.onerror = () => reject(new Error("The payment window could not open. Check your connection and try again."))
    document.body.appendChild(script)
  })

const post = (url, body) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json())

export default function CheckoutForm({ user }) {
  const router = useRouter()
  const { cart, ready, subtotal, clearCart, updatePrices } = useCart()
  const [form, setForm] = useState({ name: user.name, phone: user.phone, address: "", city: "", state: "", pincode: "" })
  const [errors, setErrors] = useState({})
  const [method, setMethod] = useState("online")
  const [stage, setStage] = useState("form") // form, paying, confirming
  const [message, setMessage] = useState("")

  const shipping = shippingFor(subtotal)
  const total = subtotal + shipping
  const codAllowed = total > COD_ADVANCE
  const payMethod = codAllowed ? method : "online"
  const { payNow, dueOnDelivery } = splitPayment(total, payMethod)
  const busy = stage !== "form"

  const bind = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => {
      setForm({ ...form, [name]: e.target.value })
      setErrors({ ...errors, [name]: "" })
    },
  })

  const stop = (text) => {
    setMessage(text)
    setStage("form")
  }

  const confirmPayment = async (orderId, payment) => {
    setStage("confirming")
    const body = {
      orderId,
      razorpayOrderId: payment.razorpay_order_id,
      razorpayPaymentId: payment.razorpay_payment_id,
      razorpaySignature: payment.razorpay_signature,
    }
    // The money is already taken here, so try again if the connection drops.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await post("/api/orders/verify", body)
        if (result.success) {
          clearCart()
          router.replace(`/orders/${orderId}?placed=1`)
          return
        }
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 1500))
    }
    stop(`Your payment went through but we could not confirm the order. Do not pay again. Message us on WhatsApp with payment ID ${payment.razorpay_payment_id}.`)
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = {}
    for (const [name, [valid, text]] of Object.entries(RULES)) if (!valid(form[name])) found[name] = text
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return event.target.elements[first].focus()

    setMessage("")
    setStage("paying")
    try {
      const order = await post("/api/orders/create", {
        items: cart.map(({ id, size, color, quantity }) => ({ id, size, color, quantity })),
        expectedTotal: total,
        method: payMethod,
        shipping: form,
      })
      if (!order.success) {
        if (order.prices) updatePrices(order.prices)
        return stop(order.error)
      }
      await loadRazorpay()
      new window.Razorpay({
        key: order.razorpayKeyId,
        order_id: order.razorpayOrderId,
        amount: order.amount,
        currency: "INR",
        name: "Mayra Collection",
        prefill: { name: form.name, email: user.email, contact: form.phone },
        theme: { color: "#1b5e57" },
        handler: (payment) => confirmPayment(order.orderId, payment),
        modal: { ondismiss: () => stop("Payment was not completed. Your bag is still here.") },
      }).open()
    } catch (error) {
      stop(error instanceof TypeError ? "We could not reach the shop. Check your connection and try again." : error.message)
    }
  }

  if (!ready) return null
  if (!cart.length && stage !== "confirming") {
    return (
      <div className="mt-8 border-t pt-8">
        <p className="text-lg">Your bag is empty.</p>
        <Link href="/shop" className="btn-ink mt-6">See new arrivals</Link>
      </div>
    )
  }

  const methods = [
    { id: "online", title: "Pay online", text: "UPI, card or net banking" },
    { id: "cod", title: "Cash on delivery", text: codAllowed ? `Pay ${formatPrice(COD_ADVANCE)} now and the rest at your door` : `For orders above ${formatPrice(COD_ADVANCE)}`, disabled: !codAllowed },
  ]

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid items-start gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
      <div className="space-y-12">
        <section aria-labelledby="address-title">
          <h2 id="address-title" className="sign text-3xl">Deliver to</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Full name" autoComplete="name" {...bind("name")} />
            <Field label="Phone number" type="tel" inputMode="numeric" autoComplete="tel-national" {...bind("phone")} />
            <Field className="sm:col-span-2" label="House number and street" autoComplete="street-address" {...bind("address")} />
            <Field label="Town or city" autoComplete="address-level2" {...bind("city")} />
            <Field label="State" autoComplete="address-level1" {...bind("state")} />
            <Field label="Pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" {...bind("pincode")} />
          </div>
        </section>

        <fieldset>
          <legend className="sign text-3xl">Pay with</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {methods.map((m) => (
              <label key={m.id} className={`flex gap-3 border p-4 transition-colors ${m.disabled ? "opacity-50" : "cursor-pointer hover:border-ink"} ${payMethod === m.id ? "border-ink shadow-[inset_0_0_0_1px_var(--ink)]" : "border-[#b9b5ac]"}`}>
                <input type="radio" name="method" checked={payMethod === m.id} disabled={m.disabled || busy} onChange={() => setMethod(m.id)} className="mt-1 size-4.5 shrink-0 accent-brand" />
                <span>
                  <span className="block font-semibold">{m.title}</span>
                  <span className="text-sm text-muted-foreground">{m.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <section className="bg-secondary p-6 lg:sticky lg:top-24" aria-label="Order summary">
        <ul className="max-h-72 space-y-4 overflow-y-auto">
          {cart.map((item) => (
            <li key={lineKey(item)} className="flex gap-3">
              <span className="relative h-20 w-15 shrink-0 overflow-hidden bg-linen"><Photo src={item.image} alt="" sizes="60px" /></span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold leading-snug">{item.name}</span>
                <span className="text-sm text-muted-foreground">{[item.size, item.color, `Qty ${item.quantity}`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="tabular-nums">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2.5 border-t border-[#b9b5ac] pt-5 tabular-nums">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{shipping ? formatPrice(shipping) : "Free"}</dd></div>
          <div className="flex justify-between text-xl font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          {dueOnDelivery > 0 && <div className="flex justify-between"><dt>Pay at your door</dt><dd>{formatPrice(dueOnDelivery)}</dd></div>}
        </dl>
        {message && <p role="alert" className="mt-5 font-semibold text-signal">{message}</p>}
        <button type="submit" disabled={busy} className="btn-ink mt-5 w-full">
          {stage === "confirming" ? "Confirming your order" : busy ? "Opening payment" : `Pay ${formatPrice(payNow)} now`}
        </button>
        <p className="mt-3 text-center text-sm text-muted-foreground">Payments are handled by Razorpay.</p>
      </section>
    </form>
  )
}
