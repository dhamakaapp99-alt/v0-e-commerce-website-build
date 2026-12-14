"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AdminBar() {
  const router = useRouter()
  const signOut = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    router.replace("/admin/login")
    router.refresh()
  }
  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <Link href="/admin" className="sign text-2xl">Mayra admin</Link>
        <Link href="/" className="link ml-auto flex min-h-11 items-center text-sm">View shop</Link>
        <button type="button" onClick={signOut} className="link min-h-11 text-sm">Sign out</button>
      </div>
    </header>
  )
}
