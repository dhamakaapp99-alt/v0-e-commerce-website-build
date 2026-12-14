import Link from "next/link"
import { CATEGORIES, EMAIL, INSTAGRAM, PHONE, PHONE_LABEL, WHATSAPP } from "@/lib/store"

const HELP = [
  ["/shipping", "Delivery"],
  ["/returns", "Returns"],
  ["/contact", "Contact and stores"],
  ["/about", "About us"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
]

const item = "inline-flex min-h-11 items-center hover:underline underline-offset-4 md:min-h-9"

export default function Footer() {
  return (
    <footer className="on-dark bg-brand pb-24 text-white md:pb-8">
      <div className="wrap pt-14 md:pt-20">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <nav aria-label="Categories" className="md:col-span-2">
            <h2 className="font-bold">Shop</h2>
            <ul className="mt-2 md:columns-2">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop?category=${c.slug}`} className={item}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Help">
            <h2 className="font-bold">Help</h2>
            <ul className="mt-2">
              {HELP.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className={item}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 md:col-span-1">
            <h2 className="font-bold">Talk to us</h2>
            <ul className="mt-2">
              <li><a href={`tel:${PHONE}`} className={item}>{PHONE_LABEL}</a></li>
              <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={item}>WhatsApp</a></li>
              <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={item}>Instagram</a></li>
              <li><a href={`mailto:${EMAIL}`} className={`${item} break-all`}>{EMAIL}</a></li>
            </ul>
          </div>
        </div>
        <p className="sign mt-14 text-center text-[clamp(3rem,12.6vw,12rem)] leading-none md:mt-20" aria-hidden="true">
          Mayra Collection
        </p>
        <p className="mt-6 border-t border-white/25 pt-6 text-sm">© {new Date().getFullYear()} Mayra Collection</p>
      </div>
    </footer>
  )
}
