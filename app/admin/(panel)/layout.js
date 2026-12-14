import { redirect } from "next/navigation"
import { isAdmin } from "@/lib/auth"
import AdminBar from "@/components/admin-bar"

export const metadata = { title: "Admin", robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login")
  return (
    <div className="min-h-dvh bg-secondary">
      <AdminBar />
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
    </div>
  )
}
