import { FREE_SHIPPING_OVER, STORES, formatPrice } from "@/lib/store"

// Styled after the lit signboard above the Tijara store: black, red edge, warm letters, hung at a tilt.
export default function SignStrip() {
  const messages = [
    `Free delivery over ${formatPrice(FREE_SHIPPING_OVER)}`,
    "7-day easy returns",
    `Stores in ${STORES.map((s) => s.name).join(", ")}`,
    "Cash on delivery",
  ]
  return (
    <div className="marquee-box relative z-10 -my-7 overflow-hidden py-7">
      <div className="-mx-4 -rotate-[1.6deg] border-y-2 border-signal bg-[#17110c] py-3.5 md:py-5">
        <div className="marquee flex w-max text-[#f6dfb4]">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
              {[...messages, ...messages].map((message, i) => (
                <li key={i} className="sign whitespace-nowrap px-7 text-2xl md:px-12 md:text-4xl" aria-hidden={i >= messages.length}>
                  {message}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}
