import { getDatabase } from "./mongodb"

const LIMIT = 8
const WINDOW_MS = 15 * 60 * 1000

const keyFor = (request, account) => {
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim()
  return `${ip}|${account}`
}

// Counts an attempt and returns false once there have been too many.
export async function allowAttempt(request, account) {
  const attempts = (await getDatabase()).collection("login_attempts")
  const _id = keyFor(request, account)
  await attempts.deleteOne({ _id, startedAt: { $lt: new Date(Date.now() - WINDOW_MS) } })
  const row = await attempts.findOneAndUpdate(
    { _id },
    { $inc: { count: 1 }, $setOnInsert: { startedAt: new Date() } },
    { upsert: true, returnDocument: "after" },
  )
  return row.count <= LIMIT
}

export async function clearAttempts(request, account) {
  await (await getDatabase()).collection("login_attempts").deleteOne({ _id: keyFor(request, account) })
}
