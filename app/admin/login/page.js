import { redirect } from "next/navigation"
import AdminLogin from "@/components/admin-login"
import { isAdmin } from "@/lib/auth"

export const metadata = { title: "Admin sign in", robots: { index: false } }

export default async function Page() {
  if (await isAdmin()) redirect("/admin")
  return <AdminLogin />
}
