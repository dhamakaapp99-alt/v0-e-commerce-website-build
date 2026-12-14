import { getDatabase } from "@/lib/mongodb"
import { fail, ok, route } from "@/lib/api"
import { checkPassword } from "@/lib/token"
import { startUserSession } from "@/lib/auth"
import { allowAttempt, clearAttempts } from "@/lib/login-limit"

export const POST = route(async (request) => {
  const body = await request.json()
  const email = String(body.email || "").trim().toLowerCase().slice(0, 200)
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : ""

  if (!(await allowAttempt(request, email))) return fail("Too many tries. Wait 15 minutes and try again.", 429)

  const user = await (await getDatabase()).collection("users").findOne({ email })
  if (!user || !(await checkPassword(password, user.passwordHash))) {
    return fail("That email and password don't match. Check them and try again.", 401)
  }
  await clearAttempts(request, email)
  await startUserSession(user._id)
  return ok({ user: { id: String(user._id), name: user.name, email: user.email, phone: user.phone } })
})
