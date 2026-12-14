"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import CartDrawer from "@/components/cart-drawer"
import SearchPanel from "@/components/search-panel"

const ShopContext = createContext(null)

export const useShop = () => useContext(ShopContext)

export default function ClientProviders({ children }) {
  const [user, setUser] = useState(null)
  const [panel, setPanel] = useState(null) // "cart", "search" or null

  useEffect(() => {
    // Older versions of this site saved passwords in the browser. Remove them.
    localStorage.removeItem("user")
    localStorage.removeItem("isLoggedIn")

    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => setUser(data.user))
      .catch(() => {})
  }, [])

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, setUser, signOut, panel, setPanel }), [user, signOut, panel])

  return (
    <ShopContext.Provider value={value}>
      {children}
      <CartDrawer />
      <SearchPanel />
    </ShopContext.Provider>
  )
}
