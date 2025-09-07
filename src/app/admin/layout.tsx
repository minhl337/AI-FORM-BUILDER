"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [admin, setAdmin] = useState<{ id: string; username: string } | null>(
    null
  )
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in by checking for session cookie
    const sessionCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("admin-session="))

    if (!sessionCookie) {
      router.push("/login")
      return
    }

    try {
      const sessionData = JSON.parse(
        decodeURIComponent(sessionCookie.split("=")[1])
      )
      // Check if session is not expired
      if (Date.now() - sessionData.timestamp > 7 * 24 * 60 * 60 * 1000) {
        router.push("/login")
        return
      }
      setAdmin({ id: sessionData.adminId, username: "admin" })
    } catch {
      router.push("/login")
    }
  }, [router])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/login")
  }

  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                Form Builder Admin
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {admin.username}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  )
}
