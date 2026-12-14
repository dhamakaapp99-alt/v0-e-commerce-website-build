"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as Dialog from "@radix-ui/react-dialog"
import { ArrowRight, X } from "lucide-react"
import { CATEGORIES, formatPrice } from "@/lib/store"
import { useShop } from "@/components/client-providers"
import Photo from "@/components/photo"

export default function SearchPanel() {
  const { panel, setPanel } = useShop()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState(null) // null while nothing has been searched
  const q = query.trim()
  const close = () => setPanel(null)

  useEffect(() => {
    if (q.length < 2) {
      setResults(null)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/products?limit=4&q=${encodeURIComponent(q)}`, { signal: controller.signal })
        const data = await response.json()
        setResults(data.success ? data : { error: data.error })
      } catch (error) {
        if (error.name !== "AbortError") setResults({ error: "Search is not working right now. Please try again." })
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [q])

  const submit = (event) => {
    event.preventDefault()
    if (!q) return
    close()
    router.push(`/shop?q=${encodeURIComponent(q)}`)
  }

  return (
    <Dialog.Root open={panel === "search"} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[60] bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="panel-top fixed inset-x-0 top-0 z-[60] max-h-dvh min-h-[70dvh] overflow-y-auto bg-white outline-none"
        >
          <Dialog.Title className="sr-only">Search the shop</Dialog.Title>
          <div className="wrap py-5 md:py-8">
            <form onSubmit={submit} className="flex items-center gap-3 border-b-2 border-ink">
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shirts, jeans, jackets"
                aria-label="Search products"
                enterKeyHint="search"
                className="sign min-w-0 flex-1 bg-transparent py-3 text-3xl outline-none placeholder:text-[#8b8f8c] md:text-6xl [&::-webkit-search-cancel-button]:hidden"
              />
              <button type="submit" className="grid size-12 place-items-center" aria-label="Search">
                <ArrowRight size={26} />
              </button>
              <Dialog.Close className="grid size-12 place-items-center" aria-label="Close search">
                <X size={26} />
              </Dialog.Close>
            </form>

            <div className="pt-8" aria-live="polite">
              {!results && (
                <ul className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/shop?category=${c.slug}`} onClick={close} className="btn-line min-h-11 px-4">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {results?.error && <p>{results.error}</p>}
              {results?.products?.length === 0 && (
                <p>
                  Nothing found for <strong>{q}</strong>. Try a shorter word, such as shirt or jeans.
                </p>
              )}
              {results?.products?.length > 0 && (
                <>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5">
                    {results.products.map((p) => (
                      <li key={p._id}>
                        <Link href={`/product/${p._id}`} onClick={close} className="group block">
                          <span className="relative block aspect-[3/4] overflow-hidden bg-linen">
                            <Photo
                              src={p.images[0]}
                              alt=""
                              sizes="(min-width: 768px) 25vw, 50vw"
                              className="transition-transform duration-700 ease-cloth group-hover:scale-105"
                            />
                          </span>
                          <span className="mt-3 block font-semibold">{p.name}</span>
                          <span className="tabular-nums">{formatPrice(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.total > results.products.length && (
                    <button type="button" onClick={submit} className="btn-ink mt-8">
                      See all {results.total} results
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
