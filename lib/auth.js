import { cookies } from "next/headers"
import { ObjectId } from "mongodb"
import { getDatabase, hasDatabase } from "./mongodb"
import { readToken, safeEqual, signToken } from "./token"

const USER_COOKIE = "mayra_session"
const ADMIN_COOKIE = "mayra_admin"
const USER_AGE = 60 * 60 * 24 * 30
const ADMIN_AGE = 60 * 60 * 12

function secret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set")
  return "local-development-only"
}

// Changing the admin password signs out every admin.
const adminSecret = () => `${secret()}:${process.env.ADMIN_PASSWORD}`

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
})

export async function startUserSession(userId) {
  const token = signToken({ id: String(userId) }, secret(), USER_AGE)
  ;(await cookies()).set(USER_COOKIE, token, cookieOptions(USER_AGE))
}

export async function endUserSession() {
  ;(await cookies()).delete(USER_COOKIE)
}

export async function getUser() {
  const token = (await cookies()).get(USER_COOKIE)?.value
  if (!token || !hasDatabase()) return null
  const data = readToken(token, secret())
  if (!data?.id || !ObjectId.isValid(data.id)) return null
  const user = await (await getDatabase()).collection("users").findOne({ _id: new ObjectId(data.id) })
  return user && { id: String(user._id), name: user.name, email: user.email, phone: user.phone || "" }
}

export const adminConfigured = () => Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD)

export function checkAdminLogin(email, password) {
  if (!adminConfigured()) return false
  const emailOk = safeEqual(String(email).trim().toLowerCase(), process.env.ADMIN_EMAIL.trim().toLowerCase())
  const passwordOk = safeEqual(password, process.env.ADMIN_PASSWORD)
  return emailOk && passwordOk
}

export async function startAdminSession() {
  const token = signToken({ admin: true }, adminSecret(), ADMIN_AGE)
  ;(await cookies()).set(ADMIN_COOKIE, token, cookieOptions(ADMIN_AGE))
}

export async function endAdminSession() {
  ;(await cookies()).delete(ADMIN_COOKIE)
}

export async function isAdmin() {
  if (!adminConfigured()) return false
  const token = (await cookies()).get(ADMIN_COOKIE)?.value
  return Boolean(token && readToken(token, adminSecret())?.admin)
}
