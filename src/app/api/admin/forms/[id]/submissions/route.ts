import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Get current form structure and submissions in parallel
    const [form, submissions] = await Promise.all([
      prisma.form.findUnique({
        where: { id },
        include: {
          sections: {
            include: {
              fields: {
                orderBy: {
                  order: "asc",
                },
              },
            },
            orderBy: {
              order: "asc",
            },
          },
        },
      }),
      prisma.submission.findMany({
        where: { formId: id },
        include: {
          responses: {
            include: {
              field: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
    ])

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    return NextResponse.json({
      submissions,
      currentForm: form,
      currentVersion: form.version,
    })
  } catch (error) {
    console.error("Error fetching submissions:", error)
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    )
  }
}
