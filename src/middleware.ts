import { NextRequest, NextResponse } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  console.log("Middleware checking:", pathname)

  // Check if the route is an admin route
  if (pathname.startsWith("/admin")) {
    const sessionCookie = request.cookies.get("admin-session")
    console.log("Session cookie:", sessionCookie ? "exists" : "missing")

    if (!sessionCookie) {
      console.log("No session cookie, redirecting to login")
      return NextResponse.redirect(new URL("/login", request.url))
    }

    try {
      const session = JSON.parse(sessionCookie.value)
      console.log("Session parsed:", session)
      // Check if session is not expired (7 days)
      if (Date.now() - session.timestamp > 7 * 24 * 60 * 60 * 1000) {
        console.log("Session expired, redirecting to login")
        return NextResponse.redirect(new URL("/login", request.url))
      }
      console.log("Session valid, allowing access")
    } catch (error) {
      console.log("Session parse error:", error)
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*"],
}
