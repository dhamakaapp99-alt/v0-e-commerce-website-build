import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap flex min-h-[70vh] flex-col items-start justify-center py-20">
        <h1 className="sign text-6xl md:text-9xl">Not on this rack</h1>
        <p className="mt-4 text-lg">This page or product is no longer here.</p>
        <Link href="/shop" className="btn-ink mt-7">See new arrivals</Link>
      </main>
      <Footer />
    </>
  )
}
