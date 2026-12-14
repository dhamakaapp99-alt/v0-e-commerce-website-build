"use client"

import { useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import Photo from "@/components/photo"

export default function Gallery({ images, name }) {
  const photos = images.length ? images : [""]
  const rail = useRef(null)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState(null) // the point being zoomed, or null

  const onScroll = () => setIndex(Math.round(rail.current.scrollLeft / rail.current.clientWidth))
  const step = (by) => {
    setZoom(null)
    setIndex((index + by + photos.length) % photos.length)
  }
  const point = (event) => {
    const box = event.currentTarget.getBoundingClientRect()
    return `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`
  }

  return (
    <div className="relative">
      <div
        ref={rail}
        onScroll={onScroll}
        className={`rail md:grid md:snap-none md:gap-2 md:overflow-visible ${photos.length > 1 ? "md:grid-cols-2" : ""}`}
      >
        {photos.map((src, i) => (
          <button
            key={src + i}
            type="button"
            onClick={() => {
              setIndex(i)
              setOpen(true)
            }}
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
            className={`relative aspect-[3/4] w-full shrink-0 snap-center overflow-hidden bg-linen md:cursor-zoom-in ${
              photos.length > 1 && photos.length % 2 === 1 && i === 0 ? "md:col-span-2" : ""
            }`}
          >
            <Photo
              src={src}
              alt={i === 0 ? name : `${name}, photo ${i + 1}`}
              priority={i === 0}
              sizes="(min-width: 768px) 58vw, 100vw"
              className="transition-transform duration-1000 ease-cloth md:hover:scale-[1.03]"
            />
          </button>
        ))}
      </div>
      {photos.length > 1 && (
        <p className="pointer-events-none absolute bottom-3 left-3 bg-white px-2.5 py-1 text-sm font-semibold tabular-nums md:hidden">
          {index + 1} / {photos.length}
        </p>
      )}

      <Dialog.Root
        open={open}
        onOpenChange={(value) => {
          setOpen(value)
          setZoom(null)
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="overlay fixed inset-0 z-[70] bg-white" />
          <Dialog.Content
            aria-describedby={undefined}
            className="overlay fixed inset-0 z-[70] outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1)
              if (e.key === "ArrowLeft") step(-1)
            }}
          >
            <Dialog.Title className="sr-only">{name} photos</Dialog.Title>
            <button
              type="button"
              aria-label={zoom ? "Zoom out" : "Zoom in"}
              onClick={(e) => setZoom(zoom ? null : point(e))}
              onMouseMove={(e) => zoom && setZoom(point(e))}
              className={`absolute inset-0 overflow-hidden ${zoom ? "cursor-zoom-out" : "cursor-zoom-in"}`}
            >
              <span
                className="absolute inset-0 transition-transform duration-500 ease-cloth"
                style={{ transform: zoom ? "scale(2.4)" : "none", transformOrigin: zoom || "center" }}
              >
                <Photo key={index} src={photos[index]} alt={`${name}, photo ${index + 1}`} sizes="100vw" className="!object-contain" />
              </span>
            </button>
            <Dialog.Close className="absolute right-3 top-3 grid size-12 place-items-center bg-white" aria-label="Close photos">
              <X size={26} />
            </Dialog.Close>
            {photos.length > 1 && (
              <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 bg-white">
                <button type="button" onClick={() => step(-1)} className="grid size-12 place-items-center" aria-label="Previous photo">
                  <ChevronLeft />
                </button>
                <span className="tabular-nums">{index + 1} / {photos.length}</span>
                <button type="button" onClick={() => step(1)} className="grid size-12 place-items-center" aria-label="Next photo">
                  <ChevronRight />
                </button>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
