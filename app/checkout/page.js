import { redirect } from "next/navigation"
import Header from "@/components/header"
import CheckoutForm from "@/components/checkout-form"
import { getUser } from "@/lib/auth"

export const metadata = { title: "Checkout", robots: { index: false } }

export default async function Checkout() {
  const user = await getUser()
  if (!user) redirect("/login?next=/checkout")
  return (
    <>
      <Header />
      <main className="wrap min-h-[80vh] pb-20 pt-8 md:pt-12">
        <h1 className="sign text-6xl md:text-8xl">Checkout</h1>
        <CheckoutForm user={user} />
      </main>
    </>
  )
}
