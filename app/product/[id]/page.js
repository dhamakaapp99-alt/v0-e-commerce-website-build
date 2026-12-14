import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import Header from "@/components/header"
import Footer from "@/components/footer"
import Gallery from "@/components/gallery"
import ProductBuy from "@/components/product-buy"
import ProductRail from "@/components/product-rail"
import { getProduct, getRelated } from "@/lib/products"
import { COD_ADVANCE, FREE_SHIPPING_OVER, SHIPPING_FEE, discountPercent, findCategory, formatPrice } from "@/lib/store"

const loadProduct = cache(getProduct)

export async function generateMetadata({ params }) {
  const product = await loadProduct((await params).id)
  if (!product) return { title: "Product not found" }
  return {
    title: product.name,
    description: product.description.slice(0, 155) || `${product.name} for ${formatPrice(product.price)} at Mayra Collection.`,
    alternates: { canonical: `/product/${product._id}` },
    openGraph: { title: product.name, images: product.images.slice(0, 1) },
  }
}

function Detail({ title, children, open }) {
  return (
    <details open={open} className="group border-b">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <span className="text-2xl font-normal leading-none transition-transform duration-300 group-open:rotate-45" aria-hidden="true">+</span>
      </summary>
      <div className="pb-5 leading-relaxed text-muted-foreground">{children}</div>
    </details>
  )
}

export default async function ProductPage({ params }) {
  const product = await loadProduct((await params).id)
  if (!product) notFound()
  const related = await getRelated(product)
  const category = findCategory(product.category)
  const off = discountPercent(product)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: { "@type": "Brand", name: "Mayra Collection" },
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "INR",
      availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header />
      <main className="pb-24">
        <div className="mx-auto grid max-w-[1440px] md:grid-cols-[1.35fr_1fr] md:gap-10 md:px-8 md:pt-6 lg:gap-16">
          <Gallery images={product.images} name={product.name} />
          <div className="px-4 pt-6 md:px-0 md:pt-0">
            <div className="md:sticky md:top-24">
              {category && (
                <Link href={`/shop?category=${category.slug}`} className="link inline-flex min-h-11 items-center text-sm font-semibold text-brand">
                  {category.name}
                </Link>
              )}
              <h1 className="sign text-4xl md:text-5xl lg:text-6xl">{product.name}</h1>
              <p className="mb-7 mt-4 flex flex-wrap items-baseline gap-x-3 tabular-nums">
                <span className="text-2xl font-bold">{formatPrice(product.price)}</span>
                {off > 0 && (
                  <>
                    <s className="text-muted-foreground"><span className="sr-only">MRP </span>{formatPrice(product.originalPrice)}</s>
                    <span className="font-bold text-signal">{off}% off</span>
                  </>
                )}
              </p>
              <ProductBuy product={product} />
              <div className="mt-6 border-t">
                {product.description && (
                  <Detail title="About this piece" open>
                    <p className="whitespace-pre-line">{product.description}</p>
                  </Detail>
                )}
                <Detail title="Delivery">
                  Usually arrives in 3 to 5 working days. Free over {formatPrice(FREE_SHIPPING_OVER)}, otherwise {formatPrice(SHIPPING_FEE)}.
                  Cash on delivery needs {formatPrice(COD_ADVANCE)} paid online first.
                </Detail>
                <Detail title="Returns">
                  Return or exchange within 7 days of delivery. <Link href="/returns" className="link text-ink">How returns work</Link>
                </Detail>
              </div>
            </div>
          </div>
        </div>
        {related.length > 0 && (
          <div className="mt-20 md:mt-28">
            <ProductRail title="You may also like" products={related} />
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
