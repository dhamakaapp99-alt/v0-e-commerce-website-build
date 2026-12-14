import { isAdmin } from "./auth"
import { hasDatabase } from "./mongodb"

export const fail = (error, status = 400, extra = {}) => Response.json({ success: false, error, ...extra }, { status })
export const ok = (data = {}) => Response.json({ success: true, ...data })

// Wraps a route: hides internal error details and explains a missing database.
export const route = (handler) => async (request, context) => {
  try {
    if (!hasDatabase()) return fail("The shop database is not connected yet.", 503)
    return await handler(request, context)
  } catch (error) {
    console.error(`${request.method} ${new URL(request.url).pathname}`, error)
    return fail("Something went wrong on our side. Please try again.", 500)
  }
}

export const adminRoute = (handler) =>
  route(async (request, context) => {
    if (!(await isAdmin())) return fail("Sign in as admin first.", 401)
    return handler(request, context)
  })
