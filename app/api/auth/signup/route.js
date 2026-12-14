import { getDatabase } from "@/lib/mongodb"
import { fail, ok, route } from "@/lib/api"
import { hashPassword } from "@/lib/token"
import { startUserSession } from "@/lib/auth"
import { allowAttempt } from "@/lib/login-limit"

export const POST = route(async (request) => {
  const body = await request.json()
  const name = String(body.name || "").trim().slice(0, 80)
  const email = String(body.email || "").trim().toLowerCase().slice(0, 200)
  const phone = String(body.phone || "").replace(/\D/g, "").slice(-10)
  const password = typeof body.password === "string" ? body.password : ""

  if (!name) return fail("Enter your name.")
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address.")
  if (!/^\d{10}$/.test(phone)) return fail("Enter a 10-digit phone number.")
  if (password.length < 8 || password.length > 200) return fail("Use a password of at least 8 characters.")
  if (!(await allowAttempt(request, "signup"))) return fail("Too many tries. Wait 15 minutes and try again.", 429)

  const users = (await getDatabase()).collection("users")
  await users.createIndex({ email: 1 }, { unique: true })
  try {
    const passwordHash = await hashPassword(password)
    const { insertedId } = await users.insertOne({ name, email, phone, passwordHash, createdAt: new Date() })
    await startUserSession(insertedId)
    return ok({ user: { id: String(insertedId), name, email, phone } })
  } catch (error) {
    if (error.code === 11000) return fail("This email already has an account. Sign in instead.", 409)
    throw error
  }
})
