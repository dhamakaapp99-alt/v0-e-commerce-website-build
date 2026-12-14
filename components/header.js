"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react"
import { useCart } from "@/hooks/use-cart"
import { useWishlist } from "@/hooks/use-wishlist"
import { CATEGORIES, STORES } from "@/lib/store"
import { useShop } from "@/components/client-providers"

const NAV = [
  { href: "/shop", label: "New in" },
  { href: "/shop?category=shirts", label: "Shirts" },
  { href: "/shop?category=t-shirts", label: "T-Shirts" },
  { href: "/shop?category=jeans", label: "Jeans" },
  { href: "/shop?category=jackets", label: "Jackets" },
  { href: "/shop?category=suits", label: "Suits" },
  { href: "/shop?sale=1", label: "Sale", sale: true },
]

function MobileMenu() {
  const [open, setOpen] = useState(false)
  const { user } = useShop()
  const close = () => setOpen(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="-ml-2 grid size-11 place-items-center lg:hidden" aria-label="Open menu">
        <Menu size={24} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[60] bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="panel-left fixed inset-y-0 left-0 z-[60] flex w-[88%] max-w-sm flex-col overflow-y-auto bg-white p-5 outline-none"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Close className="-ml-2 grid size-11 place-items-center" aria-label="Close menu">
            <X size={24} />
          </Dialog.Close>
          <nav className="mt-4 flex flex-col" aria-label="Shop">
            {[{ href: "/shop", name: "New in" }, ...CATEGORIES.map((c) => ({ href: `/shop?category=${c.slug}`, name: c.name }))].map(
              (item, i) => (
                <Link key={item.href} href={item.href} onClick={close} className="line-mask sign py-1 text-[2.1rem] hover:text-brand">
                  <span style={{ "--delay": `${0.1 + i * 0.035}s` }}>{item.name}</span>
                </Link>
              ),
            )}
            <Link href="/shop?sale=1" onClick={close} className="line-mask sign py-1 text-[2.1rem] text-signal">
              <span style={{ "--delay": "0.42s" }}>Sale</span>
            </Link>
          </nav>
          <div className="mt-auto flex flex-col pt-8 font-medium">
            {[
              [user ? "/profile" : "/login", user ? "My account" : "Sign in"],
              ["/wishlist", "Wishlist"],
              ["/contact", `Stores in ${STORES.map((s) => s.name).join(", ")}`],
            ].map(([href, label]) => (
              <Link key={href} href={href} onClick={close} className="flex min-h-11 items-center border-t">
                {label}
              </Link>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Count({ value }) {
  if (!value) return null
  return (
    <span
      key={value}
      className="pop absolute right-0 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-signal px-1 text-[11px] font-bold text-white"
    >
      {value}
    </span>
  )
}

export default function Header() {
  const pathname = usePathname()
  const { user, setPanel } = useShop()
  const { count } = useCart()
  const { ids } = useWishlist()
  const [atTop, setAtTop] = useState(true)
  const [hidden, setHidden] = useState(false)
  const overHero = pathname === "/" && atTop

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setAtTop(y < 40)
      // Ignore tiny movements so the bar does not flicker.
      if (Math.abs(y - last) > 8) {
        setHidden(y > last && y > 240)
        last = y
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const icon = "relative grid size-11 place-items-center"

  return (
    <header
      className={`${pathname === "/" ? "fixed" : "sticky"} inset-x-0 top-0 z-50 transition-[transform,background-color,color] duration-400 ease-cloth focus-within:translate-y-0 ${
        hidden ? "-translate-y-full" : ""
      } ${overHero ? "on-dark bg-transparent text-white" : "border-b bg-white text-ink"}`}
    >
      <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center">
        <div className="flex items-center">
          <MobileMenu />
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex min-h-11 items-center text-[15px] font-semibold ${
                  item.sale && !overHero ? "text-signal" : ""
                }`}
              >
                {item.label}
                <span className="absolute inset-x-0 bottom-2 h-0.5 origin-left scale-x-0 bg-current transition-transform duration-400 ease-cloth group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>
        </div>

        <Link href="/" aria-label="Mayra Collection home" className="block">
          <img
            src={overHero ? "/logo-mark-white.png" : "/logo-mark.png"}
            alt="Mayra Collection"
            width={250}
            height={163}
            className="h-12 w-auto"
          />
        </Link>

        <div className="-mr-2 flex items-center justify-end">
          <button type="button" className={icon} onClick={() => setPanel("search")} aria-label="Search">
            <Search size={21} />
          </button>
          <Link href={user ? "/profile" : "/login"} className={`${icon} max-md:hidden`} aria-label={user ? "My account" : "Sign in"}>
            <User size={21} />
          </Link>
          <Link href="/wishlist" className={`${icon} max-md:hidden`} aria-label={`Wishlist, ${ids.length} items`}>
            <Heart size={21} />
            <Count value={ids.length} />
          </Link>
          <button type="button" className={icon} onClick={() => setPanel("cart")} aria-label={`Open bag, ${count} items`}>
            <ShoppingBag size={21} />
            <Count value={count} />
          </button>
        </div>
      </div>
    </header>
  )
}
