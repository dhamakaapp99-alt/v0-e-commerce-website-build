import Link from "next/link"
import Image from "@/components/img"
import Header from "@/components/header"
import Footer from "@/components/footer"
import HeroSlider from "@/components/hero-slider"
import ProductRail from "@/components/product-rail"
import Reveal from "@/components/reveal"
import SignStrip from "@/components/sign-strip"
import StoreCarousel from "@/components/store-carousel"
import { listProducts } from "@/lib/products"

export const dynamic = "force-dynamic"

// The big and wide tiles make the 4-column grid fill exactly three rows.
const TILES = [
  { slug: "shirts", name: "Shirts", image: "shirts", size: "col-span-2 md:row-span-2", big: true },
  { slug: "t-shirts", name: "T-Shirts", image: "tees" },
  { slug: "jeans", name: "Jeans", image: "jeans" },
  { slug: "jackets", name: "Jackets", image: "jacket", size: "col-span-2", focus: "50% 22%" },
  { slug: "suits", name: "Suits", image: "suit", size: "col-span-2", focus: "50% 22%" },
  { slug: "accessories", name: "Accessories", image: "accessories", size: "col-span-2" },
]

const MOODS = [
  { title: "Dress up", text: "Suits and blazers for weddings, Eid, Diwali and the office.", href: "/shop?category=suits", cta: "Shop suits", image: "suit-walk", focus: "50% 25%" },
  { title: "Dress down", text: "Tees and jeans that get worn every week.", href: "/shop?category=t-shirts", cta: "Shop t-shirts", image: "casual", focus: "50% 20%" },
]

const load = (params) =>
  listProducts(params)
    .then((result) => result.products)
    .catch((error) => {
      console.error("Home products", error)
      return []
    })

export default async function Home() {
  const [latest, sale] = await Promise.all([load({ limit: 10 }), load({ limit: 10, sale: true })])

  return (
    <>
      <Header />
      <main>
        <HeroSlider />
        <SignStrip />

        <div className="pt-20 md:pt-28">
          <ProductRail title="Just landed" href="/shop" products={latest} />
        </div>

        <section className="wrap pt-20 md:pt-32">
          <h2 className="sign text-5xl md:text-7xl">Find your rack</h2>
          <div className="mt-7 grid auto-rows-[56vw] grid-cols-2 gap-2 md:mt-10 md:auto-rows-[24vw] md:grid-cols-4 md:gap-3 2xl:auto-rows-[345px]">
            {TILES.map((tile, i) => (
              <Reveal key={tile.slug} delay={(i % 4) * 0.06} className={tile.size || ""}>
                <Link href={`/shop?category=${tile.slug}`} className="on-dark group relative block h-full overflow-hidden bg-ink text-white">
                  <Image
                    src={`/banners/${tile.image}.webp`}
                    alt=""
                    fill
                    sizes={tile.size ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                    className="object-cover transition-transform duration-1000 ease-cloth group-hover:scale-105"
                    style={{ objectPosition: tile.focus }}
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent to-55%" />
                  <span className={`sign absolute bottom-3 left-4 md:bottom-5 md:left-5 ${tile.big ? "text-6xl md:text-8xl" : "text-3xl md:text-5xl"}`}>
                    {tile.name}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {sale.length > 0 && (
          <div className="pt-20 md:pt-32">
            <ProductRail title="On sale" href="/shop?sale=1" products={sale} />
          </div>
        )}

        <section className="mt-20 flex flex-col md:mt-32 md:h-[85vh] md:min-h-[560px] md:flex-row" aria-label="Shop by occasion">
          {MOODS.map((mood) => (
            <Link
              key={mood.title}
              href={mood.href}
              className="on-dark group relative flex h-[75vw] min-h-[340px] items-end overflow-hidden bg-ink text-white transition-[flex-grow] duration-700 ease-cloth md:h-auto md:flex-1 md:hover:flex-[1.6]"
            >
              <Image src={`/banners/${mood.image}.webp`} alt="" fill sizes="(min-width: 768px) 65vw, 100vw" className="object-cover" style={{ objectPosition: mood.focus }} />
              <span className="absolute inset-0 bg-linear-to-t from-black/80 to-black/5 to-70%" />
              <span className="relative p-5 md:p-10">
                <span className="sign block whitespace-nowrap text-6xl lg:text-8xl">{mood.title}</span>
                <span className="mt-3 block max-w-[32ch] text-lg">{mood.text}</span>
                <span className="link mt-4 inline-flex min-h-11 items-center font-semibold">{mood.cta}</span>
              </span>
            </Link>
          ))}
        </section>

        <section className="wrap py-20 md:py-32">
          <h2 className="sign text-5xl md:text-7xl">Come try it on</h2>
          <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
            Feel the fabric and check your size at any of our three stores.
          </p>
          <div className="mt-10 md:mt-14">
            <StoreCarousel />
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
