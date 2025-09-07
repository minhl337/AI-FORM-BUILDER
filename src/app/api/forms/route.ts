import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const forms = await prisma.form.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        uuid: true,
        createdAt: true,
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json({ forms })
  } catch (error) {
    console.error("Error fetching public forms:", error)
    return NextResponse.json(
      { error: "Failed to fetch forms" },
      { status: 500 }
    )
  }
}
