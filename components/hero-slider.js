"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "@/components/img"
import { Pause, Play } from "lucide-react"

const SLIDES = [
  {
    tab: "Shirts",
    lines: ["Shirts that", "stand out"],
    href: "/shop?category=shirts",
    cta: "Shop shirts",
    image: "/banners/shirt.webp",
    alt: "Man in a sky blue formal shirt, tie and sunglasses",
    color: "#3a3029",
    focus: "50% 18%",
  },
  {
    tab: "T-Shirts",
    lines: ["Tees that", "go anywhere"],
    href: "/shop?category=t-shirts",
    cta: "Shop t-shirts",
    image: "/banners/tee.webp",
    alt: "Bearded man in an olive green t-shirt",
    color: "#1d2825",
    focus: "50% 20%",
  },
  {
    tab: "Denim",
    lines: ["Denim for", "every day"],
    href: "/shop?category=jeans",
    cta: "Shop jeans",
    image: "/banners/street.webp",
    alt: "Man in a pink sweatshirt and ripped blue jeans",
    color: "#2d3336",
    focus: "50% 20%",
  },
]

export default function HeroSlider() {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const slide = SLIDES[current]

  return (
    <section
      aria-label="Featured collections"
      className="on-dark relative h-[calc(100svh-3.75rem)] min-h-[560px] overflow-hidden text-white transition-colors duration-1000 md:h-svh md:min-h-[620px]"
      style={{ backgroundColor: slide.color }}
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.tab}
          aria-hidden={i !== current}
          className={`absolute inset-0 transition-opacity duration-1000 md:left-[38%] ${i === current ? "opacity-100" : "opacity-0"}`}
        >
          <div className="absolute inset-0 md:[mask-image:linear-gradient(to_right,transparent,black_38%)]">
            <Image
              key={i === current ? "on" : "off"}
              src={s.image}
              alt={s.alt}
              fill
              priority={i === 0}
              sizes="(min-width: 768px) 62vw, 100vw"
              className={`object-cover ${i === current ? "drift" : ""}`}
              style={{ objectPosition: s.focus }}
            />
          </div>
        </div>
      ))}
      <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 via-55% to-black/35 md:from-black/45 md:via-transparent md:to-black/20" />

      <div className="wrap relative flex h-full flex-col justify-end pb-20 md:pb-28">
        <h1 key={current} className="sign text-[clamp(3.4rem,10.5vw,10.5rem)]">
          {slide.lines.map((line, i) => (
            <span key={line} className="line-mask">
              <span style={{ "--delay": `${0.15 + i * 0.12}s` }}>{line}</span>
            </span>
          ))}
        </h1>

        <div className="mt-6 flex flex-col gap-7 md:mt-8 md:flex-row md:items-center md:gap-12">
          <Link href={slide.href} className="btn-white self-start">
            {slide.cta}
          </Link>

          <div className="flex items-center gap-3">
            {SLIDES.map((s, i) => (
              <button
                key={s.tab}
                type="button"
                onClick={() => setCurrent(i)}
                aria-current={i === current}
                className="min-h-11 w-20 text-left text-sm font-semibold md:w-28"
              >
                {s.tab}
                <span className="mt-1.5 block h-0.5 bg-white/35">
                  {i === current && (
                    <span
                      className="block h-full origin-left bg-white motion-safe:animate-[fill_6.5s_linear]"
                      style={{ animationPlayState: paused ? "paused" : "running" }}
                      // The bar is the timer: when it fills up, show the next slide.
                      onAnimationEnd={(event) => {
                        if (event.elapsedTime > 1) setCurrent((current + 1) % SLIDES.length)
                      }}
                    />
                  )}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              className="grid size-11 place-items-center motion-reduce:hidden"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
