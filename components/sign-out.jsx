"use client"

import { useRouter } from "next/navigation"
import { useShop } from "@/components/client-providers"

export default function SignOut() {
  const router = useRouter()
  const { signOut } = useShop()
  return (
    <button type="button" onClick={async () => { await signOut(); router.push("/") }} className="btn-line">
      Sign out
    </button>
  )
}
