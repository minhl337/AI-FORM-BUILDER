import bcrypt from "bcryptjs"
import { prisma } from "./db"

export async function verifyAdmin(username: string, password: string) {
  console.log("Verifying admin:", username)
  const admin = await prisma.admin.findUnique({
    where: { username },
  })

  if (!admin) {
    console.log("Admin not found in database")
    return null
  }

  console.log("Admin found, checking password")
  const isValid = await bcrypt.compare(password, admin.password)
  console.log("Password valid:", isValid)

  if (!isValid) {
    return null
  }

  return { id: admin.id, username: admin.username }
}

export function createSession(adminId: string) {
  // In a real app, you'd use JWT or session cookies
  // For simplicity, we'll use a simple session object
  return { adminId, timestamp: Date.now() }
}
