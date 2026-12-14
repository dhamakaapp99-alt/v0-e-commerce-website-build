"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { Check, SlidersHorizontal, X } from "lucide-react"
import { CATEGORIES, COLORS, SIZES, formatPrice } from "@/lib/store"

const PRICES = [500, 1000, 2000, 3000]

function Group({ title, children }) {
  return (
    <fieldset className="border-t py-5">
      <legend className="float-left mb-3 w-full font-bold">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  )
}

function Filters({ params, change }) {
  const selected = (key) => (params.get(key) || "").split(",").filter(Boolean)
  const toggle = (key, value) => {
    const values = selected(key)
    change({ [key]: (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).join(",") })
  }
  const sizes = selected("size")
  const colors = selected("color")
  const max = params.get("max") || ""

  return (
    <div>
      <Group title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={sizes.includes(size)}
              onClick={() => toggle("size", size)}
              className="h-11 min-w-11 border border-[#b9b5ac] px-3 text-sm font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {size}
            </button>
          ))}
        </div>
      </Group>
      <Group title="Colour">
        <div className="grid grid-cols-2">
          {Object.entries(COLORS).map(([name, hex]) => {
            const on = colors.includes(name)
            return (
              <button key={name} type="button" aria-pressed={on} onClick={() => toggle("color", name)} className="flex h-11 items-center gap-2.5 text-left text-[15px] hover:text-brand">
                <span className="grid size-6 place-items-center rounded-full border border-black/25" style={{ background: hex }}>
                  {on && <Check size={14} strokeWidth={3} className={["White", "Yellow", "Pink", "Beige"].includes(name) ? "text-ink" : "text-white"} />}
                </span>
                <span className={on ? "font-bold" : ""}>{name}</span>
              </button>
            )
          })}
        </div>
      </Group>
      <Group title="Price">
        {["", ...PRICES.map(String)].map((value) => (
          <label key={value} className="flex h-11 cursor-pointer items-center gap-3 text-[15px] hover:text-brand">
            <input type="radio" name="price" checked={max === value} onChange={() => change({ max: value })} className="size-4.5 accent-brand" />
            {value ? `Under ${formatPrice(value)}` : "Any price"}
          </label>
        ))}
      </Group>
      <Group title="Offers">
        <label className="flex h-11 cursor-pointer items-center gap-3 text-[15px] hover:text-brand">
          <input type="checkbox" checked={params.has("sale")} onChange={(e) => change({ sale: e.target.checked ? "1" : "" })} className="size-4.5 accent-brand" />
          On sale only
        </label>
      </Group>
    </div>
  )
}

export default function ShopBrowser({ title, total, children }) {
  const router = useRouter()
  const params = useSearchParams()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  const urlWith = (changes) => {
    const next = new URLSearchParams(params)
    next.delete("page")
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key)
    const query = next.toString()
    return query ? `/shop?${query}` : "/shop"
  }
  const change = (changes) => startTransition(() => router.replace(urlWith(changes), { scroll: false }))

  const category = params.get("category") || ""
  const activeCount = ["size", "color"].reduce((n, key) => n + (params.get(key) || "").split(",").filter(Boolean).length, 0) +
    (params.get("max") ? 1 : 0) + (params.get("sale") ? 1 : 0)
  const clear = () => change({ size: "", color: "", max: "", sale: "" })
  const count = `${total} ${total === 1 ? "item" : "items"}`

  return (
    <>
      <div className="wrap pt-8 md:pt-12">
        <h1 key={title} className="line-mask sign text-6xl [overflow-wrap:anywhere] md:text-8xl">
          <span>{title}</span>
        </h1>
      </div>

      <nav className="rail mt-6 gap-6 border-b px-4 md:gap-8 md:px-8 2xl:px-[calc((100vw-1440px)/2+2rem)]" aria-label="Categories">
        {[{ slug: "", name: "All" }, ...CATEGORIES].map((c) => (
          <Link
            key={c.slug}
            href={urlWith({ category: c.slug, q: "" })}
            scroll={false}
            aria-current={category === c.slug ? "page" : undefined}
            className="flex h-12 shrink-0 items-center border-b-[3px] border-transparent font-semibold text-muted-foreground hover:text-ink aria-[current]:border-ink aria-[current]:text-ink"
          >
            {c.name}
          </Link>
        ))}
      </nav>

      <div className="wrap grid gap-10 py-6 md:py-8 lg:grid-cols-[230px_1fr]">
        <aside className="max-lg:hidden" aria-label="Filters">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-2">
            <div className="flex h-11 items-center justify-between">
              <h2 className="font-bold">Filters</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clear} className="link min-h-11 text-sm">
                  Clear all
                </button>
              )}
            </div>
            <Filters params={params} change={change} />
          </div>
        </aside>

        <div>
          <div className="mb-5 flex h-11 items-center justify-between gap-3">
            <p className="text-muted-foreground max-lg:hidden" aria-live="polite">{count}</p>

            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger className="flex h-11 items-center gap-2 border border-ink px-4 font-semibold lg:hidden">
                <SlidersHorizontal size={17} /> Filters{activeCount > 0 && ` (${activeCount})`}
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="overlay fixed inset-0 z-[60] bg-black/50" />
                <Dialog.Content aria-describedby={undefined} className="panel-right fixed inset-y-0 right-0 z-[60] flex w-full max-w-sm flex-col bg-white outline-none">
                  <div className="flex items-center justify-between px-5 py-3">
                    <Dialog.Title className="sign text-2xl">Filters</Dialog.Title>
                    <Dialog.Close className="-mr-2 grid size-11 place-items-center" aria-label="Close filters">
                      <X size={22} />
                    </Dialog.Close>
                  </div>
                  <div className="flex-1 overflow-y-auto px-5">
                    <Filters params={params} change={change} />
                  </div>
                  <div className="flex gap-3 border-t p-4">
                    <button type="button" onClick={clear} className="btn-line flex-1">Clear all</button>
                    <button type="button" onClick={() => setOpen(false)} className="btn-ink flex-1">
                      {pending ? "Updating" : `Show ${count}`}
                    </button>
                  </div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>

            <label className="flex items-center gap-2">
              <span className="text-muted-foreground max-sm:sr-only">Sort by</span>
              <select value={params.get("sort") || ""} onChange={(e) => change({ sort: e.target.value })} className="h-11 border border-ink bg-white px-3 font-semibold">
                <option value="">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </label>
          </div>

          <div aria-busy={pending} className={`transition-opacity duration-300 ${pending ? "opacity-40" : ""}`}>
            {total === 0 ? (
              <div className="border-y py-20 text-center">
                <p className="sign text-4xl">No match yet</p>
                <p className="mt-3 text-muted-foreground">
                  {activeCount > 0 ? "Remove a filter to see more." : "New pieces arrive often. Have a look at everything else."}
                </p>
                {activeCount > 0 ? (
                  <button type="button" onClick={clear} className="btn-ink mt-6">Clear filters</button>
                ) : (
                  <Link href="/shop" className="btn-ink mt-6">See everything</Link>
                )}
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </div>
    </>
  )
}
