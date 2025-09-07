import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params
    const { responses } = await request.json()

    if (!responses || typeof responses !== "object") {
      return NextResponse.json(
        { error: "Invalid responses data" },
        { status: 400 }
      )
    }

    // Find the form
    const form = await prisma.form.findUnique({
      where: { uuid },
      include: {
        sections: {
          include: {
            fields: true,
          },
        },
      },
    })

    if (!form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 })
    }

    // Validate that all required fields are provided
    const allFields = form.sections.flatMap((section) => section.fields)
    const requiredFields = allFields.filter((field) => field.required)

    for (const field of requiredFields) {
      if (!responses[field.id] || responses[field.id].trim() === "") {
        return NextResponse.json(
          { error: `Field "${field.label}" is required` },
          { status: 400 }
        )
      }
    }

    // Create submission with responses in a transaction
    await prisma.$transaction(async (tx) => {
      const submission = await tx.submission.create({
        data: {
          formId: form.id,
          formVersion: form.version,
        },
      })

      // Create responses for each field
      for (const [fieldId, value] of Object.entries(responses)) {
        if (value && value.toString().trim() !== "") {
          await tx.response.create({
            data: {
              value: value.toString(),
              submissionId: submission.id,
              fieldId: fieldId,
            },
          })
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error submitting form:", error)
    return NextResponse.json(
      { error: "Failed to submit form" },
      { status: 500 }
    )
  }
}
