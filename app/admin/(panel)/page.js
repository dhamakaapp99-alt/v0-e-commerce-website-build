"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import { formatPrice } from "@/lib/store"
import Photo from "@/components/photo"

const TABS = [
  { id: "captured", label: "Paid orders" },
  { id: "pending", label: "Unpaid orders" },
  { id: "products", label: "Products" },
]

export default function AdminDashboard() {
  const [tab, setTab] = useState("captured")
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [stats, setStats] = useState(null)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    setError("")
    setData(null)
    try {
      const url = tab === "products" ? `/api/admin/products?page=${page}` : `/api/admin/orders?status=${tab}&page=${page}`
      const result = await (await fetch(url)).json()
      if (!result.success) return setError(result.error)
      setData({ ...result, tab })
      if (result.stats) setStats(result.stats)
    } catch {
      setError("Could not load this list. Check your connection and refresh.")
    }
  }, [tab, page])

  useEffect(() => {
    load()
  }, [load])

  const remove = async (product) => {
    if (!confirm(`Delete ${product.name}? This cannot be undone.`)) return
    const result = await (await fetch(`/api/admin/products?id=${product._id}`, { method: "DELETE" })).json()
    result.success ? load() : setError(result.error)
  }

  const shown = data?.tab === tab ? data : null

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {[
            ["Sales", stats && formatPrice(stats.sales)],
            ["Paid orders", stats?.orders],
            ["Products", stats?.products],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-3xl font-bold tabular-nums">{value ?? "…"}</dd>
            </div>
          ))}
        </dl>
        <Link href="/admin/products/new" className="btn-ink"><Plus size={18} /> Add product</Link>
      </div>

      <div className="mt-8 flex gap-6 overflow-x-auto border-b border-[#b9b5ac]" role="group" aria-label="Show">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => {
              setTab(t.id)
              setPage(1)
            }}
            className="h-12 whitespace-nowrap border-b-[3px] border-transparent font-semibold text-muted-foreground aria-pressed:border-ink aria-pressed:text-ink"
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 font-semibold text-signal">{error}</p>}
      {!shown && !error && <p className="mt-6 text-muted-foreground">Loading</p>}

      {shown?.orders && (
        <ul className="mt-5 space-y-2">
          {shown.orders.length === 0 && <li className="py-8">{tab === "captured" ? "No paid orders yet." : "No unpaid orders."}</li>}
          {shown.orders.map((order) => (
            <li key={order._id}>
              <Link href={`/admin/orders/${order._id}`} className="grid gap-2 bg-white p-4 hover:shadow-[inset_0_0_0_1px_var(--ink)] sm:grid-cols-[1fr_auto]">
                <span className="min-w-0">
                  <span className="block font-semibold">{order.shippingAddress?.name || order.customerEmail}, {order.shippingAddress?.city}</span>
                  <span className="block truncate text-sm text-muted-foreground">{order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</span>
                  {order.stockShort?.length > 0 && <span className="text-sm font-semibold text-signal">Not enough stock: {order.stockShort.join(", ")}</span>}
                </span>
                <span className="sm:text-right">
                  <span className="block font-bold tabular-nums">{formatPrice(order.totalAmount)}</span>
                  <span className="text-sm capitalize text-muted-foreground">
                    {order.status}{order.dueOnDelivery > 0 && `, collect ${formatPrice(order.dueOnDelivery)}`}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {shown?.products && (
        <ul className="mt-5 space-y-2">
          {shown.products.length === 0 && <li className="py-8">No products yet. Add your first one.</li>}
          {shown.products.map((product) => (
            <li key={product._id} className="flex flex-wrap items-center gap-4 bg-white p-3">
              <span className="relative h-16 w-12 shrink-0 overflow-hidden bg-linen"><Photo src={product.images[0]} alt="" sizes="48px" /></span>
              <span className="min-w-40 flex-1">
                <span className="block font-semibold">{product.name}</span>
                <span className="text-sm text-muted-foreground">{product.category}</span>
              </span>
              <span className="w-24 font-semibold tabular-nums">{formatPrice(product.price)}</span>
              <span className={`w-24 text-sm ${product.stock ? "" : "font-semibold text-signal"}`}>{product.stock ? `${product.stock} in stock` : "Sold out"}</span>
              <span className="flex gap-5 pr-2">
                <Link href={`/admin/products/${product._id}`} className="link flex min-h-11 items-center">Edit</Link>
                <button type="button" onClick={() => remove(product)} className="link min-h-11 text-signal">Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {shown?.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-line">Previous</button>
          <span>Page {page} of {shown.pages}</span>
          <button type="button" disabled={page >= shown.pages} onClick={() => setPage(page + 1)} className="btn-line">Next</button>
        </div>
      )}
    </>
  )
}
