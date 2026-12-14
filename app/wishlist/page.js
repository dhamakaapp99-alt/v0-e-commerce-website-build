"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import ProductCard from "@/components/product-card"
import { useWishlist } from "@/hooks/use-wishlist"

export default function Wishlist() {
  const { ids } = useWishlist()
  const [products, setProducts] = useState(null)
  const [error, setError] = useState("")

  // Load once; removing a heart then hides the item without another request.
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("mayra_wishlist") || "[]")
    if (!saved.length) return setProducts([])
    fetch(`/api/products?ids=${saved.join(",")}`)
      .then((r) => r.json())
      .then((data) => (data.success ? setProducts(data.products) : setError(data.error)))
      .catch(() => setError("Your wishlist could not be loaded. Check your connection and refresh."))
  }, [])

  const shown = (products || [])
    .filter((p) => ids.includes(p._id))
    .sort((a, b) => ids.indexOf(a._id) - ids.indexOf(b._id))

  return (
    <>
      <Header />
      <main className="wrap min-h-[70vh] pb-24 pt-8 md:pt-12">
        <h1 className="sign text-6xl md:text-8xl">Wishlist</h1>
        {error && <p role="alert" className="mt-6 font-semibold text-signal">{error}</p>}
        {products && shown.length === 0 && !error && (
          <div className="mt-8 border-t pt-8">
            <p className="text-lg">Tap the heart on anything you like and it will be saved here on this device.</p>
            <Link href="/shop" className="btn-ink mt-6">See new arrivals</Link>
          </div>
        )}
        <ul className="mt-8 grid grid-cols-2 gap-x-2.5 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
          {shown.map((product) => <li key={product._id}><ProductCard product={product} /></li>)}
        </ul>
      </main>
      <Footer />
    </>
  )
}
