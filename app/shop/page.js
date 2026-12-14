import Link from "next/link"
import Header from "@/components/header"
import Footer from "@/components/footer"
import ProductCard from "@/components/product-card"
import Reveal from "@/components/reveal"
import ShopBrowser from "@/components/shop-browser"
import { listProducts } from "@/lib/products"
import { findCategory } from "@/lib/store"

const titleFor = ({ q, category, sale }) => {
  if (q) return `“${String(q).slice(0, 40)}”`
  const name = findCategory(category)?.name
  if (sale) return name ? `${name} on sale` : "On sale"
  return name || "New in"
}

export async function generateMetadata({ searchParams }) {
  const params = await searchParams
  const category = findCategory(params.category)
  return {
    title: titleFor(params),
    alternates: { canonical: category ? `/shop?category=${category.slug}` : "/shop" },
    robots: params.q ? { index: false } : undefined,
  }
}

export default async function Shop({ searchParams }) {
  const params = await searchParams
  const { products, total, pages, page } = await listProducts(params)

  const pageUrl = (n) => `/shop?${new URLSearchParams({ ...params, page: n })}`

  return (
    <>
      <Header />
      <main className="min-h-[80vh] pb-16">
        <ShopBrowser title={titleFor(params)} total={total}>
          <ul className="grid grid-cols-2 gap-x-2.5 gap-y-8 md:grid-cols-3 md:gap-x-5 md:gap-y-12 xl:grid-cols-4">
            {products.map((product, i) => (
              <Reveal as="li" key={product._id} delay={(i % 4) * 0.06}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </ul>
          {pages > 1 && (
            <nav className="mt-14 flex items-center justify-center gap-4" aria-label="Pages">
              {page > 1 && <Link href={pageUrl(page - 1)} className="btn-line">Previous</Link>}
              <span className="tabular-nums">Page {page} of {pages}</span>
              {page < pages && <Link href={pageUrl(page + 1)} className="btn-line">Next</Link>}
            </nav>
          )}
        </ShopBrowser>
      </main>
      <Footer />
    </>
  )
}
