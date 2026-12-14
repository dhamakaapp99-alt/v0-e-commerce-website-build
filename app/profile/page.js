import Link from "next/link"
import { redirect } from "next/navigation"
import Header from "@/components/header"
import Footer from "@/components/footer"
import SignOut from "@/components/sign-out"
import { getUser } from "@/lib/auth"
import { getDatabase } from "@/lib/mongodb"
import { formatPrice } from "@/lib/store"

export const metadata = { title: "My account", robots: { index: false } }

const LABELS = { confirmed: "Confirmed", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" }

export default async function Profile() {
  const user = await getUser()
  if (!user) redirect("/login?next=/profile")
  const orders = await (await getDatabase())
    .collection("orders")
    .find({ userId: user.id, paymentStatus: "captured" })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()

  return (
    <>
      <Header />
      <main className="wrap min-h-[70vh] pb-24 pt-8 md:pt-12">
        <h1 className="sign text-6xl [overflow-wrap:anywhere] md:text-8xl">Hi, {user.name.split(" ")[0]}</h1>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_320px]">
          <section>
            <h2 className="text-xl font-bold">Orders</h2>
            {orders.length === 0 ? (
              <div className="mt-4 border-t pt-6">
                <p>You have not ordered yet.</p>
                <Link href="/shop" className="btn-ink mt-5">See new arrivals</Link>
              </div>
            ) : (
              <ul className="mt-4 divide-y border-y">
                {orders.map((order) => (
                  <li key={String(order._id)}>
                    <Link href={`/orders/${order._id}`} className="flex items-center justify-between gap-4 py-5 hover:text-brand">
                      <span>
                        <span className="block font-semibold">{order.items.map((i) => i.name).join(", ")}</span>
                        <span className="text-sm text-muted-foreground">
                          {order.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}, {LABELS[order.status] || order.status}
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums">{formatPrice(order.totalAmount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="text-xl font-bold">Your details</h2>
            <p className="mb-6 mt-4 border-t pt-5 leading-relaxed">{user.name}<br />{user.email}<br />{user.phone}</p>
            <SignOut />
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
