import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ObjectId } from "mongodb"
import { Check } from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"
import Photo from "@/components/photo"
import { getUser } from "@/lib/auth"
import { getDatabase } from "@/lib/mongodb"
import { WHATSAPP, formatPrice } from "@/lib/store"

export const metadata = { title: "Your order", robots: { index: false } }

const STEPS = [
  ["confirmed", "Confirmed"],
  ["shipped", "On its way"],
  ["delivered", "Delivered"],
]

export default async function OrderPage({ params, searchParams }) {
  const { id } = await params
  const user = await getUser()
  if (!user) redirect(`/login?next=/orders/${encodeURIComponent(id)}`)
  if (!ObjectId.isValid(id)) notFound()
  const order = await (await getDatabase()).collection("orders").findOne({ _id: new ObjectId(id), userId: user.id })
  if (!order) notFound()

  const placed = (await searchParams).placed && order.paymentStatus === "captured"
  const reached = STEPS.findIndex(([status]) => status === order.status)
  const number = String(order._id).slice(-8).toUpperCase()
  const address = order.shippingAddress
  const heading = placed ? "It's yours" : order.status === "cancelled" ? "Order cancelled" : order.status === "pending" ? "Payment pending" : "Your order"

  return (
    <>
      <Header />
      <main className="wrap min-h-[70vh] max-w-4xl pb-24 pt-10 md:pt-16">
        <h1 className="line-mask sign text-6xl md:text-8xl"><span>{heading}</span></h1>
        <p className="mt-4 text-lg">
          {placed && "Thank you. We have your order and will pack it soon. "}
          {order.status === "pending" && "This order was not paid for, so we have not packed it. "}
          Order number <strong>{number}</strong>, placed {order.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}.
        </p>

        {reached >= 0 && (
          <ol className="mt-10 grid grid-cols-3">
            {STEPS.map(([status, label], i) => (
              <li key={status} aria-current={i === reached ? "step" : undefined} className={i > reached ? "text-muted-foreground" : "font-semibold"}>
                <span className="mb-3 flex items-center">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-full border-2 ${i <= reached ? "border-brand bg-brand text-white" : "border-[#b9b5ac]"}`}>
                    {i <= reached && <Check size={17} strokeWidth={3} />}
                  </span>
                  {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 ${i < reached ? "bg-brand" : "bg-[#b9b5ac]"}`} />}
                </span>
                {label}
              </li>
            ))}
          </ol>
        )}

        <ul className="mt-10 divide-y border-y">
          {order.items.map((item, i) => (
            <li key={i} className="flex gap-4 py-4">
              <span className="relative h-24 w-18 shrink-0 overflow-hidden bg-linen"><Photo src={item.image} alt="" sizes="72px" /></span>
              <span className="flex-1">
                <span className="block font-semibold">{item.name}</span>
                <span className="text-sm text-muted-foreground">{[item.size && `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="font-semibold tabular-nums">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="font-bold">Deliver to</h2>
            <p className="mt-2 leading-relaxed">
              {address.name}<br />{address.address}<br />{address.city}, {address.state} {address.pincode}<br />{order.customerPhone}
            </p>
          </div>
          <dl className="space-y-2 tabular-nums">
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd></div>
            <div className="flex justify-between text-xl font-bold"><dt>Total</dt><dd>{formatPrice(order.totalAmount)}</dd></div>
            {order.paymentStatus === "captured" && <div className="flex justify-between"><dt>Paid online</dt><dd>{formatPrice(order.payNow)}</dd></div>}
            {order.dueOnDelivery > 0 && <div className="flex justify-between"><dt>Pay at your door</dt><dd>{formatPrice(order.dueOnDelivery)}</dd></div>}
          </dl>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/shop" className="btn-ink">Keep shopping</Link>
          <a href={`${WHATSAPP}?text=${encodeURIComponent(`Hi, I need help with order ${number}.`)}`} target="_blank" rel="noopener noreferrer" className="btn-line">Get help on WhatsApp</a>
        </div>
      </main>
      <Footer />
    </>
  )
}
