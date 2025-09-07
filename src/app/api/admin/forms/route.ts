import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET() {
  try {
    const forms = await prisma.form.findMany({
      include: {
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
    console.error("Error fetching forms:", error)
    return NextResponse.json(
      { error: "Failed to fetch forms" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, description, sections } = await request.json()

    if (!title || !sections || sections.length === 0) {
      return NextResponse.json(
        { error: "Title and at least one section are required" },
        { status: 400 }
      )
    }

    // Create form with sections and fields in a transaction
    const form = await prisma.$transaction(async (tx) => {
      const newForm = await tx.form.create({
        data: {
          title,
          description: description || null,
        },
      })

      // Create sections with fields
      for (
        let sectionIndex = 0;
        sectionIndex < sections.length;
        sectionIndex++
      ) {
        const section = sections[sectionIndex]
        const newSection = await tx.section.create({
          data: {
            title: section.title,
            order: sectionIndex,
            formId: newForm.id,
          },
        })

        // Create fields for this section
        for (
          let fieldIndex = 0;
          fieldIndex < section.fields.length;
          fieldIndex++
        ) {
          const field = section.fields[fieldIndex]
          await tx.field.create({
            data: {
              label: field.label,
              type: field.type,
              required: field.required || false,
              placeholder: field.placeholder || null,
              order: fieldIndex,
              sectionId: newSection.id,
            },
          })
        }
      }

      return newForm
    })

    return NextResponse.json({
      success: true,
      form: { id: form.id, uuid: form.uuid },
    })
  } catch (error) {
    console.error("Error creating form:", error)
    return NextResponse.json(
      { error: "Failed to create form" },
      { status: 500 }
    )
  }
}
