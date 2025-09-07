import { NextRequest, NextResponse } from "next/server"
import { verifyAdmin, createSession } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()
    console.log("Login attempt:", {
      username,
      password: password ? "***" : "empty",
    })

    if (!username || !password) {
      console.log("Missing username or password")
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      )
    }

    const admin = await verifyAdmin(username, password)
    console.log("Admin verification result:", admin ? "success" : "failed")

    if (!admin) {
      console.log("Invalid credentials")
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      )
    }

    const session = createSession(admin.id)

    // Set session cookie
    const response = NextResponse.json({
      success: true,
      admin: { id: admin.id, username: admin.username },
    })

    response.cookies.set("admin-session", JSON.stringify(session), {
      httpOnly: false, // Changed to false for debugging
      secure: false, // Changed to false for local development
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/", // Explicitly set path
    })

    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
