import Header from "@/components/header"
import Footer from "@/components/footer"
import StoreCarousel from "@/components/store-carousel"
import { COD_ADVANCE, EMAIL, FREE_SHIPPING_OVER, PHONE, PHONE_LABEL, SHIPPING_FEE, WHATSAPP, formatPrice } from "@/lib/store"

// Plain text pages. Each section is [heading, ...paragraphs].
const PAGES = {
  about: {
    title: "About us",
    stores: true,
    sections: [
      ["Menswear for the whole week", "Mayra Collection sells men's shirts, tees, jeans, jackets, suits, kurtas and accessories. We run three stores, in Tijara, Nuh and Punhana, and now you can order from home too."],
    ],
  },
  contact: { title: "Talk to us", stores: true, contact: true, sections: [] },
  shipping: {
    title: "Delivery",
    sections: [
      ["How long it takes", "Orders usually arrive in 3 to 5 working days."],
      ["What it costs", `Delivery is free when your order is over ${formatPrice(FREE_SHIPPING_OVER)}. Below that it is ${formatPrice(SHIPPING_FEE)}.`],
      ["Cash on delivery", `Pay ${formatPrice(COD_ADVANCE)} online to confirm the order, then pay the rest when it reaches you.`],
      ["Follow your order", "Sign in and open My account to see whether your order is confirmed, on its way or delivered."],
    ],
  },
  returns: {
    title: "Returns",
    sections: [
      ["7 days to decide", "You can ask for a return or exchange within 7 days of delivery. Please keep the item unworn, unwashed and with its tags on."],
      ["How to ask", `Message us on WhatsApp at ${PHONE_LABEL} with your order number and a photo of the item. We will tell you the next step.`],
      ["If we sent the wrong or a damaged item", "Tell us as soon as you can with a photo, and we will put it right."],
    ],
  },
  privacy: {
    title: "Privacy",
    sections: [
      ["What we keep", "When you create an account or order, we keep your name, email, phone number, delivery address and order history. Your password is stored in a scrambled form that we cannot read."],
      ["Why we keep it", "We use these details to deliver your orders, answer your questions and keep your account safe."],
      ["Who else sees it", "Razorpay handles payments, and we never see or store your card details. Delivery partners receive the name, address and phone number they need to reach you."],
      ["On your device", "Your bag and wishlist are saved in your browser. A cookie keeps you signed in."],
      ["See or delete your details", `Write to ${EMAIL} and we will help.`],
    ],
  },
  terms: {
    title: "Terms",
    sections: [
      ["Prices and stock", "Prices are in Indian rupees. We check price and stock again when you place an order. If an item turns out to be unavailable after you pay, we will contact you."],
      ["Colours and fit", "Colours can look slightly different on different screens. Ask us on WhatsApp if you are unsure about size."],
      ["Your account", "Keep your password private and your address up to date so orders reach you."],
      ["Questions", `Call or message ${PHONE_LABEL}, or write to ${EMAIL}.`],
    ],
  },
}

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(PAGES).map((info) => ({ info }))
export const generateMetadata = async ({ params }) => ({ title: PAGES[(await params).info].title })

export default async function InfoPage({ params }) {
  const page = PAGES[(await params).info]
  return (
    <>
      <Header />
      <main className="wrap min-h-[70vh] pb-24 pt-8 md:pt-12">
        <h1 className="line-mask sign text-6xl md:text-9xl"><span>{page.title}</span></h1>
        {page.contact && (
          <ul className="mt-8 flex flex-wrap gap-3">
            <li><a href={`tel:${PHONE}`} className="btn-ink">Call {PHONE_LABEL}</a></li>
            <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-line">WhatsApp</a></li>
            <li><a href={`mailto:${EMAIL}`} className="btn-line">Email us</a></li>
          </ul>
        )}
        <div className="mt-10 max-w-3xl space-y-9">
          {page.sections.map(([heading, ...paragraphs]) => (
            <section key={heading}>
              <h2 className="text-2xl font-bold">{heading}</h2>
              {paragraphs.map((text) => <p key={text} className="mt-2 text-lg leading-relaxed">{text}</p>)}
            </section>
          ))}
        </div>
        {page.stores && (
          <section className="mt-16">
            <h2 className="sign text-5xl md:text-7xl">Our stores</h2>
            <div className="mt-8"><StoreCarousel /></div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
