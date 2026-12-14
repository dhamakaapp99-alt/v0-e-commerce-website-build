import { MongoClient } from "mongodb"

export const hasDatabase = () => Boolean(process.env.MONGODB_URI)

export async function getDatabase() {
  if (!hasDatabase()) throw new Error("MONGODB_URI is not set")

  // Kept on globalThis so dev reloads and concurrent requests share one connection.
  if (!globalThis._mayraMongo) {
    globalThis._mayraMongo = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .connect()
      .catch((error) => {
        globalThis._mayraMongo = null
        throw error
      })
  }
  return (await globalThis._mayraMongo).db("mayra_collection")
}
