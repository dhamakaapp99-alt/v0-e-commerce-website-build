"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Field from "@/components/field"

export default function AdminLogin() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(event.target))),
      })
      const data = await response.json()
      if (data.success) {
        router.replace("/admin")
        router.refresh()
        return
      }
      setError(data.error)
    } catch {
      setError("Could not reach the shop. Check your connection and try again.")
    }
    setBusy(false)
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-secondary px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 bg-white p-7">
        <h1 className="sign text-4xl">Mayra admin</h1>
        <Field label="Email" name="email" type="email" autoComplete="username" />
        <Field label="Password" name="password" type="password" autoComplete="current-password" />
        {error && <p role="alert" className="font-semibold text-signal">{error}</p>}
        <button type="submit" disabled={busy} className="btn-ink w-full">{busy ? "Please wait" : "Sign in"}</button>
      </form>
    </main>
  )
}
