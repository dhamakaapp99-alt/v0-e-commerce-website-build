"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "@/components/img"
import { useRouter } from "next/navigation"
import Field from "@/components/field"
import { useShop } from "@/components/client-providers"

export default function AuthForm({ mode, next }) {
  const router = useRouter()
  const { setUser } = useShop()
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const signup = mode === "signup"
  const other = `${signup ? "/login" : "/signup"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(event.target))),
      })
      const data = await response.json()
      if (data.success) {
        setUser(data.user)
        router.replace(next)
        router.refresh()
        return
      }
      setError(data.error)
    } catch {
      setError("We could not reach the shop. Check your connection and try again.")
    }
    setBusy(false)
  }

  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <div className="relative overflow-hidden bg-ink max-md:hidden">
        <Image src={`/banners/${signup ? "tee" : "jacket"}.webp`} alt="" fill priority sizes="50vw" className="drift object-cover object-top" />
      </div>
      <div className="flex flex-col px-5 pb-24 pt-5 md:px-12 md:pb-10">
        <Link href="/" className="self-start" aria-label="Mayra Collection home">
          <img src="/logo-mark.png" alt="Mayra Collection" width={250} height={163} className="h-14 w-auto" />
        </Link>
        <div className="my-auto w-full max-w-md py-10">
          <h1 className="sign text-6xl">{signup ? "Join us" : "Welcome back"}</h1>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {signup && <Field label="Full name" name="name" autoComplete="name" maxLength={80} />}
            <Field label="Email" name="email" type="email" autoComplete="email" />
            {signup && <Field label="Phone number" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" />}
            <div>
              <Field
                label={signup ? "Password (at least 8 characters)" : "Password"}
                name="password"
                type={show ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
              />
              <label className="mt-1 inline-flex min-h-11 items-center gap-2.5 text-sm">
                <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-4.5 accent-brand" />
                Show password
              </label>
            </div>
            {error && <p role="alert" className="font-semibold text-signal">{error}</p>}
            <button type="submit" disabled={busy} className="btn-ink w-full">
              {busy ? "Please wait" : signup ? "Create account" : "Sign in"}
            </button>
          </form>
          <p className="mt-6">
            {signup ? "Already have an account? " : "New here? "}
            <Link href={other} className="link font-semibold">{signup ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
