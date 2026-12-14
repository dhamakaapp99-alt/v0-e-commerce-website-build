import Link from "next/link"
import { notFound } from "next/navigation"
import { ObjectId } from "mongodb"
import OrderStatus from "@/components/order-status"
import { getDatabase } from "@/lib/mongodb"
import { formatPrice } from "@/lib/store"

function Panel({ title, children }) {
  return (
    <section className="bg-white p-5">
      <h2 className="mb-3 font-bold">{title}</h2>
      {children}
    </section>
  )
}

export default async function OrderDetail({ params }) {
  const { id } = await params
  if (!ObjectId.isValid(id)) notFound()
  const order = await (await getDatabase()).collection("orders").findOne({ _id: new ObjectId(id) })
  if (!order) notFound()
  const address = order.shippingAddress || {}
  const paid = order.paymentStatus === "captured"

  return (
    <div className="space-y-3">
      <Link href="/admin" className="link inline-flex min-h-11 items-center">Back to orders</Link>
      <h1 className="sign pb-3 text-5xl">Order {String(order._id).slice(-8)}</h1>
      {order.stockShort?.length > 0 && (
        <p role="alert" className="bg-signal p-4 font-semibold text-white">Not enough stock for: {order.stockShort.join(", ")}. Contact the customer.</p>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <Panel title="Deliver to">
          <p className="leading-relaxed">
            {address.name}<br />{address.address}<br />{address.city}, {address.state} {address.pincode}<br />
            <a className="link" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a><br />
            <a className="link break-all" href={`mailto:${order.customerEmail}`}>{order.customerEmail}</a>
          </p>
        </Panel>
        <Panel title="Payment">
          <dl className="space-y-2 tabular-nums">
            <div className="flex justify-between"><dt>Total</dt><dd className="font-bold">{formatPrice(order.totalAmount)}</dd></div>
            <div className="flex justify-between"><dt>{paid ? "Paid online" : "Not paid yet"}</dt><dd>{formatPrice(order.payNow ?? order.totalAmount)}</dd></div>
            {order.dueOnDelivery > 0 && <div className="flex justify-between font-bold text-signal"><dt>Collect at the door</dt><dd>{formatPrice(order.dueOnDelivery)}</dd></div>}
            <div className="flex justify-between gap-4 text-sm text-muted-foreground"><dt>Razorpay payment</dt><dd className="break-all">{order.razorpayPaymentId || "None"}</dd></div>
            <div className="flex justify-between text-sm text-muted-foreground"><dt>Placed</dt><dd>{order.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</dd></div>
          </dl>
        </Panel>
      </div>
      <Panel title="Items">
        <ul className="divide-y">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-4 py-3">
              <span>
                <span className="font-semibold">{item.name}</span>
                <span className="block text-sm text-muted-foreground">{[item.size && `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="tabular-nums">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Status"><OrderStatus id={id} status={order.status} /></Panel>
    </div>
  )
}
