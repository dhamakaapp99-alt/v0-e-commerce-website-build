import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scryptAsync = promisify(scrypt)

export function safeEqual(a, b) {
  const digest = (v) => createHmac("sha256", "compare").update(String(v)).digest()
  return timingSafeEqual(digest(a), digest(b))
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex")
  const key = await scryptAsync(password, salt, 64)
  return `${salt}:${key.toString("hex")}`
}

export async function checkPassword(password, stored) {
  const [salt, hash] = String(stored).split(":")
  if (!salt || !hash) return false
  const key = await scryptAsync(password, salt, 64)
  return safeEqual(key.toString("hex"), hash)
}

export function signToken(data, secret, maxAgeSeconds) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + maxAgeSeconds * 1000 })).toString("base64url")
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`
}

export function readToken(token, secret) {
  const [body, signature] = String(token || "").split(".")
  if (!body || !signature) return null
  if (!safeEqual(signature, createHmac("sha256", secret).update(body).digest("base64url"))) return null
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString())
    return data.exp > Date.now() ? data : null
  } catch {
    return null
  }
}
