"use client"

import { useRef } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import ProductCard from "@/components/product-card"
import Reveal from "@/components/reveal"

export default function ProductRail({ title, href, linkLabel = "See all", products }) {
  const rail = useRef(null)
  const move = (direction) => rail.current.scrollBy({ left: direction * rail.current.clientWidth * 0.8, behavior: "smooth" })
  if (!products.length) return null

  return (
    <section>
      <div className="wrap flex items-end justify-between gap-4">
        <h2 className="sign text-5xl md:text-7xl">{title}</h2>
        <div className="flex items-center gap-1">
          {href && (
            <Link href={href} className="link flex min-h-11 items-center whitespace-nowrap font-semibold md:mr-4">
              {linkLabel}
            </Link>
          )}
          <button type="button" onClick={() => move(-1)} aria-label={`Scroll ${title} back`} className="grid size-11 place-items-center border border-ink hover:bg-ink hover:text-white max-md:hidden">
            <ArrowLeft size={20} />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={`Scroll ${title} forward`} className="grid size-11 place-items-center border border-ink hover:bg-ink hover:text-white max-md:hidden">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      <div
        ref={rail}
        className="rail mt-7 gap-3 px-4 pb-2 [scroll-padding-inline:1rem] md:mt-10 md:gap-5 md:px-8 md:[scroll-padding-inline:2rem] 2xl:px-[calc((100vw-1440px)/2+2rem)]"
      >
        {products.map((product, i) => (
          <Reveal key={product._id} delay={Math.min(i, 4) * 0.07} className="w-[62vw] shrink-0 snap-start sm:w-[38vw] lg:w-[23vw] 2xl:w-[330px]">
            <ProductCard product={product} sizes="(min-width: 1024px) 23vw, (min-width: 640px) 38vw, 62vw" />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
