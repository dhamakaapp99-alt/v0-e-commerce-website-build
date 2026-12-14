import { fail, ok, route } from "@/lib/api"
import { adminConfigured, checkAdminLogin, startAdminSession } from "@/lib/auth"
import { allowAttempt, clearAttempts } from "@/lib/login-limit"

export const POST = route(async (request) => {
  if (!adminConfigured()) return fail("Admin login is not set up. Add ADMIN_EMAIL and ADMIN_PASSWORD first.", 503)
  if (!(await allowAttempt(request, "admin"))) return fail("Too many tries. Wait 15 minutes and try again.", 429)
  const { email, password } = await request.json()
  if (!checkAdminLogin(email, password)) return fail("That email and password don't match.", 401)
  await clearAttempts(request, "admin")
  await startAdminSession()
  return ok()
})
