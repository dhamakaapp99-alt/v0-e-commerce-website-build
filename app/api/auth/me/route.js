import { getUser } from "@/lib/auth"

export async function GET() {
  try {
    return Response.json({ user: await getUser() })
  } catch (error) {
    console.error("GET /api/auth/me", error)
    return Response.json({ user: null }, { status: 500 })
  }
}
