"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Heart, Home, LayoutGrid, User } from "lucide-react"
import { useShop } from "@/components/client-providers"

// Phone navigation. Product and checkout pages use that space for their own button.
export default function BottomNav() {
  const pathname = usePathname()
  const { user } = useShop()
  if (/^\/(admin|product|checkout)/.test(pathname)) return null

  const items = [
    { href: "/", label: "Home", icon: Home },
    { href: "/shop", label: "Shop", icon: LayoutGrid },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: user ? "/profile" : "/login", label: user ? "Account" : "Sign in", icon: User },
  ]

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Quick links">
      <ul className="grid grid-cols-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-15 flex-col items-center justify-center gap-1 text-xs font-medium ${
                  active ? "text-brand" : "text-muted-foreground"
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
