"use client"

import { useState } from "react"

const STATUSES = ["confirmed", "shipped", "delivered", "cancelled"]

export default function OrderStatus({ id, status }) {
  const [current, setCurrent] = useState(status)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const change = async (next) => {
    setBusy(true)
    setError("")
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      })
      const data = await response.json()
      data.success ? setCurrent(next) : setError(data.error)
    } catch {
      setError("Could not update. Check your connection and try again.")
    }
    setBusy(false)
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={current === s} disabled={busy || current === s} onClick={() => change(s)} className="h-11 border border-[#b9b5ac] px-4 font-semibold capitalize hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">
            {s}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 font-semibold text-signal">{error}</p>}
    </>
  )
}
