import Image from "@/components/img"
import { MapPin } from "lucide-react"
import { STORES, mapsUrl } from "@/lib/store"
import Reveal from "@/components/reveal"

export default function StoreCarousel() {
  return (
    <div className="grid gap-x-5 gap-y-10 md:grid-cols-3">
      {STORES.map((store, i) => (
        <Reveal key={store.name} delay={i * 0.1} className={i === 1 ? "md:mt-16" : ""}>
          <a href={mapsUrl(store.maps)} target="_blank" rel="noopener noreferrer" className="group block">
            <span className="relative block aspect-[4/5] overflow-hidden bg-ink">
              <Image
                src={store.image}
                alt={`Mayra Collection store front in ${store.name}`}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-1000 ease-cloth group-hover:scale-105"
              />
            </span>
            <span className="mt-4 flex items-start justify-between gap-4">
              <span>
                <span className="sign block text-4xl">{store.name}</span>
                <span className="mt-1 block text-muted-foreground">{store.area}</span>
              </span>
              <span className="link flex min-h-11 items-center gap-1.5 whitespace-nowrap font-semibold">
                <MapPin size={17} /> Directions
              </span>
            </span>
          </a>
        </Reveal>
      ))}
    </div>
  )
}
