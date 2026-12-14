import { redirect } from "next/navigation"
import AuthForm from "@/components/auth-form"
import { getUser } from "@/lib/auth"
import { safeNext } from "@/lib/store"

export const metadata = { title: "Sign in", robots: { index: false } }

export default async function Page({ searchParams }) {
  const next = safeNext((await searchParams).next)
  if (await getUser()) redirect(next)
  return <AuthForm mode="login" next={next} />
}
